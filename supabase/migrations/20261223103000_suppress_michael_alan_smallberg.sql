-- Add Michael Alan Smallberg's California listing (California 365961, city on
-- record San Diego, CA), at the request of Incogni Privacy Service acting as his
-- authorized agent (authorization form signed by Michael Smallberg, email
-- address on the form mas176030@gmail.com), to the private-table
-- suppression list. Earlier suppressed attorneys stay blocked.
-- No other listing of this person was found on the site.
-- Apply after 20261222210000_suppress_patrick_xuan_tran.sql.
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
      'ar-2024089',
      'ca-355412',
      'ca-369300',
      'ca-364635',
      'ca-365961'
    )
    or lower(coalesce(email, '')) in (
      'joyannaaa@gmail.com',
      'office@kilidivorcelaw.com',
      'tommy@tjlaw.net',
      'tjhogan7@yahoo.com',
      '1melanology@gmail.com',
      'melaniemgriffin1@gmail.com',
      'ellacauthen1@proton.me',
      'jbaker@ttcmgroup.com',
      'jonathanmorganbaker@gmail.com',
      'patrickxtran@gmail.com',
      'mas176030@gmail.com'
    )
    or public.normalized_attorney_name(full_name) in (
      'anna fuller joy',
      'jl stiggins',
      'hogan john tommy',
      'griffin melanie michelle',
      'azam sabah',
      'patrick tran xuan',
      'alan michael smallberg'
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
    or coalesce(profile_path, '') ~* '/attorneys/ca/[^/]+/[^/]*sabah-azam-355412/?$'
    or coalesce(profile_path, '') in ('sabah-azam-355412')
    or coalesce(profile_path, '') ~* '/attorneys/ca/[^/]+/[^/]*jonathan-morgan-baker-369300/?$'
    or coalesce(profile_path, '') in ('jonathan-morgan-baker-369300')
    or coalesce(profile_path, '') ~* '/attorneys/ca/[^/]+/[^/]*patrick-xuan-tran-364635/?$'
    or coalesce(profile_path, '') in ('patrick-xuan-tran-364635')
    or coalesce(profile_path, '') ~* '/attorneys/ca/[^/]+/[^/]*michael-alan-smallberg-365961/?$'
    or coalesce(profile_path, '') in ('michael-alan-smallberg-365961')
$$;

delete from public.consumer_waitlist where lower(email) = 'mas176030@gmail.com';
delete from public.profile_views_daily where slug = 'michael-alan-smallberg-365961';
delete from public.profile_events where profile_path = '/attorneys/ca/san-diego/michael-alan-smallberg-365961/';
delete from public.profile_claim_codes
where lower(email) = 'mas176030@gmail.com'
   or profile_path = '/attorneys/ca/san-diego/michael-alan-smallberg-365961/';
delete from public.profile_claim_mail where lower(email) = 'mas176030@gmail.com';
delete from public.profile_claim_reports
where profile_path = '/attorneys/ca/san-diego/michael-alan-smallberg-365961/'
   or lower(reporter_email) = 'mas176030@gmail.com'
   or lower(claimed_email) = 'mas176030@gmail.com';
delete from public.profile_owner_edits
where profile_path = '/attorneys/ca/san-diego/michael-alan-smallberg-365961/'
   or lower(email) = 'mas176030@gmail.com'
   or (lower(coalesce(state_code, '')) = 'ca' and bar_number = '365961');
delete from public.claim_contacts
where profile_path = '/attorneys/ca/san-diego/michael-alan-smallberg-365961/';
delete from public.attorney_profiles
where (lower(coalesce(licensed_state, '')) = 'ca' and bar_number = '365961')
   or lower(coalesce(email, '')) = 'mas176030@gmail.com';
delete from public.attorney_applications
where (lower(coalesce(licensed_state, '')) = 'ca' and bar_number = '365961')
   or lower(coalesce(email, '')) = 'mas176030@gmail.com';
