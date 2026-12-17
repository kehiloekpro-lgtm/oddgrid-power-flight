create schema if not exists private;

create table if not exists private.oddgrid_quote_requests (
  request_id uuid primary key,
  ip_hash text not null,
  status text not null check (status in ('pending', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists oddgrid_quote_requests_ip_created_idx
  on private.oddgrid_quote_requests (ip_hash, created_at desc);

revoke all on schema private from public, anon, authenticated;
revoke all on table private.oddgrid_quote_requests from public, anon, authenticated;
