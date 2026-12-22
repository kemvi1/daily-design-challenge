-- Daily assignment: which challenge a learner gets on a given local date.
--
-- Rules (docs/spec.md §3):
--   * Each date uses its ISO weekday theme (1 = Monday ... 7 = Sunday).
--   * A missed date's challenge is deferred to the end of the queue.
--   * Today's pick, in order:
--       1. the next unused challenge of today's theme (by theme_order);
--       2. otherwise the oldest deferred challenge;
--       3. otherwise the next unused challenge of any theme;
--       4. otherwise nothing: the cycle is complete.
--   * Past dates: an attempt never started becomes 'missed' (its challenge is
--     deferred); one started but never closed becomes 'archived'.
--   * A session number is given when work starts, counting worked days only.

create function public.theme_name(p_theme smallint) returns text
language sql immutable set search_path = '' as $$
  select (array['Everyday friction', 'Existing products', 'Accessibility',
                'Behavioral psychology', 'Business and operations',
                'Creative constraints', 'Evaluation'])[p_theme];
$$;

-- Next unused challenge for a user, optionally limited to one theme.
create function public._next_challenge(p_user uuid, p_theme smallint)
returns uuid
language sql stable security definer set search_path = '' as $$
  select c.id from public.challenges c
  where (p_theme is null or c.theme = p_theme)
    and not exists (select 1 from public.attempts a
                    where a.user_id = p_user and a.challenge_id = c.id)
    and not exists (select 1 from public.deferrals d
                    where d.user_id = p_user and d.challenge_id = c.id)
  order by c.theme_order, c.theme
  limit 1;
$$;
revoke all on function public._next_challenge(uuid, smallint) from public, anon, authenticated;

-- Returns today's attempt for the signed-in user, creating it if needed.
-- p_local_date is the learner's own calendar date; it must be within a day of
-- the server's date (time zones) so it cannot be used to jump ahead.
create function public.get_today(p_local_date date)
returns public.attempts
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_row public.attempts;
  v_last date;
  v_day date;
  v_pick uuid;
  v_theme smallint;
begin
  if v_user is null then
    raise exception 'Not signed in';
  end if;
  if p_local_date not between (now() at time zone 'utc')::date - 1
                          and (now() at time zone 'utc')::date + 1 then
    raise exception 'Local date % is too far from today', p_local_date;
  end if;

  -- Serialize per user so two tabs can't create two attempts.
  perform pg_advisory_xact_lock(hashtext(v_user::text));

  select * into v_row from public.attempts
  where user_id = v_user and local_date = p_local_date;
  if found then
    return v_row;
  end if;

  -- Close out earlier dates.
  insert into public.deferrals (user_id, challenge_id, missed_on)
  select user_id, challenge_id, local_date from public.attempts
  where user_id = v_user and local_date < p_local_date and status = 'assigned'
  on conflict do nothing;
  update public.attempts set status = 'missed'
  where user_id = v_user and local_date < p_local_date and status = 'assigned';
  update public.attempts set status = 'archived'
  where user_id = v_user and local_date < p_local_date
    and status in ('in_progress', 'paused');

  -- Dates with no attempt at all since the last one: defer each date's
  -- would-be challenge. Bounded so a long break can't loop forever.
  select max(local_date) into v_last from public.attempts where user_id = v_user;
  if v_last is not null then
    v_day := greatest(v_last + 1, p_local_date - 120);
    while v_day < p_local_date loop
      v_pick := public._next_challenge(v_user, extract(isodow from v_day)::smallint);
      if v_pick is not null then
        insert into public.deferrals (user_id, challenge_id, missed_on)
        values (v_user, v_pick, v_day);
      end if;
      v_day := v_day + 1;
    end loop;
  end if;

  -- Pick today's challenge.
  v_theme := extract(isodow from p_local_date)::smallint;
  v_pick := public._next_challenge(v_user, v_theme);
  if v_pick is null then
    select d.challenge_id into v_pick from public.deferrals d
    where d.user_id = v_user
    order by d.missed_on, d.created_at
    limit 1;
    if v_pick is not null then
      delete from public.deferrals where user_id = v_user and challenge_id = v_pick;
    end if;
  end if;
  if v_pick is null then
    v_pick := public._next_challenge(v_user, null);
  end if;
  if v_pick is null then
    return null;  -- cycle complete
  end if;

  insert into public.attempts (user_id, challenge_id, local_date, brief)
  select v_user, c.id, p_local_date,
         c.brief || jsonb_build_object(
           'theme', public.theme_name(c.theme),
           'day_theme', public.theme_name(v_theme),
           'title', c.title)
  from public.challenges c where c.id = v_pick
  returning * into v_row;

  return v_row;
end;
$$;
revoke all on function public.get_today(date) from public, anon;
grant execute on function public.get_today(date) to authenticated;

-- Starts the timer on today's assigned attempt and gives it a session number.
create function public.start_attempt(p_attempt uuid)
returns public.attempts
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_row public.attempts;
begin
  perform pg_advisory_xact_lock(hashtext(v_user::text));

  select * into v_row from public.attempts
  where id = p_attempt and user_id = v_user for update;
  if not found then
    raise exception 'Attempt not found';
  end if;
  if v_row.status <> 'assigned' then
    return v_row;  -- already started (or closed): starting again is a no-op
  end if;
  if v_row.local_date < (now() at time zone 'utc')::date - 1 then
    raise exception 'This attempt''s day has passed';
  end if;

  update public.attempts
  set status = 'in_progress',
      started_at = now(),
      session_number = coalesce((select max(session_number) from public.attempts
                                 where user_id = v_user), 0) + 1
  where id = p_attempt
  returning * into v_row;
  return v_row;
end;
$$;
revoke all on function public.start_attempt(uuid) from public, anon;
grant execute on function public.start_attempt(uuid) to authenticated;

-- Reviewer notes become readable only after the attempt is closed or
-- archived, for the coach packet (spec §8, §12).
create function public.get_reviewer_notes(p_attempt uuid)
returns text
language sql stable security definer set search_path = '' as $$
  select c.reviewer_notes
  from public.attempts a join public.challenges c on c.id = a.challenge_id
  where a.id = p_attempt and a.user_id = auth.uid()
    and a.status in ('closed', 'archived');
$$;
revoke all on function public.get_reviewer_notes(uuid) from public, anon;
grant execute on function public.get_reviewer_notes(uuid) to authenticated;
