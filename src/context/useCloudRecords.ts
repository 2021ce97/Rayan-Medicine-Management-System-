import { useEffect, useRef, useState } from 'react';
import type { SetStateAction } from 'react';
import type { Brand, Category, Customer, Expense, Product, SaleTransaction, ShopDetails, Supplier } from '../types';
import { supabase } from '../utils/supabase';

type LedgerRecords = {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: SaleTransaction[];
  expenses: Expense[];
};
type Records = LedgerRecords & { shopDetails?: ShopDetails; legacyImportPending?: boolean };
type Workspace = { owner_id: string; records: Records; revision: number; mutation_id: string | null };
const empty: LedgerRecords = { products: [], categories: [], brands: [], customers: [], suppliers: [], sales: [], expenses: [] };
const keys = Object.keys(empty) as (keyof LedgerRecords)[];
const columns = 'owner_id,records,revision,mutation_id';
const requestTimeout = () => AbortSignal.timeout(12000);

function legacyRecords(): LedgerRecords | null {
  const copy = { ...empty };
  try {
    for (const key of keys) {
      const raw = localStorage.getItem('rayan_medistore_' + key);
      if (raw === null) continue;
      const value = JSON.parse(raw);
      if (!Array.isArray(value) || value.some(row => !row || typeof row.id !== 'string')) return null;
      Object.assign(copy, { [key]: value });
    }
  } catch {
    return null;
  }
  return keys.some(key => copy[key].length) ? copy : null;
}

function canImportInto(workspace: Workspace | null) {
  return !!workspace && (workspace.revision === 0 || workspace.records.legacyImportPending === true);
}

export function useCloudRecords(owner: string | undefined) {
  const [remote, setRemote] = useState<Workspace | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<'workspaceReadFailed' | 'workspaceConflict' | 'workspaceSaveUnknown' | ''>('');
  const [reload, setReload] = useState(0);
  const [legacy] = useState(legacyRecords);
  const workspace = useRef<Workspace | null>(null);
  const queue = useRef<{ records: Records; started: boolean } | null>(null);
  const committed = useRef<Promise<boolean>>(Promise.resolve(false));
  const active = useRef<symbol | null>(null);

  useEffect(() => {
    const generation = Symbol();
    active.current = generation;
    workspace.current = null;
    queue.current = null;
    setRemote(null);
    setSaving(false);
    setError('');
    const client = supabase;
    if (!owner || !client) return;

    const read = () => client.from('pharmacy_workspaces').select(columns).eq('owner_id', owner)
      .abortSignal(requestTimeout()).maybeSingle<Workspace>();
    const refresh = async (initialize = false) => {
      if (queue.current) return;
      const starting = workspace.current;
      try {
        let result = await read();
        if (initialize && !result.error && !result.data) {
          const created = await client.from('pharmacy_workspaces').upsert({ owner_id: owner }, {
            onConflict: 'owner_id', ignoreDuplicates: true,
          }).abortSignal(requestTimeout());
          if (created.error) throw created.error;
          result = await read();
        }
        if (active.current !== generation || queue.current || workspace.current !== starting) return;
        if (result.error || !result.data) throw result.error ?? new Error('Workspace missing');
        workspace.current = result.data;
        setRemote(result.data);
      } catch (failure) {
        if (active.current !== generation || queue.current || workspace.current !== starting) return;
        console.error('Workspace read failed', failure);
        if (!workspace.current) setError('workspaceReadFailed');
      }
    };
    void refresh(true);
    const timer = window.setInterval(() => { if (workspace.current) void refresh(); }, 5000);
    const onFocus = () => { if (workspace.current) void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => {
      active.current = null;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [owner, reload]);

  function stage(change: (records: Records) => Records | null) {
    const client = supabase;
    const base = workspace.current;
    const generation = active.current;
    if (!client || !owner || !base || base.owner_id !== owner || !generation) return;
    if (queue.current) {
      if (!queue.current.started) queue.current.records = change(queue.current.records) ?? queue.current.records;
      return;
    }
    const records = change(base.records);
    if (!records) return;
    const pending = { records, started: false };
    queue.current = pending;
    setSaving(true);
    setError('');
    // All setters in a single pharmacy action share one revision and one write.
    committed.current = Promise.resolve().then(async () => {
      if (active.current !== generation) return false;
      pending.started = true;
      const mutation = crypto.randomUUID();
      const revision = base.revision + 1;
      try {
        const result = await client.from('pharmacy_workspaces')
          .update({ records: pending.records, revision, mutation_id: mutation })
          .eq('owner_id', owner).eq('revision', base.revision)
          .select(columns).abortSignal(requestTimeout()).maybeSingle<Workspace>();
        if (active.current !== generation) return false;
        if (!result.error && result.data) {
          workspace.current = result.data;
          setRemote(result.data);
          return true;
        }
        const latest = await client.from('pharmacy_workspaces').select(columns).eq('owner_id', owner)
          .abortSignal(requestTimeout()).single<Workspace>();
        if (active.current !== generation) return false;
        if (latest.error || !latest.data) throw latest.error ?? new Error('Workspace missing');
        workspace.current = latest.data;
        setRemote(latest.data);
        if (latest.data.mutation_id !== mutation) {
          setError(result.error
            ? 'workspaceSaveUnknown'
            : 'workspaceConflict');
        }
        return latest.data.mutation_id === mutation;
      } catch (failure) {
        if (active.current !== generation) return false;
        console.error('Workspace save failed', failure);
        setError('workspaceSaveUnknown');
        return false;
      } finally {
        if (active.current === generation) {
          queue.current = null;
          setSaving(false);
        }
      }
    });
    return committed.current;
  }

  const loaded = remote?.owner_id === owner ? remote : null;
  return {
    committed: () => committed.current,
    records: loaded?.records ?? empty, ready: loaded !== null, saving, error,
    clearError: () => setError(''),
    reload: () => setReload(value => value + 1),
    canImport: !!legacy && canImportInto(loaded),
    importLegacy: () => {
      if (legacy && canImportInto(workspace.current) && !queue.current) {
        stage(records => ({ ...records, ...legacy, legacyImportPending: undefined }));
      }
    },
    updateLedger: (change: (records: Readonly<LedgerRecords>) => Partial<LedgerRecords> | null) => {
      if (queue.current) return Promise.resolve(false);
      return stage(records => {
        const updates = change(records);
        return updates ? { ...records, ...updates, legacyImportPending: undefined } : null;
      }) ?? Promise.resolve(false);
    },
    saveShopDetails: (shopDetails: ShopDetails) => {
      if (queue.current) return Promise.resolve(false);
      return stage(records => ({
        ...records,
        shopDetails,
        // A profile-only save leaves an empty workspace eligible for its original records import.
        legacyImportPending: canImportInto(workspace.current) || undefined,
      })) ?? Promise.resolve(false);
    },
    set<K extends keyof LedgerRecords>(key: K) {
      return (update: SetStateAction<LedgerRecords[K]>) => {
        stage(records => ({
          ...records,
          legacyImportPending: undefined,
          [key]: typeof update === 'function' ? update(records[key]) : update,
        }));
      };
    },
  };
}
