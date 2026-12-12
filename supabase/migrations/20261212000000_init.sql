-- PROHORI (প্রহরী) — database, first version.
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- (Or with the Supabase CLI: supabase db push.)
--
-- Security model: the website talks to the database directly with the public key,
-- so every table has row-level security and the rules below decide who may read or change what.
-- No table is readable or writable by default.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('citizen', 'moderator', 'admin');

-- Same order and names as src/lib/types.ts (INCIDENT_STATUSES).
create type public.report_status as enum (
  'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'VERIFIED_PUBLISHED', 'REJECTED', 'RESOLVED'
);

-- ---------------------------------------------------------------------------
-- Profiles: one per signed-in person, made automatically on first sign-in
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  district text check (char_length(district) <= 40),
  lang text not null default 'bn' check (lang in ('bn', 'en')),
  role public.app_role not null default 'citizen',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    left(coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(coalesce(new.email, ''), '@', 1)), 80)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Role checks used by the rules below. "security definer" so they can read profiles
-- without being blocked by the profiles rules themselves.
create or replace function public.current_role_name()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_role_name() in ('moderator', 'admin'), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_role_name() = 'admin', false);
$$;

-- ---------------------------------------------------------------------------
-- Audit log: written only by the database itself (triggers and functions below)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text not null default '',
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create or replace function public.write_audit(p_action text, p_details text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, actor_name, action, details)
  values (
    auth.uid(),
    coalesce((select name from public.profiles where id = auth.uid()), 'system'),
    p_action,
    left(p_details, 500)
  );
end;
$$;
-- Only the database's own triggers call this.
revoke execute on function public.write_audit(text, text) from public, anon, authenticated;

-- Nobody may change their own role; only an admin may change roles, and it is logged.
create or replace function public.protect_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    -- auth.uid() is null when run from the SQL editor (setting the first admin by hand).
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Only an administrator can change roles';
    end if;
    if auth.uid() is not null and new.id = auth.uid() then
      raise exception 'Administrators cannot change their own role';
    end if;
    perform public.write_audit('ROLE_CHANGE', format('%s: %s → %s', new.name, old.role, new.role));
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_role();

-- ---------------------------------------------------------------------------
-- Personal data: trusted contacts, SOS history (never coordinates), checklist
-- ---------------------------------------------------------------------------
create table public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9 ()-]{3,20}$'),
  relation text not null default '' check (char_length(relation) <= 40),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create index trusted_contacts_user_idx on public.trusted_contacts (user_id);

create table public.sos_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  channel text not null check (channel in ('copy', 'whatsapp', 'sms')),
  with_location boolean not null default false,
  created_at timestamptz not null default now()
);
create index sos_events_user_idx on public.sos_events (user_id, created_at desc);

create table public.checklist_progress (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  item_id text not null check (char_length(item_id) <= 40),
  checked boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- ---------------------------------------------------------------------------
-- Incident reports
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid default auth.uid() references public.profiles (id) on delete set null,
  title_en text not null check (char_length(title_en) between 3 and 140),
  title_bn text not null check (char_length(title_bn) between 3 and 140),
  description_en text not null check (char_length(description_en) between 3 and 2000),
  description_bn text not null check (char_length(description_bn) between 3 and 2000),
  category text not null check (char_length(category) <= 40),
  division text not null check (char_length(division) <= 40),
  district text not null default '' check (char_length(district) <= 40),
  location text not null default '' check (char_length(location) <= 200),
  photo_path text check (char_length(photo_path) <= 200),
  status public.report_status not null default 'SUBMITTED',
  moderated_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_status_idx on public.reports (status, created_at desc);
create index reports_reporter_idx on public.reports (reporter_id);

-- New reports: always start as SUBMITTED, belong to the sender, at most 5 an hour per person.
create or replace function public.before_report_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.reporter_id := auth.uid();
  new.status := 'SUBMITTED';
  new.moderated_by := '';
  new.created_at := now();
  new.updated_at := now();
  if (select count(*) from public.reports
      where reporter_id = auth.uid() and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many reports in the last hour. Please try again later.';
  end if;
  return new;
end;
$$;

create trigger reports_before_insert
  before insert on public.reports
  for each row execute function public.before_report_insert();

-- Moderation: only the status may change, only to the next allowed step (same as src/lib/domain.ts).
create or replace function public.before_report_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed boolean;
begin
  -- The author's account was deleted: the report stays, without a name (from "on delete set null").
  if new.reporter_id is null and old.reporter_id is not null and new.status = old.status
     and (new.title_en, new.description_en, new.photo_path) is not distinct from (old.title_en, old.description_en, old.photo_path) then
    return new;
  end if;

  if (new.id, new.reporter_id, new.title_en, new.title_bn, new.description_en, new.description_bn,
      new.category, new.division, new.district, new.location, new.photo_path, new.created_at)
     is distinct from
     (old.id, old.reporter_id, old.title_en, old.title_bn, old.description_en, old.description_bn,
      old.category, old.division, old.district, old.location, old.photo_path, old.created_at) then
    raise exception 'Only the status of a report can be changed';
  end if;

  allowed := case old.status
    when 'DRAFT' then new.status in ('SUBMITTED')
    when 'SUBMITTED' then new.status in ('UNDER_REVIEW', 'REJECTED')
    when 'UNDER_REVIEW' then new.status in ('VERIFIED_PUBLISHED', 'REJECTED')
    when 'VERIFIED_PUBLISHED' then new.status in ('RESOLVED')
    else false
  end;
  if not allowed then
    raise exception 'A report cannot move from % to %', old.status, new.status;
  end if;

  new.moderated_by := coalesce((select name from public.profiles where id = auth.uid()), 'Moderator');
  new.updated_at := now();
  perform public.write_audit('REPORT_MODERATE', format('%s: %s → %s', old.title_en, old.status, new.status));
  return new;
end;
$$;

create trigger reports_before_update
  before update on public.reports
  for each row execute function public.before_report_update();

-- ---------------------------------------------------------------------------
-- Alerts (published by administrators, hidden after they expire)
-- ---------------------------------------------------------------------------
create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(title_en) between 3 and 200),
  title_bn text not null check (char_length(title_bn) between 3 and 200),
  category text not null default 'General' check (char_length(category) <= 40),
  severity text not null check (severity in ('high', 'medium', 'low')),
  areas_en text[] not null default '{}',
  areas_bn text[] not null default '{}',
  source text not null check (char_length(source) between 2 and 200),
  instructions_en text not null check (char_length(instructions_en) <= 2000),
  instructions_bn text not null check (char_length(instructions_bn) <= 2000),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '48 hours',
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  check (expires_at > issued_at)
);
create index alerts_expires_idx on public.alerts (expires_at desc);

