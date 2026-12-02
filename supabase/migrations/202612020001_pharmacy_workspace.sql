-- Each provisioned Supabase Auth account owns one pharmacy workspace.
create table public.pharmacy_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  records jsonb not null default '{"products":[],"categories":[],"brands":[],"customers":[],"suppliers":[],"sales":[],"expenses":[]}',
  revision integer not null default 0 check (revision >= 0),
  mutation_id uuid,
  constraint pharmacy_record_shape check (
    (jsonb_typeof(records) = 'object'
      and jsonb_typeof(records->'products') = 'array'
      and jsonb_typeof(records->'categories') = 'array'
      and jsonb_typeof(records->'brands') = 'array'
      and jsonb_typeof(records->'customers') = 'array'
      and jsonb_typeof(records->'suppliers') = 'array'
      and jsonb_typeof(records->'sales') = 'array'
      and jsonb_typeof(records->'expenses') = 'array') is true
  )
);

alter table public.pharmacy_workspaces enable row level security;
revoke all on public.pharmacy_workspaces from anon, authenticated;
grant select on public.pharmacy_workspaces to authenticated;
grant insert (owner_id) on public.pharmacy_workspaces to authenticated;
grant update (records, revision, mutation_id) on public.pharmacy_workspaces to authenticated;

create policy "Read own pharmacy"
on public.pharmacy_workspaces for select to authenticated
using ((select auth.uid()) = owner_id);

create policy "Create own pharmacy"
on public.pharmacy_workspaces for insert to authenticated
with check ((select auth.uid()) = owner_id);

create policy "Update own pharmacy"
on public.pharmacy_workspaces for update to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);
