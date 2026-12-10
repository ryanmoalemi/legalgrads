-- Removal and correction requests from the public "Remove or correct my listing" form.
-- Anonymous visitors can INSERT only. Nobody on the public API can read, update or delete.
-- The twice-daily routine reads this table with the service role or the management API.
-- Run with return=minimal on the client (no .select() after insert), because anon has no SELECT.

create table if not exists public.listing_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  listing_url text not null default '',
  request_type text not null,
  message text not null default '',
  honeypot text not null default '',
  status text not null default 'new',
  handled_at timestamptz,
  handled_note text,
  constraint listing_requests_name_len check (char_length(btrim(name)) between 2 and 120),
  constraint listing_requests_email_len check (char_length(email) between 5 and 200),
  constraint listing_requests_email_shape check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint listing_requests_url_len check (char_length(listing_url) <= 300),
  constraint listing_requests_message_len check (char_length(message) <= 2000),
  constraint listing_requests_type_check check (request_type in ('remove', 'correct')),
  constraint listing_requests_status_check check (status in ('new', 'in_progress', 'done', 'spam', 'no_match')),
  constraint listing_requests_honeypot_empty check (honeypot = '')
);

create index if not exists listing_requests_status_idx
  on public.listing_requests (status, created_at desc);

alter table public.listing_requests enable row level security;

revoke all on public.listing_requests from anon, authenticated;
grant insert (name, email, listing_url, request_type, message, honeypot)
  on public.listing_requests to anon, authenticated;

drop policy if exists "public inserts listing requests" on public.listing_requests;
create policy "public inserts listing requests"
on public.listing_requests
for insert
to anon, authenticated
with check (
  honeypot = ''
  and status = 'new'
  and handled_at is null
  and char_length(btrim(name)) between 2 and 120
  and char_length(email) between 5 and 200
  and char_length(listing_url) <= 300
  and char_length(message) <= 2000
  and request_type in ('remove', 'correct')
);

notify pgrst, 'reload schema';
