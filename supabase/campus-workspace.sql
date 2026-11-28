begin;

create table if not exists private.faculty_accounts (
  email text primary key check (email = lower(email) and email ~ '^[a-z0-9._%+-]+@bennett\.edu\.in$')
);
revoke all on private.faculty_accounts from public, anon, authenticated;

create or replace function private.campus_role(target uuid) returns text
language sql stable security definer set search_path='' as $$
  select case when f.email is null then 'student' else 'teacher' end
  from auth.users u left join private.faculty_accounts f on f.email=lower(u.email)
  where u.id=target and u.email_confirmed_at is not null
    and lower(u.email) ~ '^[a-z0-9._%+-]+@bennett\.edu\.in$';
$$;
revoke all on function private.campus_role(uuid) from public, anon;
grant execute on function private.campus_role(uuid) to authenticated;

create or replace function public.campus_role() returns text
language sql stable security invoker set search_path='' as $$
  select private.campus_role((select auth.uid()));
$$;
revoke all on function public.campus_role() from public, anon;
grant execute on function public.campus_role() to authenticated;

alter table public.posts drop constraint if exists posts_category_check;
alter table public.posts add constraint posts_category_check
  check(category in ('Campus life','Projects','Team up','Alumni corner','Announcement'));
drop policy if exists posts_insert on public.posts;
create policy posts_insert on public.posts for insert to authenticated with check(
  (select private.is_campus_member()) and author_id=(select auth.uid())
  and (category<>'Announcement' or (select public.campus_role())='teacher'));

alter table public.rooms drop constraint if exists rooms_kind_check;
alter table public.rooms add constraint rooms_kind_check
  check(kind in ('Classes','Labs','Communities','Direct','Group'));
drop policy if exists rooms_read on public.rooms;
create policy rooms_read on public.rooms for select to authenticated using(
  (select private.is_campus_member()) and (kind not in ('Direct','Group') or private.in_room(id)));
drop policy if exists members_join on public.room_members;
create policy members_join on public.room_members for insert to authenticated with check(
  (select private.is_campus_member()) and user_id=(select auth.uid())
  and exists(select 1 from public.rooms r where r.id=room_id
    and r.kind not in ('Direct','Group') and r.joinable));

