// Tests the database rules without a Supabase project: runs the migration in PGlite (Postgres in Node)
// with small stand-ins for Supabase's auth and storage schemas, then acts as each kind of user.
// Run: npm run test:db
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new PGlite();

// --- Stand-ins for what Supabase provides --------------------------------------------------
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant select, insert, delete on storage.objects to anon, authenticated;
  create publication supabase_realtime;
`);

for (const f of readdirSync('supabase/migrations').sort()) {
  await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'));
}

// --- Helpers ----------------------------------------------------------------------------------
const ids = {
  alice: '11111111-1111-1111-1111-111111111111', // citizen
  bob: '22222222-2222-2222-2222-222222222222', // citizen
  mona: '33333333-3333-3333-3333-333333333333', // moderator
  adam: '44444444-4444-4444-4444-444444444444', // admin
};
for (const [name, id] of Object.entries(ids)) {
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`, [
    id,
    `${name}@example.com`,
    JSON.stringify({ name: name[0].toUpperCase() + name.slice(1) }),
  ]);
}
// Setting roles by hand, as the README tells the owner to do in the SQL editor (no signed-in user).
await db.query(`update public.profiles set role = 'moderator' where id = $1`, [ids.mona]);
await db.query(`update public.profiles set role = 'admin' where id = $1`, [ids.adam]);

/** Runs queries as a user (or as a guest when who is null), inside a transaction that is kept. */
async function as(who, fn) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [who ? ids[who] : '']);
    await tx.exec(`set local role ${who ? 'authenticated' : 'anon'}`);
    return fn(tx);
  });
}
const rows = async (who, sql, params) => (await as(who, (tx) => tx.query(sql, params))).rows;
async function fails(who, sql, params, pattern) {
  await assert.rejects(as(who, (tx) => tx.query(sql, params)), pattern);
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log('  ok  ' + name);
}

const report = (title) => [title, title, 'Description of ' + title, 'Description of ' + title, 'fire', 'Dhaka', 'Dhaka', 'Mirpur 10'];
const INSERT_REPORT = `insert into public.reports (title_en, title_bn, description_en, description_bn, category, division, district, location)
  values ($1,$2,$3,$4,$5,$6,$7,$8) returning id, status, reporter_id`;

// --- Tests ------------------------------------------------------------------------------------
console.log('Database rules');

await test('profiles are made on sign-up with the name given', async () => {
  const r = await rows('alice', `select name, role from public.profiles where id = auth.uid()`);
  assert.deepEqual(r, [{ name: 'Alice', role: 'citizen' }]);
});

await test('a citizen sees only their own profile', async () => {
  assert.equal((await rows('alice', `select id from public.profiles`)).length, 1);
});

await test('staff see all profiles', async () => {
  assert.equal((await rows('mona', `select id from public.profiles`)).length, 4);
});

await test('a citizen cannot make themselves admin', async () => {
  await fails('alice', `update public.profiles set role = 'admin' where id = auth.uid()`, [], /Only an administrator/);
});

await test('a citizen can change their own name but not someone else’s', async () => {
  await rows('alice', `update public.profiles set name = 'Alice B' where id = auth.uid()`);
  const changed = await rows('alice', `update public.profiles set name = 'Hacked' where id = $1 returning id`, [ids.bob]);
  assert.equal(changed.length, 0);
});

await test('an admin can change another person’s role, and it is logged', async () => {
  await rows('adam', `update public.profiles set role = 'moderator' where id = $1`, [ids.bob]);
  await rows('adam', `update public.profiles set role = 'citizen' where id = $1`, [ids.bob]);
  const log = await rows('adam', `select action from public.audit_log where action = 'ROLE_CHANGE'`);
  assert.ok(log.length >= 2);
});

await test('an admin cannot change their own role', async () => {
  await fails('adam', `update public.profiles set role = 'citizen' where id = auth.uid()`, [], /own role/);
});

