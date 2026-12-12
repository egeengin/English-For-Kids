create table public.family_progress (
  owner_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  snapshot jsonb not null check (
    jsonb_typeof(snapshot) = 'object'
    and snapshot->>'version' is not distinct from '1'
    and octet_length(snapshot::text) <= 2000000
  )
);

alter table public.family_progress enable row level security;
revoke all on public.family_progress from anon, authenticated;
grant select, insert, update on public.family_progress to authenticated;

create policy "Read own family progress" on public.family_progress
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own family progress" on public.family_progress
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own family progress" on public.family_progress
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
