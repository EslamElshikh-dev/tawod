-- Public traffic reaches the dedicated function only. No changes to CRM or Ads tables.
create table public.tawod_opportunities (
  id uuid primary key,
  reference text not null unique check (reference ~ '^TW-[0-9A-F]{16}$'),
  kind text not null check (kind in ('suppliers','subcontractors','careers')),
  name text not null check (char_length(name) between 2 and 110),
  phone text not null check (phone ~ '^9665[0-9]{8}$'),
  city text not null check (char_length(city) between 2 and 70),
  specialty text not null check (char_length(specialty) between 2 and 110),
  years smallint check (years between 0 and 75),
  details jsonb not null default '{}' check (jsonb_typeof(details)='object'),
  files jsonb not null default '[]' check (jsonb_typeof(files)='array' and jsonb_array_length(files)<=3),
  language text not null check (language in ('ar','en')),
  consent_version text not null,
  status text not null default 'new' check (
    status in ('new','review','contacted','archived') or
    (status='shortlisted' and kind='careers') or
    (status='approved' and kind<>'careers')
  ),
  internal_notes text not null default '' check (length(internal_notes)<=2400),
  rating smallint not null default 0 check (rating between 0 and 5),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index tawod_opportunities_open_idx on public.tawod_opportunities
  (kind,phone,lower(name),lower(specialty)) where status <> 'archived';
create index tawod_opportunities_created_idx on public.tawod_opportunities(created_at desc,id);
create index tawod_opportunities_kind_status_idx on public.tawod_opportunities(kind,status);
create table public.tawod_opportunity_limits (
  fingerprint text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 1
);
alter table public.tawod_opportunities enable row level security;
alter table public.tawod_opportunity_limits enable row level security;
revoke all on public.tawod_opportunities,public.tawod_opportunity_limits from public,anon,authenticated,service_role;
grant select,insert,update(status,internal_notes,rating,updated_at,version) on public.tawod_opportunities to service_role;
grant select,insert,update,delete on public.tawod_opportunity_limits to service_role;
create function public.tawod_opportunity_limit(p_key text, p_limit int) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare qty int;
begin
  delete from public.tawod_opportunity_limits where window_start < now()-interval '1 day';
  insert into public.tawod_opportunity_limits as l (fingerprint) values (p_key)
    on conflict(fingerprint) do update set
      hits = case when l.window_start <= now()-interval '15 minutes' then 1 else l.hits+1 end,
      window_start = case when l.window_start <= now()-interval '15 minutes' then now() else l.window_start end
    returning hits into qty;
  return qty <= p_limit;
end $$;
revoke all on function public.tawod_opportunity_limit(text,int) from public,anon,authenticated;
grant execute on function public.tawod_opportunity_limit(text,int) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('tawod-applications','tawod-applications',false,3145728,
  array['application/pdf','image/jpeg','image/png','image/webp']);
-- No anonymous or signed-in browser policies on this bucket. Read via admin-only short-lived links.