await test('trusted contacts are private to their owner', async () => {
  await rows('alice', `insert into public.trusted_contacts (name, phone, relation) values ('Mother', '01711000000', 'Family')`);
  assert.equal((await rows('alice', `select * from public.trusted_contacts`)).length, 1);
  assert.equal((await rows('bob', `select * from public.trusted_contacts`)).length, 0);
  assert.equal((await rows('adam', `select * from public.trusted_contacts`)).length, 0); // not even admins
  await fails('bob', `insert into public.trusted_contacts (user_id, name, phone) values ($1, 'X', '01700000000')`, [ids.alice], /row-level security/);
});

await test('phone numbers are checked', async () => {
  await fails('alice', `insert into public.trusted_contacts (name, phone) values ('X', 'call me')`, [], /check constraint/);
});

await test('guests cannot read or write personal tables', async () => {
  await fails(null, `select * from public.trusted_contacts`, [], /permission denied/);
  await fails(null, `insert into public.sos_events (channel) values ('sms')`, [], /permission denied/);
});

await test('SOS history and checklist are private', async () => {
  await rows('alice', `insert into public.sos_events (channel, with_location) values ('whatsapp', true)`);
  await rows('alice', `insert into public.checklist_progress (item_id) values ('chk-1')`);
  assert.equal((await rows('bob', `select * from public.sos_events`)).length, 0);
  assert.equal((await rows('bob', `select * from public.checklist_progress`)).length, 0);
  assert.equal((await rows('alice', `select * from public.checklist_progress`)).length, 1);
});

let reportId;
await test('a new report always starts as SUBMITTED and belongs to the sender', async () => {
  const r = await rows('alice', INSERT_REPORT.replace(') returning', ') returning'), report('Road blocked'));
  assert.equal(r[0].status, 'SUBMITTED');
  assert.equal(r[0].reporter_id, ids.alice);
  reportId = r[0].id;
  // Trying to publish directly or post as someone else is overridden.
  const sneaky = await rows(
    'alice',
    `insert into public.reports (title_en, title_bn, description_en, description_bn, category, division, status, reporter_id)
     values ('Sneaky', 'Sneaky', 'abc', 'abc', 'fire', 'Dhaka', 'VERIFIED_PUBLISHED', $1) returning status, reporter_id`,
    [ids.bob],
  );
  assert.deepEqual(sneaky[0], { status: 'SUBMITTED', reporter_id: ids.alice });
});

await test('guests cannot submit reports', async () => {
  await fails(null, INSERT_REPORT, report('Guest report'), /permission denied/);
});

await test('unpublished reports are visible only to the author and staff', async () => {
  const q = `select id from public.reports where id = $1`;
  assert.equal((await rows('alice', q, [reportId])).length, 1);
  assert.equal((await rows('mona', q, [reportId])).length, 1);
  assert.equal((await rows('bob', q, [reportId])).length, 0);
  assert.equal((await rows(null, q, [reportId])).length, 0);
});

await test('authors cannot change their report’s status', async () => {
  const r = await rows('alice', `update public.reports set status = 'UNDER_REVIEW' where id = $1 returning id`, [reportId]);
  assert.equal(r.length, 0);
});

await test('moderators must follow the status order', async () => {
  await fails('mona', `update public.reports set status = 'VERIFIED_PUBLISHED' where id = $1`, [reportId], /cannot move from SUBMITTED/);
  await rows('mona', `update public.reports set status = 'UNDER_REVIEW' where id = $1`, [reportId]);
  await rows('mona', `update public.reports set status = 'VERIFIED_PUBLISHED' where id = $1`, [reportId]);
  const r = await rows('mona', `select status, moderated_by from public.reports where id = $1`, [reportId]);
  assert.deepEqual(r[0], { status: 'VERIFIED_PUBLISHED', moderated_by: 'Mona' });
});

