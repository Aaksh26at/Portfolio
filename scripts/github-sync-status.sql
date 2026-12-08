create table if not exists public.portfolio_github_sync (
  id boolean primary key check (id),
  completed_at timestamptz not null,
  added integer not null,
  deferred integer not null
);
alter table public.portfolio_github_sync enable row level security;
revoke all on public.portfolio_github_sync from public, anon, authenticated;
grant select, insert, update on public.portfolio_github_sync to service_role;