create or replace function private.create_group(group_name text, invited uuid[], request_id uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  creator uuid := (select auth.uid());
  room uuid;
  members uuid[];
begin
  if not private.is_campus_member() then raise exception 'Verified campus membership required' using errcode='42501'; end if;
  if request_id is null or char_length(coalesce(btrim(group_name),'')) not between 1 and 70 then
    raise exception 'Enter a group name up to 70 characters' using errcode='22023';
  end if;
  select array_agg(distinct u) into members from unnest(invited) as u where u<>creator;
  if coalesce(cardinality(members),0) not between 1 and 30 then
    raise exception 'Select between 1 and 30 members' using errcode='22023';
  end if;
  if exists(select 1 from unnest(members) as u where private.campus_role(u) is null
    or not exists(select 1 from public.profiles p where p.id=u)) then
    raise exception 'Choose verified campus members' using errcode='22023';
  end if;
  insert into public.rooms(name,kind,description,joinable,direct_key)
    values(btrim(group_name),'Group','Private campus group.',false,'group:'||creator::text||':'||request_id::text)
    on conflict(direct_key) do nothing returning id into room;
  if room is null then
    return (select id from public.rooms where direct_key='group:'||creator::text||':'||request_id::text);
  end if;
  insert into public.room_members(room_id,user_id)
    select room,u from unnest(array_append(members,creator)) as u;
  return room;
end;
$$;
revoke all on function private.create_group(text,uuid[],uuid) from public,anon;
grant execute on function private.create_group(text,uuid[],uuid) to authenticated;

create or replace function public.create_group(group_name text, invited uuid[], request_id uuid)
returns uuid language sql security invoker set search_path='' as $$
  select private.create_group(group_name,invited,request_id);
$$;
revoke all on function public.create_group(text,uuid[],uuid) from public,anon;
grant execute on function public.create_group(text,uuid[],uuid) to authenticated;

create table if not exists public.room_reads (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  seen_at timestamptz not null,
  primary key(room_id,user_id)
);
alter table public.room_reads enable row level security;
revoke all on public.room_reads from public,anon,authenticated;
grant select,insert,update on public.room_reads to authenticated;
drop policy if exists own_room_reads on public.room_reads;
create policy own_room_reads on public.room_reads for all to authenticated
using(user_id=(select auth.uid()) and (select private.is_campus_member()) and private.in_room(room_id))
with check(user_id=(select auth.uid()) and (select private.is_campus_member()) and private.in_room(room_id));

create or replace function public.mark_room_read(target_room uuid, last_message uuid)
returns void language sql security invoker set search_path='' as $$
  insert into public.room_reads(room_id,user_id,seen_at)
  select m.room_id,(select auth.uid()),m.created_at from public.messages m
  where m.id=last_message and m.room_id=target_room
  on conflict(room_id,user_id) do update set seen_at=greatest(public.room_reads.seen_at,excluded.seen_at);
$$;
revoke all on function public.mark_room_read(uuid,uuid) from public,anon;
grant execute on function public.mark_room_read(uuid,uuid) to authenticated;

create or replace function public.campus_inbox()
returns table(id uuid,name text,kind text,description text,peer_id uuid,latest_id uuid,preview text,latest_at timestamptz,unread bigint)
language sql stable security invoker set search_path='' as $$
  select r.id,r.name,r.kind,r.description,
    case when r.kind='Direct' then (select peer.user_id from public.room_members peer
      where peer.room_id=r.id and peer.user_id<>(select auth.uid()) limit 1) end,
    latest.id,left(latest.body,160),latest.created_at,
    (select count(*) from public.messages pending where pending.room_id=r.id
      and pending.sender_id<>(select auth.uid())
      and pending.created_at>coalesce(seen.seen_at,'-infinity'::timestamptz))
  from public.room_members own join public.rooms r on r.id=own.room_id
  left join public.room_reads seen on seen.room_id=r.id and seen.user_id=own.user_id
  left join lateral (select m.id,m.body,m.created_at from public.messages m
    where m.room_id=r.id order by m.created_at desc,m.id desc limit 1) latest on true
  where own.user_id=(select auth.uid())
  order by coalesce(latest.created_at,r.created_at) desc,r.id
  limit 200;
$$;
revoke all on function public.campus_inbox() from public,anon;
grant execute on function public.campus_inbox() to authenticated;

create table if not exists public.campus_calls (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  caller_id uuid not null references public.profiles(id) on delete cascade,
  callee_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check(mode in ('voice','video')),
  state text not null default 'ringing' check(state in ('ringing','accepted','declined','ended')),
  offer text,
  answer text,
  created_at timestamptz not null default now(),
  check (caller_id<>callee_id)
);
create index if not exists campus_calls_caller on public.campus_calls(caller_id,created_at desc);
create index if not exists campus_calls_callee on public.campus_calls(callee_id,created_at desc);
alter table public.campus_calls enable row level security;
revoke all on public.campus_calls from public,anon,authenticated;
grant select on public.campus_calls to authenticated;
drop policy if exists campus_call_participants on public.campus_calls;
create policy campus_call_participants on public.campus_calls for select to authenticated
  using((select private.is_campus_member()) and ((select auth.uid()) in (caller_id,callee_id)) and private.in_room(room_id));

create or replace function private.start_campus_call(conversation uuid, call_mode text, sdp text)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  caller uuid := (select auth.uid());
  callee uuid;
  call_id uuid;
begin
  if not private.is_campus_member() or not private.in_room(conversation) then
    raise exception 'An eligible direct chat is required' using errcode='42501';
  end if;
  select m.user_id into callee from public.room_members m join public.rooms r on r.id=m.room_id
    where r.id=conversation and r.kind='Direct' and m.user_id<>caller;
  if callee is null or private.campus_role(callee) is null or coalesce(call_mode,'') not in ('voice','video')
      or coalesce(octet_length(sdp),0) not between 1 and 24000 then
    raise exception 'Choose a direct conversation and a supported call type' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(least(caller,callee)::text,942));
  perform pg_advisory_xact_lock(hashtextextended(greatest(caller,callee)::text,942));
  if exists(select 1 from public.campus_calls c where
    (c.caller_id in (caller,callee) or c.callee_id in (caller,callee))
    and ((c.state='ringing' and c.created_at>now()-interval '50 seconds')
      or (c.state='accepted' and c.created_at>now()-interval '2 hours'))) then
    raise exception 'Someone is already in a call' using errcode='23505';
  end if;
  insert into public.campus_calls(room_id,caller_id,callee_id,mode,offer)
    values(conversation,caller,callee,call_mode,sdp) returning id into call_id;
  return call_id;