await test('moderators cannot rewrite a report’s text', async () => {
  await fails('mona', `update public.reports set title_en = 'Edited' where id = $1`, [reportId], /Only the status/);
});

await test('published reports are public', async () => {
  assert.equal((await rows(null, `select id from public.reports where id = $1`, [reportId])).length, 1);
  assert.equal((await rows('bob', `select id from public.reports where id = $1`, [reportId])).length, 1);
});

await test('at most 5 reports an hour per person', async () => {
  for (let i = 0; i < 3; i++) await rows('alice', INSERT_REPORT, report('Report ' + i)); // 2 made above, now 5
  await fails('alice', INSERT_REPORT, report('One too many'), /Too many reports/);
});

await test('only admins publish alerts; moderators and citizens cannot', async () => {
  const insert = `insert into public.alerts (title_en, title_bn, severity, source, instructions_en, instructions_bn)
                  values ('Cyclone warning', 'ঘূর্ণিঝড় সতর্কতা', 'high', 'BMD', 'Go to a shelter', 'আশ্রয়কেন্দ্রে যান')`;
  await fails('alice', insert, [], /row-level security/);
  await fails('mona', insert, [], /row-level security/);
  await rows('adam', insert);
  assert.equal((await rows(null, `select id from public.alerts`)).length, 1);
});

await test('expired alerts are hidden from the public but kept for staff', async () => {
  await rows(
    'adam',
    `insert into public.alerts (title_en, title_bn, severity, source, instructions_en, instructions_bn, issued_at, expires_at)
     values ('Old flood watch', 'পুরোনো বন্যা সতর্কতা', 'medium', 'FFWC', 'x', 'x', now() - interval '3 days', now() - interval '1 day')`,
  );
  assert.equal((await rows(null, `select id from public.alerts`)).length, 1);
  assert.equal((await rows('mona', `select id from public.alerts`)).length, 2);
});

await test('the audit log is readable by staff only, and nobody can write to it', async () => {
  assert.ok((await rows('mona', `select * from public.audit_log`)).length > 0);
  assert.equal((await rows('alice', `select * from public.audit_log`)).length, 0);
  await fails('adam', `insert into public.audit_log (action) values ('FAKE')`, [], /permission denied/);
  await fails('adam', `select public.write_audit('FAKE', 'x')`, [], /permission denied/);
});

await test('photos: upload only into your own folder; private until the report is published', async () => {
  await rows('alice', `insert into storage.objects (bucket_id, name) values ('report-photos', $1)`, [`${ids.alice}/a.jpg`]);
  await fails('bob', `insert into storage.objects (bucket_id, name) values ('report-photos', $1)`, [`${ids.alice}/b.jpg`], /row-level security/);
  const q = `select name from storage.objects where name = $1`;
  assert.equal((await rows('bob', q, [`${ids.alice}/a.jpg`])).length, 0);
  assert.equal((await rows('mona', q, [`${ids.alice}/a.jpg`])).length, 1);
});

await test('deleting an account removes personal data and unpublished reports, keeps published ones anonymous', async () => {
  await rows('alice', `select public.delete_my_account()`);
  const left = await db.query(
    `select (select count(*) from public.profiles where id = $1)::int as profiles,
            (select count(*) from public.trusted_contacts where user_id = $1)::int as contacts,
            (select count(*) from public.sos_events where user_id = $1)::int as sos,
            (select count(*) from public.reports where reporter_id = $1)::int as reports,
            (select reporter_id from public.reports where id = $2) as published_reporter,
            (select count(*) from public.reports where id = $2)::int as published_kept`,
    [ids.alice, reportId],
  );
  assert.deepEqual(left.rows[0], { profiles: 0, contacts: 0, sos: 0, reports: 0, published_reporter: null, published_kept: 1 });
});

await test('guests cannot call delete_my_account', async () => {
  await fails(null, `select public.delete_my_account()`, [], /permission denied/);
});

console.log(`\n${passed} passed`);
