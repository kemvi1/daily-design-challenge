-- Only finished work can be published. An existing link may only be revoked.
alter policy "shares: owner can create for own attempts" on public.shares
  with check (
    user_id = (select auth.uid()) and revoked_at is null
    and exists (select 1 from public.attempts a
                where a.id = attempt_id and a.user_id = (select auth.uid())
                  and a.status in ('closed', 'archived'))
  );

alter policy "shares: owner can revoke" on public.shares
  using (user_id = (select auth.uid()) and revoked_at is null)
  with check (user_id = (select auth.uid()) and revoked_at is not null);

revoke update, insert on public.shares from authenticated;
grant insert (attempt_id), update (revoked_at) on public.shares to authenticated;
