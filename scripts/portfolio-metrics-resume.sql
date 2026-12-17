create table public.portfolio_daily (
  day date not null, metric text not null, hits bigint not null default 1,
  primary key(day, metric)
);
create table public.portfolio_pdfs (
  id uuid primary key default gen_random_uuid(),
  payload text not null check(length(payload) between 8 and 4194304),
  created_at timestamptz not null default now()
);
alter table public.portfolio_daily enable row level security;
alter table public.portfolio_pdfs enable row level security;
revoke all on public.portfolio_daily, public.portfolio_pdfs from public, anon, authenticated;
grant select,insert,update on public.portfolio_daily to service_role;
grant select,insert on public.portfolio_pdfs to service_role;

create function public.portfolio_count(metric_name text) returns void
language sql security invoker set search_path = '' as $$
  insert into public.portfolio_daily(day,metric)
  values ((now() at time zone 'Asia/Kolkata')::date,metric_name)
  on conflict(day,metric) do update set hits=public.portfolio_daily.hits+1;
$$;
revoke all on function public.portfolio_count(text) from public, anon, authenticated;
grant execute on function public.portfolio_count(text) to service_role;
