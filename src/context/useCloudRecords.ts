import { useEffect, useRef, useState } from 'react';
import type { SetStateAction } from 'react';
import type { Brand, Category, Customer, Expense, Product, SaleTransaction, Supplier } from '../types';
import { supabase } from '../utils/supabase';

type Records = {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: SaleTransaction[];
  expenses: Expense[];
};
type Workspace = { owner_id: string; records: Records; revision: number; mutation_id: string | null };
const empty: Records = { products: [], categories: [], brands: [], customers: [], suppliers: [], sales: [], expenses: [] };
const keys = Object.keys(empty) as (keyof Records)[];
const columns = 'owner_id,records,revision,mutation_id';
const requestTimeout = () => AbortSignal.timeout(12000);

function legacyRecords(): Records | null {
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

export function useCloudRecords(owner: string | undefined) {
  const [remote, setRemote] = useState<Workspace | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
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
        if (!workspace.current) setError('The pharmacy workspace could not be loaded. Check the Supabase setup and try again.');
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

  function stage(change: (records: Records) => Records) {
    const client = supabase;
    const base = workspace.current;
    const generation = active.current;
    if (!client || !owner || !base || base.owner_id !== owner || !generation) return;
    if (queue.current) {
      if (!queue.current.started) queue.current.records = change(queue.current.records);
      return;
    }
    const pending = { records: change(base.records), started: false };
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
        if (active.current !== generation) return;
        if (!result.error && result.data) {
          workspace.current = result.data;
          setRemote(result.data);
          return true;
        }
        const latest = await client.from('pharmacy_workspaces').select(columns).eq('owner_id', owner)
          .abortSignal(requestTimeout()).single<Workspace>();
        if (active.current !== generation) return;
        if (latest.error || !latest.data) throw latest.error ?? new Error('Workspace missing');
        workspace.current = latest.data;
        setRemote(latest.data);
        if (latest.data.mutation_id !== mutation) {
          setError(result.error
            ? 'The save could not be confirmed. Check the refreshed records before retrying.'
            : 'Another device changed the workspace first. Your change was not saved. Review the refreshed records and try again.');
        }
        return latest.data.mutation_id === mutation;
      } catch (failure) {
        if (active.current !== generation) return;
        console.error('Workspace save failed', failure);
        setError('The save could not be confirmed. Reconnect and reload the workspace before retrying.');
        return false;
      } finally {
        if (active.current === generation) {
          queue.current = null;
          setSaving(false);
        }
      }
    });
  }

  const loaded = remote?.owner_id === owner ? remote : null;
  return {
    committed: () => committed.current,
    records: loaded?.records ?? empty, ready: loaded !== null, saving, error,
    clearError: () => setError(''),
    reload: () => setReload(value => value + 1),
    canImport: !!legacy && loaded?.revision === 0,
    importLegacy: () => { if (legacy && workspace.current?.revision === 0 && !queue.current) stage(() => legacy); },
    set<K extends keyof Records>(key: K) {
      return (update: SetStateAction<Records[K]>) => stage(records => ({
        ...records,
        [key]: typeof update === 'function' ? update(records[key]) : update,
      }));
    },
  };
}
