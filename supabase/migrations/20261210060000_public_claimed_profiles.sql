-- Public, read-only list of approved claims for the static build.
-- scripts/emit_profile_pages.py calls this at build time so an approved claim is written
-- into the profile page HTML itself (badge, contact card, hidden claim card), not only
-- applied later by JavaScript in the browser.
-- Only fields the attorney chose to show on the public profile are returned. No email,
-- no claim token, no proof files, no IP.
create or replace function public.public_claimed_profiles()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'profilePath', e.profile_path,
    'fullName', coalesce(e.full_name, ''),
    'bio', coalesce(e.bio, ''),
    'services', coalesce(e.services, ''),
    'serviceList', coalesce(to_jsonb(e.service_list), '[]'::jsonb),
    'clientTypes', coalesce(to_jsonb(e.client_types), '[]'::jsonb),
    'practiceAreas', coalesce(to_jsonb(e.practice_areas), '[]'::jsonb),
    'consultModes', coalesce(to_jsonb(e.consult_modes), '[]'::jsonb),
    'consultFee', coalesce(e.consult_fee, ''),
    'consultPrice', coalesce(e.consult_price, ''),
    'billing', coalesce(to_jsonb(e.billing), '[]'::jsonb),
    'fixedFees', coalesce(e.fixed_fees, '[]'::jsonb),
    'availability', coalesce(e.availability, ''),
    'availabilityUpdatedAt', coalesce(to_char(e.availability_updated_at at time zone 'UTC', 'YYYY-MM-DD'), ''),
    'phone', coalesce(e.phone, ''),
    'contactLink', coalesce(e.contact_link, ''),
    'photoDataUrl', coalesce(e.photo_data_url, '')
  ) order by e.profile_path), '[]'::jsonb)
  from public.profile_owner_edits e
  where e.approved = true and coalesce(e.disputed, false) = false;
$$;

revoke all on function public.public_claimed_profiles() from public;
grant execute on function public.public_claimed_profiles() to anon, authenticated, service_role;