end;
$$;
revoke all on function private.start_campus_call(uuid,text,text) from public,anon;
grant execute on function private.start_campus_call(uuid,text,text) to authenticated;

create or replace function public.start_campus_call(conversation uuid,call_mode text,sdp text)
returns uuid language sql security invoker set search_path='' as $$
  select private.start_campus_call(conversation,call_mode,sdp);
$$;
revoke all on function public.start_campus_call(uuid,text,text) from public,anon;
grant execute on function public.start_campus_call(uuid,text,text) to authenticated;

create or replace function private.update_campus_call(call_id uuid,new_state text,sdp text)
returns boolean language plpgsql security definer set search_path='' as $$
declare actor uuid := (select auth.uid());
begin
  if not private.is_campus_member() then return false; end if;
  update public.campus_calls c
  set state=new_state, answer=case when new_state='accepted' then sdp else null end,
      offer=case when new_state='accepted' then c.offer else null end
  where c.id=call_id and private.in_room(c.room_id) and actor in (c.caller_id,c.callee_id)
    and (
      (new_state='accepted' and actor=c.callee_id and c.state='ringing'
        and c.created_at>now()-interval '50 seconds' and octet_length(sdp) between 1 and 24000)
      or (new_state='declined' and actor=c.callee_id and c.state='ringing')
      or (new_state='ended' and c.state in ('ringing','accepted'))
    );
  return found;
end;
$$;
revoke all on function private.update_campus_call(uuid,text,text) from public,anon;
grant execute on function private.update_campus_call(uuid,text,text) to authenticated;

create or replace function public.update_campus_call(call_id uuid,new_state text,sdp text default null)
returns boolean language sql security invoker set search_path='' as $$
  select private.update_campus_call(call_id,new_state,sdp);
$$;
revoke all on function public.update_campus_call(uuid,text,text) from public,anon;
grant execute on function public.update_campus_call(uuid,text,text) to authenticated;

alter table public.rooms add column if not exists schedule text not null default ''
  check(char_length(schedule)<=350);

create or replace function private.add_room_members(target_room uuid, invited uuid[])
returns integer language plpgsql security definer set search_path='' as $$
declare
  kind text;
  member_count integer;
  requested uuid[];
begin
  if not private.is_campus_member() or not private.in_room(target_room) then
    raise exception 'Only members can add people to this chat' using errcode='42501';
  end if;
  select r.kind into kind from public.rooms r where r.id=target_room;
  if kind='Direct' then raise exception 'Create a group to include another person' using errcode='22023'; end if;
  if kind in ('Classes','Labs') and private.campus_role((select auth.uid()))<>'teacher' then
    raise exception 'A teacher must add people to class and lab chats' using errcode='42501';
  end if;
  select array_agg(distinct u) into requested from unnest(invited) as u;
  if coalesce(cardinality(requested),0) not between 1 and 30
    or exists(select 1 from unnest(requested) as u where private.campus_role(u) is null
      or not exists(select 1 from public.profiles p where p.id=u)) then
    raise exception 'Choose between 1 and 30 verified members' using errcode='22023';
  end if;
  insert into public.room_members(room_id,user_id)
    select target_room,u from unnest(requested) as u on conflict(room_id,user_id) do nothing;
  get diagnostics member_count=row_count;
  return member_count;
