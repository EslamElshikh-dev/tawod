-- Rehearsal only, after #110. Outside migrations to exclude db push.
-- Requires a fresh isolated database. Never connect this test harness to a hosted project.
begin;
create schema opportunity_private;
revoke all on schema opportunity_private from public,anon,authenticated,service_role;
create role opportunity_api nologin;
create role opportunity_worker nologin;
grant usage on schema opportunity_private,public to opportunity_api,opportunity_worker;
set local search_path = opportunity_private,pg_catalog;

create table staff_sessions (
 token_hash text primary key, principal uuid not null, duty text not null
 check(duty in ('hr','procurement','reviewer','owner')),
 expires_at timestamptz not null, mfa_until timestamptz not null, revoked_at timestamptz
);
create table lifecycle (
 application uuid primary key references public.tawod_opportunities on delete cascade,
 next_review timestamptz not null, review_until timestamptz not null,
 review_owner uuid, basis text, closed_at timestamptz, scan text not null default 'pending'
 check(scan in ('pending','clean','blocked')), frozen boolean not null default false
);
create table consent (
 application uuid not null, purpose text not null check(purpose in ('current','future')),
 notice text not null, locale text not null, channel text not null, granted_at timestamptz not null,
 withdrawn_at timestamptz, primary key(application,purpose)
);
-- Independent record survives closure only when explicitly requested. No CV or free text.
create table pool (
 application uuid primary key, ref_tag text not null, phone text not null, city text not null,
 specialty text not null, expires_at timestamptz not null, inactive boolean not null default false
);
create table cases (
 id uuid primary key, application uuid, right_kind text not null
 check(right_kind in ('access','copy','correct','erase','withdraw','future','expiry','closure')),
 channel text not null check(channel in ('portal','phone','email','scheduled')),
 state text not null check(state in ('challenge','manual','verified','reviewed','approved','running','retained','copies','complete','denied')),
 opened timestamptz not null, due timestamptz not null, extended text, notified_at timestamptz,
 otp_tag text, attempts int not null default 0, otp_until timestamptz, ticket_tag text,
 reviewer uuid, approver uuid, approved_until timestamptz, scope_hash text, row_version int,
 verification_proof uuid, extension_proof uuid, decision_proof uuid, reason text, completed_at timestamptz,
 check(approver is null or (reviewer is not null and approver<>reviewer))
);
create index on cases(application,state);
create index on cases(due) where completed_at is null;
create table holds (
 application uuid primary key, grounds text not null check(grounds in ('statute','proceeding')),
 evidence uuid not null, fields text[] not null, responsible uuid not null, until_at timestamptz not null,
 review_at timestamptz not null
);
-- Segregated judicial/statutory subset. Readable only by the offline worker.
create table retained (
 application uuid primary key, case_id uuid not null unique references cases,
 evidence uuid not null, fields text[] not null, payload jsonb not null,
 paths jsonb not null, sealed_at timestamptz not null
);
alter table retained enable row level security;
create policy held_worker on retained to opportunity_worker using(true) with check(true);
create policy held_metadata on retained for select to opportunity_api using(true);
create table steps (
 case_id uuid references cases on delete cascade, file_tag text not null,
 confirmed timestamptz not null, primary key(case_id,file_tag)
);
create table receipts (
 id uuid primary key, application uuid not null, category text not null
 check(category in ('export','file','backup','recipient','logs','inbox')),
 expires_at timestamptz not null, actor uuid, verified_at timestamptz, proof uuid
);
create table audit (
 id uuid primary key default gen_random_uuid(), case_id uuid, actor uuid,
 event text not null, occurred timestamptz not null
);
create table limits (tag text primary key, start_at timestamptz not null, hits int not null);
do $$
declare t text;
begin
 foreach t in array array['staff_sessions','lifecycle','consent','pool','cases','holds','steps','receipts','audit','limits'] loop
   execute format('alter table %I enable row level security',t);
   execute format('create policy internal on %I to opportunity_api,opportunity_worker using(true) with check(true)',t);
 end loop;
