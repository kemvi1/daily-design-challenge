-- Foundation schema: private challenge pool, per-user attempts, critiques,
-- share links, and private file storage.
--
-- Privacy model (see docs/spec.md §11):
--   * challenges: no client access at all. Briefs reach a user only as a
--     snapshot copied into their own attempt row by server-side functions.
--   * attempts / critiques / shares / deferrals: each user sees only their own.
--   * A shared attempt is readable by anyone only through get_shared_attempt(),
--     which returns a limited set of fields for an unrevoked token.

-- ---------------------------------------------------------------------------
-- Challenge pool (private)
-- ---------------------------------------------------------------------------
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  -- ISO weekday theme: 1 = Monday (Everyday friction) ... 7 = Sunday (Evaluation)
  theme smallint not null check (theme between 1 and 7),
  -- order within the theme's list
  theme_order int not null,
  title text not null,
  brief jsonb not null,            -- the learner-facing brief (spec §5)
  reviewer_notes text,             -- never shown to the learner before closing
  created_at timestamptz not null default now(),
  unique (theme, theme_order)
);
alter table public.challenges enable row level security;
-- No policies: only the service role and security-definer functions can read it.

-- ---------------------------------------------------------------------------
-- Attempts: one per user per local date
-- ---------------------------------------------------------------------------
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_id uuid not null references public.challenges (id),
  local_date date not null,
  session_number int,              -- set when work starts (spec §3: counts worked days)
  status text not null default 'assigned'
    check (status in ('assigned', 'in_progress', 'paused', 'closed', 'archived', 'missed')),
  is_redo boolean not null default false,
  redo_of uuid references public.attempts (id),
  brief jsonb not null,            -- snapshot of the brief at assignment
  worksheet jsonb not null default '{}'::jsonb,
  artifacts jsonb not null default '[]'::jsonb,  -- links and storage paths
  started_at timestamptz,
  closed_at timestamptz,
  active_seconds int not null default 0 check (active_seconds between 0 and 7200),
  pauses jsonb not null default '[]'::jsonb,     -- [{start, end, reason}]
  self_score int check (self_score between 0 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, local_date)
);
create index attempts_user_date on public.attempts (user_id, local_date desc);
alter table public.attempts enable row level security;

create policy "attempts: owner can read"
  on public.attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "attempts: owner can update open attempts"
  on public.attempts for update to authenticated
  using (user_id = (select auth.uid()) and status in ('assigned', 'in_progress', 'paused'))
  with check (user_id = (select auth.uid()));
-- No insert/delete policies: attempts are created by server-side functions.

-- Guard what a signed-in client may change on its own attempts.
create function public.attempts_guard() returns trigger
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

create trigger attempts_guard
  before update on public.attempts
  for each row execute function public.attempts_guard();

-- ---------------------------------------------------------------------------
-- Missed-day deferrals: a missed day's challenge goes to the end of the queue
-- ---------------------------------------------------------------------------
create table public.deferrals (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_id uuid not null references public.challenges (id),
  missed_on date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);
alter table public.deferrals enable row level security;
create policy "deferrals: owner can read"
  on public.deferrals for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Critiques: pasted coach replies, insert-only so the original stays visible
-- ---------------------------------------------------------------------------
create table public.critiques (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  raw_text text not null,
  scorecard jsonb,                 -- parsed scores, when the reply could be parsed
  total int check (total between 0 and 50),
  created_at timestamptz not null default now()
);
create index critiques_attempt on public.critiques (attempt_id, created_at);
alter table public.critiques enable row level security;
create policy "critiques: owner can read"
  on public.critiques for select to authenticated
  using (user_id = (select auth.uid()));
create policy "critiques: owner can add to own closed attempts"
  on public.critiques for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.attempts a
      where a.id = attempt_id and a.user_id = (select auth.uid())
        and a.status in ('closed', 'archived')
    )
  );

-- ---------------------------------------------------------------------------
-- Share links: opt-in, revocable
-- ---------------------------------------------------------------------------
create table public.shares (
  -- 64 hex characters from two random UUIDs: unguessable, URL-safe
  token text primary key default
    replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
alter table public.shares enable row level security;
create policy "shares: owner can read"
  on public.shares for select to authenticated
  using (user_id = (select auth.uid()));
create policy "shares: owner can create for own attempts"
  on public.shares for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.attempts a
                where a.id = attempt_id and a.user_id = (select auth.uid()))
  );
create policy "shares: owner can revoke"
  on public.shares for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Public read of one shared attempt. Returns nothing for unknown or revoked tokens.
create function public.get_shared_attempt(p_token text)
returns table (
  local_date date,
  brief jsonb,
  worksheet jsonb,
  artifacts jsonb,
  status text,
  critiques jsonb
)
language sql stable security definer set search_path = '' as $$
  select a.local_date, a.brief, a.worksheet, a.artifacts, a.status,
         coalesce((select jsonb_agg(jsonb_build_object(
                     'raw_text', c.raw_text, 'scorecard', c.scorecard,
                     'total', c.total, 'created_at', c.created_at)
                   order by c.created_at)
                   from public.critiques c where c.attempt_id = a.id), '[]'::jsonb)
  from public.shares s
  join public.attempts a on a.id = s.attempt_id
  where s.token = p_token and s.revoked_at is null;
$$;
revoke all on function public.get_shared_attempt(text) from public;
grant execute on function public.get_shared_attempt(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Private file storage for work uploads: <user_id>/<attempt_id>/<file>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('work', 'work', false, 26214400)  -- 25 MB per file
on conflict (id) do nothing;

create policy "work: owner can read"
  on storage.objects for select to authenticated
  using (bucket_id = 'work' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "work: owner can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'work' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "work: owner can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'work' and (storage.foldername(name))[1] = (select auth.uid())::text);
