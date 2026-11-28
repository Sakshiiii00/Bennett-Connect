begin;
create table if not exists public.campus_reminders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete cascade,
  opportunity_id text,
  kind text not null check(kind in ('Assignment','Viva','Project','Hackathon','Other')),
  title text not null check(char_length(btrim(title)) between 1 and 120),
  details text not null default '' check(char_length(details)<=2000),
  due_at timestamptz not null,
  check(room_id is null or (opportunity_id is null and kind in ('Assignment','Viva','Project')))
);
create index if not exists campus_reminders_room_due on public.campus_reminders(room_id,due_at);
create index if not exists campus_reminders_owner_due on public.campus_reminders(owner_id,due_at);
alter table public.campus_reminders enable row level security;
revoke all on public.campus_reminders from anon,authenticated;
grant select,insert on public.campus_reminders to authenticated;
drop policy if exists read_reminders on public.campus_reminders;
create policy read_reminders on public.campus_reminders for select to authenticated using (
  (select private.is_campus_member()) and
  ((room_id is null and owner_id=(select auth.uid())) or (room_id is not null and private.in_room(room_id)))
);
drop policy if exists add_reminders on public.campus_reminders;
create policy add_reminders on public.campus_reminders for insert to authenticated with check (
  (select private.is_campus_member()) and owner_id=(select auth.uid()) and due_at>now() and
  (room_id is null or ((select public.campus_role())='teacher' and private.in_room(room_id)
    and exists(select 1 from public.rooms r where r.id=room_id and r.kind<>'Direct')))
);
commit;
