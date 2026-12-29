-- Move Katerina Roslyn Balukas (NY 6304505) from Bronx to Manhattan at her request.
-- Preserve all claimed edits, including her website and phone.
do $$
declare
  old_path constant text := '/attorneys/ny/bronx/katerina-roslyn-balukas-6304505/';
  new_path constant text := '/attorneys/ny/manhattan/katerina-roslyn-balukas-6304505/';
  before_owner jsonb;
  after_owner jsonb;
begin
  select to_jsonb(e) into before_owner
  from public.profile_owner_edits e
  where e.profile_path = old_path
  for update;

  if before_owner is null then
    raise exception 'Expected owner edits at %', old_path;
  end if;

  update public.profile_owner_edits set profile_path = new_path, city = 'Manhattan' where profile_path = old_path;
  update public.profile_claim_codes set profile_path = new_path where profile_path = old_path;
  update public.profile_events set profile_path = new_path where profile_path = old_path;
  update public.claim_contacts set profile_path = new_path where profile_path = old_path;

  select to_jsonb(e) into after_owner
  from public.profile_owner_edits e
  where e.profile_path = new_path;

  if after_owner is null
     or (before_owner - 'profile_path' - 'city') is distinct from (after_owner - 'profile_path' - 'city')
     or after_owner->>'city' is distinct from 'Manhattan' then
    raise exception 'Owner edits were not preserved during the move';
  end if;
end $$;
