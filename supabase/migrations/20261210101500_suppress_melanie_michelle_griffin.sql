-- Add Melanie Michelle Griffin (Arkansas 2024089, 1melanology@gmail.com in her
-- removal request form, sent from melaniemgriffin1@gmail.com) to the private-table
-- suppression list. Earlier suppressed attorneys stay blocked.
-- Paste this file in the Supabase SQL editor after
-- 20261209203000_suppress_tommy_john_hogan.sql has already been applied.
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
      'ca-362384',
      'ar-2024089'
    )
    or lower(coalesce(email, '')) in (
      'joyannaaa@gmail.com',
      'office@kilidivorcelaw.com',
      'tommy@tjlaw.net',
      'tjhogan7@yahoo.com',
      '1melanology@gmail.com',
      'melaniemgriffin1@gmail.com'
    )
    or public.normalized_attorney_name(full_name) in (
      'anna fuller joy',
      'jl stiggins',
      'hogan john tommy',
      'griffin melanie michelle'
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
    or coalesce(profile_path, '') ~* '/attorneys/ar/[^/]+/[^/]*melanie-michelle-griffin-2024089/?$'
    or coalesce(profile_path, '') in ('melanie-michelle-griffin-2024089')
$$;

delete from public.consumer_waitlist where lower(email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com');
delete from public.profile_views_daily where slug = 'melanie-michelle-griffin-2024089';
delete from public.profile_events where profile_path = '/attorneys/ar/pflugerville-tx/melanie-michelle-griffin-2024089/';
delete from public.profile_claim_codes
where lower(email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com')
   or profile_path = '/attorneys/ar/pflugerville-tx/melanie-michelle-griffin-2024089/';
delete from public.profile_claim_mail where lower(email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com');
delete from public.profile_claim_reports
where profile_path = '/attorneys/ar/pflugerville-tx/melanie-michelle-griffin-2024089/'
   or lower(reporter_email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com')
   or lower(claimed_email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com');
delete from public.profile_owner_edits
where profile_path = '/attorneys/ar/pflugerville-tx/melanie-michelle-griffin-2024089/'
   or lower(email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com')
   or public.normalized_attorney_name(full_name) = 'griffin melanie michelle'
   or (lower(coalesce(state_code, '')) = 'ar' and bar_number = '2024089');
delete from public.claim_contacts
where profile_path = '/attorneys/ar/pflugerville-tx/melanie-michelle-griffin-2024089/';
delete from public.attorney_profiles
where (lower(coalesce(licensed_state, '')) = 'ar' and bar_number = '2024089')
   or lower(coalesce(email, '')) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com')
   or public.normalized_attorney_name(full_name) = 'griffin melanie michelle';
delete from public.attorney_applications
where (lower(coalesce(licensed_state, '')) = 'ar' and bar_number = '2024089')
   or lower(email) in ('1melanology@gmail.com', 'melaniemgriffin1@gmail.com')
   or public.normalized_attorney_name(full_name) = 'griffin melanie michelle';