create or replace function public.log_alert_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.write_audit('ALERT_PUBLISH', new.title_en);
    return new;
  elsif tg_op = 'UPDATE' then
    perform public.write_audit('ALERT_UPDATE', new.title_en);
    return new;
  else
    perform public.write_audit('ALERT_REMOVE', old.title_en);
    return old;
  end if;
end;
$$;

create trigger alerts_audit
  after insert or update or delete on public.alerts
  for each row execute function public.log_alert_change();

-- ---------------------------------------------------------------------------
-- Delete my account: removes the person and everything personal.
-- Their unpublished reports are deleted; published ones stay as public information without a name.
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  delete from public.reports where reporter_id = me and status not in ('VERIFIED_PUBLISHED', 'RESOLVED');
  -- Photo files of the deleted reports are removed by the website before this runs (storage API).
  delete from auth.users where id = me; -- cascades to profiles, contacts, SOS history, checklist
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security rules
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.audit_log enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.sos_events enable row level security;
alter table public.checklist_progress enable row level security;
alter table public.reports enable row level security;
alter table public.alerts enable row level security;

-- Profiles: you see and edit your own; staff see everyone (to moderate); admins change roles.
create policy "profiles: read own or staff" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_staff());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin updates any" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Audit log: staff can read; nobody writes directly.
create policy "audit: staff read" on public.audit_log
  for select to authenticated using (public.is_staff());

-- Personal tables: only your own rows.
create policy "contacts: own" on public.trusted_contacts
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "sos: read own" on public.sos_events
  for select to authenticated using (user_id = auth.uid());
create policy "sos: add own" on public.sos_events
  for insert to authenticated with check (user_id = auth.uid());
create policy "checklist: own" on public.checklist_progress
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Reports: published ones are public; unpublished ones only for the author and staff.
create policy "reports: public read published" on public.reports
  for select to anon, authenticated
  using (status in ('VERIFIED_PUBLISHED', 'RESOLVED') or reporter_id = auth.uid() or public.is_staff());
create policy "reports: signed-in can submit" on public.reports
  for insert to authenticated with check (true); -- the insert trigger fixes reporter and status
create policy "reports: staff moderate" on public.reports
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "reports: admin delete" on public.reports
  for delete to authenticated using (public.is_admin());

-- Alerts: anyone sees current ones; staff also see expired; admins publish and remove.
create policy "alerts: public read current" on public.alerts
  for select to anon, authenticated using (expires_at > now() or public.is_staff());
create policy "alerts: admin insert" on public.alerts
  for insert to authenticated with check (public.is_admin());
create policy "alerts: admin update" on public.alerts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "alerts: admin delete" on public.alerts
  for delete to authenticated using (public.is_admin());

-- Table permissions (row-level security narrows these further).
revoke all on all tables in schema public from anon, authenticated;
grant select on public.reports, public.alerts to anon;
grant select, update on public.profiles to authenticated;
grant select on public.audit_log to authenticated;
grant select, insert, update, delete on public.trusted_contacts, public.checklist_progress to authenticated;
grant select, insert on public.sos_events to authenticated;
grant select, insert, update, delete on public.reports, public.alerts to authenticated;
-- Columns a person may change on their own profile (not role, unless admin; see the trigger).
revoke update on public.profiles from authenticated;
grant update (name, district, lang, role) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Photos for reports: private bucket, files under "<user id>/…"
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 2097152, array['image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "photos: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: read own, staff, or published" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'report-photos' and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_staff()
      or exists (
        select 1 from public.reports r
        where r.photo_path = storage.objects.name and r.status in ('VERIFIED_PUBLISHED', 'RESOLVED')
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Live updates: the website listens for new and removed alerts
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.alerts;
