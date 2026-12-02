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
type Workspace = { records: Records; revision: number; mutation_id: string | null };
const empty: Records = { products: [], categories: [], brands: [], customers: [], suppliers: [], sales: [], expenses: [] };
const keys = Object.keys(empty) as (keyof Records)[];
const columns = 'records,revision,mutation_id';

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [legacy] = useState(legacyRecords);
  const workspace = useRef<Workspace | null>(null);
  const queue = useRef<{ base: Workspace; records: Records } | null>(null);
  const active = useRef<symbol | null>(null);

  useEffect(() => {
    const generation = Symbol();
    active.current = generation;
    workspace.current = null;
    queue.current = null;
    setRemote(null);
    setLoading(true);
    setSaving(false);
    setError('');
    const client = supabase;
    if (!owner || !client) return;

    const read = () => client.from('pharmacy_workspaces').select(columns).eq('owner_id', owner).maybeSingle<Workspace>();
    const refresh = async (initialize = false) => {
      if (queue.current) return;
      const starting = workspace.current;
      try {
        let result = await read();
        if (initialize && !result.error && !result.data) {
          const created = await client.from('pharmacy_workspaces').upsert({ owner_id: owner }, {
            onConflict: 'owner_id', ignoreDuplicates: true,
          });
          if (created.error) throw created.error;
          result = await read();
        }
        if (active.current !== generation || queue.current || workspace.current !== starting) return;
        if (result.error || !result.data) throw result.error ?? new Error('Workspace missing');
        workspace.current = result.data;
        setRemote(result.data);
        setLoading(false);
      } catch (failure) {
        if (active.current !== generation || queue.current || workspace.current !== starting) return;
        console.error('Workspace read failed', failure);
        setLoading(false);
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
    if (!client || !owner || !base || !generation) return;
    if (queue.current) {
      queue.current.records = change(queue.current.records);
      return;
    }
    const pending = { base, records: change(base.records) };
    queue.current = pending;
    setSaving(true);
    setError('');
    // All setters in a single pharmacy action share one revision and one write.
    queueMicrotask(async () => {
      if (active.current !== generation) return;
      const mutation = crypto.randomUUID();
      const revision = base.revision + 1;
      try {
        const result = await client.from('pharmacy_workspaces')
          .update({ records: pending.records, revision, mutation_id: mutation })
          .eq('owner_id', owner).eq('revision', base.revision)
          .select(columns).maybeSingle<Workspace>();
        if (active.current !== generation) return;
        if (!result.error && result.data) {
          workspace.current = result.data;
          setRemote(result.data);
          return;
        }
        const latest = await client.from('pharmacy_workspaces').select(columns).eq('owner_id', owner).single<Workspace>();
        if (active.current !== generation) return;
        if (latest.error || !latest.data) throw latest.error ?? new Error('Workspace missing');
        workspace.current = latest.data;
        setRemote(latest.data);
        if (latest.data.mutation_id !== mutation) {
          setError(result.error
            ? 'The save could not be confirmed. Check the refreshed records before retrying.'
            : 'Another device changed the workspace first. Your change was not saved. Review the refreshed records and try again.');
        }
      } catch (failure) {
        if (active.current !== generation) return;
        console.error('Workspace save failed', failure);
        setError('The save could not be confirmed. Reconnect and reload the workspace before retrying.');
      } finally {
        if (active.current === generation) {
          queue.current = null;
          setSaving(false);
        }
      }
    });
  }

  return {
    records: remote?.records ?? empty, ready: remote !== null, loading, saving, error,
    clearError: () => setError(''),
    reload: () => setReload(value => value + 1),
    canImport: !!legacy && remote?.revision === 0,
    importLegacy: () => { if (legacy && workspace.current?.revision === 0 && !queue.current) stage(() => legacy); },
    set<K extends keyof Records>(key: K) {
      return (update: SetStateAction<Records[K]>) => stage(records => ({
        ...records,
        [key]: typeof update === 'function' ? update(records[key]) : update,
      }));
    },
  };
}
