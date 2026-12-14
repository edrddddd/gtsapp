-- Solo en SQL Editor. Prueba transaccional sin conservar cuentas ni registros.
begin;
select set_config('gts.teacher',gen_random_uuid()::text,true);
select set_config('gts.student',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data) values (current_setting('gts.teacher')::uuid,'{}'),(current_setting('gts.student')::uuid,'{}');
update public.profiles set role='admin' where id=current_setting('gts.teacher')::uuid;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('gts.teacher'),true);
select set_config('gts.course',gen_random_uuid()::text,true);
do $$
declare target uuid:=current_setting('gts.course')::uuid;
begin
 insert into public.courses(id,title,category,description,instructor,syllabus,image,price,starts,ends,schedule) values(target,'Verificación UVM','Prueba','Evaluación','GTS','Prueba','https://example.org/image.png',10,current_date,current_date,'10 h');
 if not exists(select from public.courses where id=target and price=10) then raise exception 'Error CREATE/READ';end if;
 update public.courses set price=29 where id=target;
 if not exists(select from public.courses where id=target and price=29) then raise exception 'Error UPDATE';end if;
 perform set_config('request.jwt.claim.sub',current_setting('gts.student'),true);
 update public.courses set price=999 where id=target;
 if found or public.is_admin() or exists(select from public.profiles where id=current_setting('gts.teacher')::uuid) then raise exception 'Error RLS';end if;
 perform set_config('request.jwt.claim.sub',current_setting('gts.teacher'),true);
 delete from public.courses where id=target;
 if not found or exists(select from public.courses where id=target) then raise exception 'Error DELETE';end if;
end $$;
select 'GTS CRUD + RLS OK' as resultado,now() as hora, count(*) as cursos from public.courses;
rollback;
