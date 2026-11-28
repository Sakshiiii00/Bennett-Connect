
begin;
insert into auth.users(id,email,email_confirmed_at,created_at,updated_at) values
 ('bca00000-0000-4000-8000-000000000001','bc-transaction-test-1@bennett.edu.in',now(),now(),now()),
 ('bca00000-0000-4000-8000-000000000002','bc-transaction-test-2@bennett.edu.in',now(),now(),now()),
 ('bca00000-0000-4000-8000-000000000003','bc-transaction-outsider@example.org',now(),now(),now());
insert into public.profiles(id,full_name) values
 ('bca00000-0000-4000-8000-000000000001','Transactional test student A'),
 ('bca00000-0000-4000-8000-000000000002','Transactional test student B'),
 ('bca00000-0000-4000-8000-000000000003','Transactional outsider');
set local role authenticated;
select set_config('request.jwt.claim.sub','bca00000-0000-4000-8000-000000000001',true);
do $$
declare room uuid; same_room uuid; blocked boolean:=false;
begin
 if not private.is_campus_member() then raise exception 'FAIL: verified member rejected'; end if;
 room:=public.start_direct('bca00000-0000-4000-8000-000000000002');
 same_room:=public.start_direct('bca00000-0000-4000-8000-000000000002');
 if room<>same_room then raise exception 'FAIL: duplicate direct rooms'; end if;
 insert into public.messages(room_id,sender_id,body) values(room,'bca00000-0000-4000-8000-000000000001','Transactional private message');
 if (select count(*) from public.messages where room_id=room)<>1 then raise exception 'FAIL: sender cannot read direct message'; end if;
 begin
 insert into public.messages(room_id,sender_id,body) values(room,'bca00000-0000-4000-8000-000000000002','Spoofed sender');
 exception when insufficient_privilege then blocked:=true;
 end;
 if not blocked then raise exception 'FAIL: sender spoofing permitted'; end if;
end $$;
select set_config('request.jwt.claim.sub','bca00000-0000-4000-8000-000000000002',true);
do $$ begin
 if (select count(*) from public.messages where body='Transactional private message')<>1 then raise exception 'FAIL: recipient cannot read direct message'; end if;
end $$;
select set_config('request.jwt.claim.sub','bca00000-0000-4000-8000-000000000003',true);
do $$
declare blocked boolean:=false;
begin
 if private.is_campus_member() then raise exception 'FAIL: outsider accepted'; end if;
 if (select count(*) from public.messages)>0 then raise exception 'FAIL: outsider can read private messages'; end if;
 if (select count(*) from public.profiles)>0 then raise exception 'FAIL: outsider can read campus directory'; end if;
 begin
 perform public.start_direct('bca00000-0000-4000-8000-000000000001');
 exception when raise_exception then blocked:=true;
 end;
 if not blocked then raise exception 'FAIL: outsider created direct chat'; end if;
end $$;
reset role;
rollback;

