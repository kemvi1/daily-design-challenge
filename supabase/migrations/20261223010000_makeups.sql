-- Make-ups: redo a missed day's challenge any time no session is running.
-- A completed make-up (closed with a design attached) turns its day green.
--
-- A make-up is an attempt row with makeup_for = the missed date. Its
-- local_date is the day it was worked, so it no longer fits "one attempt per
-- user per date": that rule now applies to daily attempts only.

alter table public.attempts add column makeup_for date;

alter table public.attempts drop constraint attempts_user_id_local_date_key;
create unique index attempts_one_daily_per_date
  on public.attempts (user_id, local_date) where makeup_for is null;
create index attempts_user_makeup on public.attempts (user_id, makeup_for)
  where makeup_for is not null;

-- Same guard as before, plus makeup_for is fixed once set by the server.
create or replace function public.attempts_guard() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  -- Server-side functions (security definer, run as owner) are not limited.
  if current_user <> 'authenticated' then
    return new;
  end if;

  if new.user_id <> old.user_id or new.challenge_id <> old.challenge_id
     or new.local_date <> old.local_date or new.brief <> old.brief
     or new.is_redo <> old.is_redo or new.redo_of is distinct from old.redo_of
     or new.makeup_for is distinct from old.makeup_for
     or new.session_number is distinct from old.session_number
     or new.started_at is distinct from old.started_at
     or new.created_at <> old.created_at then
    raise exception 'These attempt fields cannot be changed';
  end if;

  -- Allowed status moves: in_progress <-> paused, and either -> closed.
  if new.status <> old.status and not (
       (old.status = 'in_progress' and new.status in ('paused', 'closed'))
    or (old.status = 'paused' and new.status in ('in_progress', 'closed'))
  ) then
    raise exception 'Status change % -> % is not allowed', old.status, new.status;
  end if;

  if new.status = 'closed' and old.status <> 'closed' then
    new.closed_at := now();
  elsif new.closed_at is distinct from old.closed_at then
    raise exception 'closed_at is set by the server';
  end if;

  return new;
end;
$$;

-- A day counts as completed when a daily attempt for it, or a make-up for
-- it, was closed with at least one link or file attached.
create function public.day_completed(p_user uuid, p_day date)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.attempts a
    where a.user_id = p_user and a.status = 'closed'
      and jsonb_array_length(a.artifacts) > 0
      and ((a.makeup_for is null and a.local_date = p_day) or a.makeup_for = p_day));
$$;
revoke all on function public.day_completed(uuid, date) from public, anon, authenticated;

-- get_today, unchanged except that make-up rows are ignored when looking for
-- today's attempt and for the last daily date.
create or replace function public.get_today(p_local_date date)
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

  perform pg_advisory_xact_lock(hashtext(v_user::text));

  select * into v_row from public.attempts
  where user_id = v_user and local_date = p_local_date and makeup_for is null;
  if found then
    return v_row;
  end if;

  insert into public.deferrals (user_id, challenge_id, missed_on)
  select user_id, challenge_id, local_date from public.attempts
  where user_id = v_user and local_date < p_local_date and status = 'assigned'
  on conflict do nothing;
  update public.attempts set status = 'missed'
  where user_id = v_user and local_date < p_local_date and status = 'assigned';
  update public.attempts set status = 'archived'
  where user_id = v_user and local_date < p_local_date
    and status in ('in_progress', 'paused');

  select max(local_date) into v_last from public.attempts
  where user_id = v_user and makeup_for is null;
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

-- Starts a make-up of a past, not-completed day and returns the running
-- attempt. p_today is the learner's local date (checked like get_today).
create function public.start_makeup(p_day date, p_today date)
returns public.attempts
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_row public.attempts;
  v_first date;
  v_pick uuid;
begin
  if v_user is null then
    raise exception 'Not signed in';
  end if;
  if p_today not between (now() at time zone 'utc')::date - 1
                     and (now() at time zone 'utc')::date + 1 then
    raise exception 'Local date % is too far from today', p_today;
  end if;

  perform pg_advisory_xact_lock(hashtext(v_user::text));

  select min(local_date) into v_first from public.attempts
  where user_id = v_user and makeup_for is null;
  if v_first is null or p_day < v_first or p_day >= p_today then
    raise exception 'Only a missed day since you started can be made up';
  end if;
  if public.day_completed(v_user, p_day) then
    raise exception 'That day is already completed';
  end if;

  -- Sessions left open on an earlier day and untouched for two hours are over.
  update public.attempts set status = 'archived'
  where user_id = v_user and status in ('in_progress', 'paused')
    and local_date < p_today and updated_at < now() - interval '2 hours';
  if exists (select 1 from public.attempts
             where user_id = v_user and status in ('in_progress', 'paused')) then
    raise exception 'Finish or close your running session first';
  end if;

  -- The day's own challenge if it had one; otherwise the challenge deferred
  -- from that day; otherwise the next one of that day's theme or the queue.
  select challenge_id into v_pick from public.attempts
  where user_id = v_user and local_date = p_day and makeup_for is null;
  if v_pick is null then
    select challenge_id into v_pick from public.deferrals
    where user_id = v_user and missed_on = p_day
    order by created_at limit 1;
  end if;
  if v_pick is null then
    v_pick := public._next_challenge(v_user, extract(isodow from p_day)::smallint);
  end if;
  if v_pick is null then
    select challenge_id into v_pick from public.deferrals
    where user_id = v_user order by missed_on, created_at limit 1;
  end if;
  if v_pick is null then
    raise exception 'No challenge is left to make up';
  end if;
  delete from public.deferrals where user_id = v_user and challenge_id = v_pick;

  insert into public.attempts (user_id, challenge_id, local_date, makeup_for,
                               status, started_at, session_number, brief)
  select v_user, c.id, p_today, p_day, 'in_progress', now(),
         coalesce((select max(session_number) from public.attempts
                   where user_id = v_user), 0) + 1,
         c.brief || jsonb_build_object(
           'theme', public.theme_name(c.theme),
           'day_theme', public.theme_name(extract(isodow from p_day)::smallint),
           'title', c.title)
  from public.challenges c where c.id = v_pick
  returning * into v_row;

  return v_row;
end;
$$;
revoke all on function public.start_makeup(date, date) from public, anon;
grant execute on function public.start_makeup(date, date) to authenticated;
