create table public.portfolio_security (
 id boolean primary key default true check(id),
 secret text, pending text, pending_until timestamptz,
 last_step bigint default 0, last_alert timestamptz
);
insert into public.portfolio_security(id) values (true);
create table public.portfolio_sessions (
 token text primary key, expires timestamptz not null
);
create table public.portfolio_events (
 created_at timestamptz default now() not null, event text not null
);
create index on public.portfolio_events(created_at);
create table public.portfolio_snapshots (
 day date primary key default current_date, saved_at timestamptz default now(), content jsonb not null, revision bigint not null
);
alter table public.portfolio_security enable row level security;
alter table public.portfolio_sessions enable row level security;
alter table public.portfolio_events enable row level security;
alter table public.portfolio_snapshots enable row level security;
revoke all on public.portfolio_security, public.portfolio_sessions, public.portfolio_events, public.portfolio_snapshots from public,anon,authenticated;
grant select,update on public.portfolio_security to service_role;
grant select,insert,delete on public.portfolio_sessions to service_role;
grant select,insert on public.portfolio_events to service_role;
grant select on public.portfolio_snapshots to service_role;

create function public.portfolio_snapshot() returns void language plpgsql security definer set search_path = '' as $$
begin
 insert into public.portfolio_snapshots(content,revision) select content,revision from public.portfolio_content where id='main'
 on conflict(day) do nothing;
 delete from public.portfolio_snapshots where day < current_date - 30;
 delete from public.portfolio_events where created_at < now()-interval '30 days';
 delete from public.portfolio_sessions where expires < now();
 update public.portfolio_security set pending=null,pending_until=null where pending_until < now();
end $$;
revoke all on function public.portfolio_snapshot() from public,anon,authenticated;
grant execute on function public.portfolio_snapshot() to service_role;
select public.portfolio_snapshot();

create function public.portfolio_enable_factor(candidate text, step_no bigint) returns boolean language plpgsql security invoker set search_path = '' as $$
begin
 update public.portfolio_security set secret=candidate, pending=null, pending_until=null,last_step=step_no
 where id and secret is null and pending=candidate and pending_until>now();
 if not found then return false; end if;
 delete from public.portfolio_sessions where expires > now();
 return true;
end $$;
revoke all on function public.portfolio_enable_factor(text,bigint) from public,anon,authenticated;
grant execute on function public.portfolio_enable_factor(text,bigint) to service_role;
