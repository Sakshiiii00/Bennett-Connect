
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create function private.is_campus_member() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users where id=(select auth.uid()) and email_confirmed_at is not null and lower(email) ~ '^[a-z0-9._%+-]+@bennett\.edu\.in$');
$$;
revoke all on function private.is_campus_member() from public;
grant execute on function private.is_campus_member() to authenticated;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null check(char_length(full_name) between 1 and 80),
 branch text not null default 'CSE' check(branch in ('CSE','ECE','ME','BBA','LAW','BA')),
 year integer not null default 1 check(year between 0 and 5),
 skills text[] not null default '{}' check(cardinality(skills)<=15),
 bio text not null default '' check(char_length(bio)<=300),
 created_at timestamptz not null default now()
);
create table public.posts (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 3000),
 category text not null default 'Campus life' check(category in ('Campus life','Projects','Team up','Alumni corner')),
 created_at timestamptz not null default now()
);
create table public.comments (
 id uuid primary key default gen_random_uuid(), post_id uuid not null references public.posts(id) on delete cascade,
 author_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 1000), created_at timestamptz not null default now()
);
create table public.reactions (
 id uuid primary key default gen_random_uuid(), post_id uuid not null references public.posts(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, unique(post_id,user_id)
);
create table public.connections (
 id uuid primary key default gen_random_uuid(), requester_id uuid not null references public.profiles(id) on delete cascade,
 recipient_id uuid not null references public.profiles(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(), unique(requester_id,recipient_id), check(requester_id<>recipient_id)
);
create table public.rooms (
 id uuid primary key default gen_random_uuid(), name text not null check(char_length(name) between 1 and 100),
 kind text not null check(kind in ('Classes','Labs','Communities','Direct')), description text not null default '',
 joinable boolean not null default true, direct_key text unique, created_at timestamptz not null default now()
);
create table public.room_members (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(), unique(room_id,user_id)
);
create table public.messages (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
 sender_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 3000), created_at timestamptz not null default now()
);
create table public.opportunities (
 id uuid primary key default gen_random_uuid(), title text not null, org text not null, type text not null check(type in ('Hackathon','Internship','Competition','Workshop','Career')),
 description text not null, years integer[] not null, branches text[] not null default '{}', skills text[] not null default '{}',
 deadline date not null, mode text not null, reward text not null default '', url text not null check(url ~ '^https://'),
 sample boolean not null default false, mark text not null default '↗', color text not null default 'sage', created_at timestamptz not null default now()
);
create table public.saved_opportunities (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 opportunity_id uuid not null references public.opportunities(id) on delete cascade, unique(user_id,opportunity_id)
);
create index posts_author on public.posts(author_id);
create index posts_created on public.posts(created_at desc);
create index comments_post on public.comments(post_id);
create index comments_author on public.comments(author_id);
create index reactions_user on public.reactions(user_id);
create index connections_recipient on public.connections(recipient_id);
create index members_user on public.room_members(user_id);
create index messages_room_time on public.messages(room_id,created_at);
create index messages_sender on public.messages(sender_id);
create index saved_opportunity on public.saved_opportunities(opportunity_id);
create function private.in_room(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select (select auth.uid()) is not null and exists(select 1 from public.room_members where room_id=target and user_id=(select auth.uid()));
$$;
revoke all on function private.in_room(uuid) from public;
grant execute on function private.in_room(uuid) to authenticated;
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.connections enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.messages enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
create policy profiles_read on public.profiles for select to authenticated using((select private.is_campus_member()));
create policy profiles_insert on public.profiles for insert to authenticated with check((select private.is_campus_member()) and id=(select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated using((select private.is_campus_member()) and id=(select auth.uid())) with check((select private.is_campus_member()) and id=(select auth.uid()));
create policy posts_read on public.posts for select to authenticated using((select private.is_campus_member()));
create policy posts_insert on public.posts for insert to authenticated with check((select private.is_campus_member()) and author_id=(select auth.uid()));
create policy posts_delete on public.posts for delete to authenticated using((select private.is_campus_member()) and author_id=(select auth.uid()));
create policy comments_read on public.comments for select to authenticated using((select private.is_campus_member()));
create policy comments_insert on public.comments for insert to authenticated with check((select private.is_campus_member()) and author_id=(select auth.uid()));
create policy reactions_read on public.reactions for select to authenticated using((select private.is_campus_member()));
create policy reactions_insert on public.reactions for insert to authenticated with check((select private.is_campus_member()) and user_id=(select auth.uid()));
create policy reactions_delete on public.reactions for delete to authenticated using((select private.is_campus_member()) and user_id=(select auth.uid()));
create policy connections_read on public.connections for select to authenticated using((select private.is_campus_member()) and (requester_id=(select auth.uid()) or recipient_id=(select auth.uid())));
create policy connections_insert on public.connections for insert to authenticated with check((select private.is_campus_member()) and requester_id=(select auth.uid()) and status='pending');
create policy connections_respond on public.connections for update to authenticated using((select private.is_campus_member()) and recipient_id=(select auth.uid())) with check((select private.is_campus_member()) and recipient_id=(select auth.uid()) and status in ('accepted','declined'));
create policy rooms_read on public.rooms for select to authenticated using((select private.is_campus_member()) and (kind<>'Direct' or private.in_room(id)));
create policy members_read on public.room_members for select to authenticated using((select private.is_campus_member()) and (user_id=(select auth.uid()) or private.in_room(room_id)));
create policy members_join on public.room_members for insert to authenticated with check((select private.is_campus_member()) and user_id=(select auth.uid()) and exists(select 1 from public.rooms r where r.id=room_id and r.kind<>'Direct' and r.joinable));
create policy members_leave on public.room_members for delete to authenticated using((select private.is_campus_member()) and user_id=(select auth.uid()) and exists(select 1 from public.rooms r where r.id=room_id and r.kind<>'Direct'));
create policy messages_read on public.messages for select to authenticated using((select private.is_campus_member()) and private.in_room(room_id));
create policy messages_insert on public.messages for insert to authenticated with check((select private.is_campus_member()) and sender_id=(select auth.uid()) and private.in_room(room_id));
create policy opportunities_read on public.opportunities for select to authenticated using((select private.is_campus_member()));
create policy saved_read on public.saved_opportunities for select to authenticated using((select private.is_campus_member()) and user_id=(select auth.uid()));
create policy saved_insert on public.saved_opportunities for insert to authenticated with check((select private.is_campus_member()) and user_id=(select auth.uid()));
create policy saved_delete on public.saved_opportunities for delete to authenticated using((select private.is_campus_member()) and user_id=(select auth.uid()));
revoke all on all tables in schema public from anon;
grant select,insert,update on public.profiles to authenticated;
grant select,insert,delete on public.posts to authenticated;
grant select,insert on public.comments to authenticated;
grant select,insert,delete on public.reactions to authenticated;
grant select,insert on public.connections to authenticated;
grant update(status) on public.connections to authenticated;
grant select on public.rooms,public.opportunities to authenticated;
grant select,insert,delete on public.room_members,public.saved_opportunities to authenticated;
grant select,insert on public.messages to authenticated;
create function private.start_direct(recipient uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare sender uuid := (select auth.uid()); key_pair text; conversation uuid;
begin
 if sender is null or not private.is_campus_member() then raise exception 'Verified campus membership required'; end if;
 if recipient=sender or not exists(select 1 from public.profiles p join auth.users u on p.id=u.id where p.id=recipient and u.email_confirmed_at is not null and lower(u.email) ~ '^[a-z0-9._%+-]+@bennett\.edu\.in$') then raise exception 'Choose a verified campus member'; end if;
 key_pair := least(sender::text,recipient::text)||':'||greatest(sender::text,recipient::text);
 insert into public.rooms(name,kind,description,joinable,direct_key) values('Direct conversation','Direct','A private conversation between two campus members.',false,key_pair)
 on conflict(direct_key) do update set direct_key=excluded.direct_key returning id into conversation;
 insert into public.room_members(room_id,user_id) values(conversation,sender),(conversation,recipient) on conflict(room_id,user_id) do nothing;
 return conversation;
end;
$$;
revoke all on function private.start_direct(uuid) from public;
grant execute on function private.start_direct(uuid) to authenticated;
create function public.start_direct(recipient uuid) returns uuid language sql security invoker set search_path='' as $$ select private.start_direct(recipient); $$;
revoke all on function public.start_direct(uuid) from public,anon;
grant execute on function public.start_direct(uuid) to authenticated;
insert into public.rooms(name,kind,description) values
 ('CSE · Batch 59','Classes','Your class, without the clutter.'),
 ('AI & ML Lab','Labs','Questions, experiments, and learning together.'),
 ('The Builders Club','Communities','Small ideas. Real projects. Good company.'),
 ('Campus Creatives','Communities','Design, art, photography and everything in between.'),
 ('DSA Study Circle','Communities','One problem a day, together.');
insert into public.opportunities(title,org,type,description,years,branches,skills,deadline,mode,reward,url,sample,mark,color) values
 ('Build for better','Campus hackathon','Hackathon','Illustrative listing for matching demos. Explore the provider for real events and eligibility.',array[1,2,3,4],array[]::text[],array['React','Python'],'2027-03-10','On campus','Teams of 2–4','https://unstop.com/hackathons',true,'↗','sage'),
 ('Software engineering intern','Technology opportunities','Internship','Illustrative internship demonstrating year and branch matching. Check official provider openings.',array[3,4],array['CSE'],array['Python','React','JavaScript'],'2027-03-15','Remote','Summer internship','https://www.linkedin.com/jobs/',true,'S','blue'),
 ('Data science challenge','Community challenges','Competition','Illustrative data challenge. Explore the provider for current competitions.',array[2,3,4],array['CSE','ECE'],array['Python','Machine Learning'],'2027-04-01','Online','Build your portfolio','https://www.kaggle.com/competitions',true,'k','peach'),
 ('First steps in open source','Student learning','Workshop','Illustrative beginner workshop for demonstrating first-year eligibility.',array[1,2],array[]::text[],array['Git','JavaScript'],'2027-03-20','Online','Beginner friendly','https://education.github.com/',true,'⌘','pink'),
 ('Embedded systems internship','Hardware opportunities','Internship','Illustrative electronics role demonstrating branch restrictions.',array[3,4],array['ECE'],array['IoT','Arduino','Python'],'2027-04-12','Hybrid','Industry experience','https://unstop.com/internships',true,'E','sage');

