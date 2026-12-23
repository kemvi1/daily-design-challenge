-- A free note belongs to the local day of created_at. Allow backdating
-- only personal free notes. The existing owner policy still applies.
grant insert (created_at) on public.notes to authenticated;
create policy "notes: backdate personal free notes only"
  on public.notes as restrictive for insert to authenticated
  with check (
    created_at = now() or (
      attempt_id is null and source = 'me'
      and isfinite(created_at) and created_at <= now()
    )
  );
