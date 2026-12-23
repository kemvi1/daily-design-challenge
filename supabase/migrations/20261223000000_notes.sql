-- Notebook: short memos the learner writes, plus Rex's key points saved from
-- critiques. Notes tied to an attempt also serve as that session's
-- note-to-self in the Gallery. Private to their owner.
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  attempt_id uuid references public.attempts (id) on delete cascade,
  source text not null default 'me' check (source in ('me', 'rex')),
  body text not null check (length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_user_created on public.notes (user_id, created_at desc);
create index notes_attempt on public.notes (attempt_id);
alter table public.notes enable row level security;

create policy "notes: owner can read"
  on public.notes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "notes: owner can add"
  on public.notes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (attempt_id is null or exists (
      select 1 from public.attempts a
      where a.id = attempt_id and a.user_id = (select auth.uid())))
  );

create policy "notes: owner can edit"
  on public.notes for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "notes: owner can delete"
  on public.notes for delete to authenticated
  using (user_id = (select auth.uid()));

-- Clients may change only the text; owner, attempt and source are fixed.
revoke insert, update on public.notes from authenticated;
grant insert (attempt_id, source, body) on public.notes to authenticated;
grant update (body) on public.notes to authenticated;

create function public.notes_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger notes_touch before update on public.notes
  for each row execute function public.notes_touch();