end;
$$;
revoke all on function private.add_room_members(uuid,uuid[]) from public,anon;
grant execute on function private.add_room_members(uuid,uuid[]) to authenticated;
create or replace function public.add_room_members(target_room uuid,invited uuid[])
returns integer language sql security invoker set search_path='' as $$
  select private.add_room_members(target_room,invited);
$$;
revoke all on function public.add_room_members(uuid,uuid[]) from public,anon;
grant execute on function public.add_room_members(uuid,uuid[]) to authenticated;

create or replace function private.set_room_schedule(target_room uuid, weekly_schedule text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not private.is_campus_member() or not private.in_room(target_room) then return false; end if;
  if weekly_schedule is null or char_length(weekly_schedule)>350 then
    raise exception 'Enter up to 350 characters for the schedule' using errcode='22023';
  end if;
  update public.rooms r set schedule=btrim(weekly_schedule)
  where r.id=target_room and (r.kind in ('Group','Communities')
    or (r.kind in ('Classes','Labs') and private.campus_role((select auth.uid()))='teacher'));
  return found;
end;
$$;
revoke all on function private.set_room_schedule(uuid,text) from public,anon;
grant execute on function private.set_room_schedule(uuid,text) to authenticated;
create or replace function public.set_room_schedule(target_room uuid,weekly_schedule text)
returns boolean language sql security invoker set search_path='' as $$
  select private.set_room_schedule(target_room,weekly_schedule);
$$;
revoke all on function public.set_room_schedule(uuid,text) from public,anon;
grant execute on function public.set_room_schedule(uuid,text) to authenticated;

alter table public.messages add column if not exists attachment jsonb;
alter table public.messages drop constraint if exists messages_body_check;
alter table public.messages drop constraint if exists messages_body_or_attachment_check;
alter table public.messages add constraint messages_body_or_attachment_check check(
  char_length(trim(body))<=3000 and (char_length(trim(body))>0 or attachment is not null)
  and (attachment is null or (
    jsonb_typeof(attachment)='object'
    and attachment ?& array['name','key','bytes']
    and jsonb_typeof(attachment->'name')='string'
    and jsonb_typeof(attachment->'key')='string'
    and jsonb_typeof(attachment->'bytes')='number'
    and char_length(attachment->>'name') between 1 and 160
    and (attachment->>'bytes')::numeric between 1 and 3145728
    and attachment->>'key' ~ ('^'||room_id::text||'/'||sender_id::text||'/[0-9a-f-]{36})$')
  ))
);

insert into storage.buckets(id,name,public,file_size_limit)
  values('campus-attachments','campus-attachments',false,3145728)
  on conflict(id) do update set public=false,file_size_limit=3145728;

create or replace function private.attachment_room(object_name text)
returns uuid language sql immutable security invoker set search_path='' as $$
  select case when split_part(object_name,'/',1) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    then split_part(object_name,'/',1)::uuid end;
$$;
revoke all on function private.attachment_room(text) from public,anon;
grant execute on function private.attachment_room(text) to authenticated;

drop policy if exists campus_files_read on storage.objects;
create policy campus_files_read on storage.objects for select to authenticated using(
  bucket_id='campus-attachments' and (select private.is_campus_member())
  and private.in_room(private.attachment_room(name)));
drop policy if exists campus_files_upload on storage.objects;
create policy campus_files_upload on storage.objects for insert to authenticated with check(
  bucket_id='campus-attachments' and (select private.is_campus_member())
  and private.in_room(private.attachment_room(name))
  and split_part(name,'/',2)=(select auth.uid())::text
  and split_part(name,'/',3) ~ '^[0-9a-f-]{36});$');
drop policy if exists campus_files_discard on storage.objects;
create policy campus_files_discard on storage.objects for delete to authenticated using(
  bucket_id='campus-attachments' and (select private.is_campus_member())
  and private.in_room(private.attachment_room(name))
  and split_part(name,'/',2)=(select auth.uid())::text
  and not exists(select 1 from public.messages m where m.attachment->>'key'=name));

commit;
