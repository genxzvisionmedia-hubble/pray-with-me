-- Postgres (works on Supabase, Neon, Render). Locations are stored exactly but ONLY ever served blurred,
-- except to the one person you have an accepted request with.
create table users (
  id uuid primary key default gen_random_uuid(),
  phone text unique,
  first_name text not null,
  school text,             -- hanafi | shafii | maliki | hanbali
  lang text default 'en',
  audience text default 'everyone',   -- everyone | brothers | sisters
  vouched boolean default false,
  created_at timestamptz default now()
);
create table vouches (voucher uuid references users(id), vouchee uuid references users(id), kind text default 'member', primary key (voucher, vouchee));
create table presence (user_id uuid primary key references users(id), lat double precision, lng double precision, pin_lat double precision, pin_lng double precision, updated_at timestamptz default now());
create table requests (id uuid primary key default gen_random_uuid(), from_user uuid references users(id), to_user uuid references users(id), status text default 'pending', created_at timestamptz default now(), closes_at timestamptz);
create table messages (id bigserial primary key, request_id uuid references requests(id), sender uuid references users(id), body text, kind text default 'text', created_at timestamptz default now());
create table feedback (id bigserial primary key, request_id uuid references requests(id), from_user uuid references users(id), about_user uuid references users(id), thumbs_up boolean, report_reason text, block boolean default false);
create table spots (id uuid primary key default gen_random_uuid(), name text, kind text default 'spot', lat double precision, lng double precision, note text, photo_url text, added_by uuid references users(id), approved boolean default false);
create table contacts (user_id uuid references users(id), name text, phone text);
create table sos_events (id bigserial primary key, user_id uuid references users(id), lat double precision, lng double precision, created_at timestamptz default now());
