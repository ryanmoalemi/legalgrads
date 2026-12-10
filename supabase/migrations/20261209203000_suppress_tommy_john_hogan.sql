-- Add Tommy John Hogan (California 362384, tommy@tjlaw.net on the State Bar
-- roster, tjhogan7@yahoo.com on his removal request) to the private-table
-- suppression list. Earlier suppressed attorneys stay blocked.
-- Paste this file in the Supabase SQL editor after
-- 20261122220000_suppress_jl_stiggins.sql has already been applied.
-- Safe when no matching row exists. See docs/opt-out.md.

create or replace function public.attorney_is_suppressed(
  full_name text,
  email text,
  licensed_state text,
  bar_number text,
  profile_path text
)
returns boolean
language sql
immutable
as $$
  select
    lower(coalesce(licensed_state, '')) || '-' || lower(coalesce(bar_number, '')) in (
      'ny-6118061',
      'id-13152',
      'ut-19349',
      'ca-362384'
    )
    or lower(coalesce(email, '')) in (
      'joyannaaa@gmail.com',
      'office@kilidivorcelaw.com',
      'tommy@tjlaw.net',
      'tjhogan7@yahoo.com'
    )
    or public.normalized_attorney_name(full_name) in (
      'anna fuller joy',
      'jl stiggins',
      'hogan john tommy'
    )
    or coalesce(profile_path, '') ~* '/attorneys/ny/[^/]+/[^/]*6118061/?$'
    or coalesce(profile_path, '') ~* 'joy-anna-fuller'
    or coalesce(profile_path, '') = 'joy-anna-fuller-6118061'
    or coalesce(profile_path, '') ~* '/attorneys/id/[^/]+/[^/]*13152/?$'
    or coalesce(profile_path, '') ~* '/attorneys/ut/[^/]+/[^/]*19349/?$'
    or coalesce(profile_path, '') ~* 'jl-stiggins'
    or coalesce(profile_path, '') in ('jl-stiggins-13152', 'jl-stiggins-19349')
    or coalesce(profile_path, '') ~* '/attorneys/ca/[^/]+/[^/]*tommy-john-hogan-362384/?$'
    or coalesce(profile_path, '') in ('tommy-john-hogan-362384')
$$;

delete from public.consumer_waitlist where lower(email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com');
delete from public.profile_views_daily where slug = 'tommy-john-hogan-362384';
delete from public.profile_events where profile_path = '/attorneys/ca/los-angeles/tommy-john-hogan-362384/';
delete from public.profile_claim_codes
where lower(email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com')
   or profile_path = '/attorneys/ca/los-angeles/tommy-john-hogan-362384/';
delete from public.profile_claim_mail where lower(email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com');
delete from public.profile_claim_reports
where profile_path = '/attorneys/ca/los-angeles/tommy-john-hogan-362384/'
   or lower(reporter_email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com')
   or lower(claimed_email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com');
delete from public.profile_owner_edits
where profile_path = '/attorneys/ca/los-angeles/tommy-john-hogan-362384/'
   or lower(email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com')
   or public.normalized_attorney_name(full_name) = 'hogan john tommy'
   or (lower(coalesce(state_code, '')) = 'ca' and bar_number = '362384');
delete from public.claim_contacts
where profile_path = '/attorneys/ca/los-angeles/tommy-john-hogan-362384/';
delete from public.attorney_profiles
where (lower(coalesce(licensed_state, '')) = 'ca' and bar_number = '362384')
   or lower(coalesce(email, '')) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com')
   or public.normalized_attorney_name(full_name) = 'hogan john tommy';
delete from public.attorney_applications
where (lower(coalesce(licensed_state, '')) = 'ca' and bar_number = '362384')
   or lower(email) in ('tommy@tjlaw.net', 'tjhogan7@yahoo.com')
   or public.normalized_attorney_name(full_name) = 'hogan john tommy';