end $$;
revoke all on all tables in schema opportunity_private from public,anon,authenticated,service_role;
grant select,insert,delete on retained to opportunity_worker;
grant select(application,case_id,evidence,fields,paths,sealed_at) on retained to opportunity_api;
grant select on staff_sessions to opportunity_api;
grant select,insert,update on lifecycle,consent,pool,cases,holds,receipts,limits to opportunity_api;
grant insert on audit to opportunity_api,opportunity_worker;
grant select on lifecycle,holds,consent,pool,receipts to opportunity_worker;
grant select,insert on steps to opportunity_worker;
-- A worker cannot grant approval, change its bounds or select a different target.
grant select,update(state) on cases to opportunity_worker;
create function enforce_execution() returns trigger
language plpgsql security invoker set search_path = pg_catalog as $$
begin
  if current_user = 'opportunity_worker' and not coalesce((
    old.id::text = current_setting('opportunity.case_id',true)
    and old.right_kind in ('erase','withdraw','closure','future','expiry')
    and old.application is not null and old.scope_hash is not null
    and old.reviewer <> old.approver and old.approved_until > clock_timestamp()
    and ((old.state='approved' and new.state='running')
      or (old.state='running' and new.state in ('running','retained','copies')))
  ),false) then
    raise insufficient_privilege using message='No valid execution grant';
  end if;
  return new;
end $$;
create trigger guard_execution before update on cases
  for each row execute function enforce_execution();

-- Match the purpose as well as the application. A future-contact withdrawal
-- must never authorize deletion of the current application or its consent.
create function permitted_target(a uuid, purpose text) returns boolean
language sql security invoker set search_path = pg_catalog as $$
  select exists(
    select 1 from opportunity_private.cases c
    where c.id::text=current_setting('opportunity.case_id',true)
      and c.application=a and c.state='running' and c.scope_hash is not null
      and c.reviewer<>c.approver and c.approved_until>clock_timestamp()
      and ((purpose='future' and c.right_kind in ('erase','future','expiry'))
        or (purpose='current' and c.right_kind in ('erase','withdraw','closure')))
  )
$$;
revoke all on function permitted_target(uuid,text) from public;
grant execute on function permitted_target(uuid,text) to opportunity_worker;
create policy pool_scope on pool as restrictive for delete to opportunity_worker
 using (inactive and permitted_target(application,'future')
   and (not exists(select from holds h where h.application=pool.application and 'pool'=any(h.fields))
     or exists(select from retained r where r.application=pool.application
       and r.case_id::text=current_setting('opportunity.case_id',true) and r.payload ? 'pool')));
create policy consent_scope on consent as restrictive for delete to opportunity_worker
 using (permitted_target(application,purpose) and
   ((purpose='current' and not exists(select from public.tawod_opportunities t where t.id=consent.application))
    or (purpose='future' and not exists(select from pool p where p.application=consent.application))));
create policy retained_scope on retained as restrictive for delete to opportunity_worker
 using (permitted_target(application,'current') and case_id::text=current_setting('opportunity.case_id',true)
   and not exists(select from holds h where h.application=retained.application));
create policy retained_create on retained as restrictive for insert to opportunity_worker
 with check (permitted_target(application,'current') and case_id::text=current_setting('opportunity.case_id',true)
   and exists(select from holds h where h.application=retained.application
     and h.evidence=retained.evidence and h.fields=retained.fields));
grant delete on pool,consent to opportunity_worker;
grant delete on limits to opportunity_api;
grant select,insert,update(status,internal_notes,rating,updated_at,version,name,city,specialty)
 on public.tawod_opportunities to opportunity_api;
create policy api_active on public.tawod_opportunities for select to opportunity_api using(true);
create policy api_insert on public.tawod_opportunities for insert to opportunity_api with check(true);
create policy api_update on public.tawod_opportunities for update to opportunity_api using(true) with check(true);
grant select,delete on public.tawod_opportunities to opportunity_worker;
create policy worker_read on public.tawod_opportunities for select to opportunity_worker using(true);
create policy scoped_erase on public.tawod_opportunities for delete to opportunity_worker using (
 exists(select from opportunity_private.cases c join opportunity_private.lifecycle l using(application)
 where c.id::text=current_setting('opportunity.case_id',true) and c.application=tawod_opportunities.id
 and c.state='running' and c.right_kind in ('erase','withdraw','closure')
 and c.row_version=tawod_opportunities.version and l.frozen and c.approver is not null
 and c.reviewer<>c.approver and c.approved_until>clock_timestamp()
 and (not exists(select from opportunity_private.holds h where h.application=c.application)
   or exists(select from opportunity_private.retained r join opportunity_private.holds h
    on h.application=r.application and h.evidence=r.evidence and h.fields=r.fields
    where r.application=c.application and r.case_id=c.id)))
);
grant delete on opportunity_private.holds to opportunity_api;
-- Read-only masked service views never require browser table privileges.
-- The former service-role write path must not bypass the new application roles.
revoke all on public.tawod_opportunities from service_role;
revoke update(status,internal_notes,rating,updated_at,version) on public.tawod_opportunities from service_role;
commit;
