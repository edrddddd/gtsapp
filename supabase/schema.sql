-- Proyecto nuevo. Ejecutar una sola vez desde SQL Editor.
begin;
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 2 and 100),
 institution text not null default '' check(length(institution)<=150),
 role text not null default 'student' check(role in ('student','admin'))
);
create table public.courses(
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 3 and 140),
 category text not null check(trim(category)<>''),
 description text not null check(trim(description)<>''),
 instructor text not null check(trim(instructor)<>''),
 syllabus text not null check(trim(syllabus)<>''),
 image text not null check(image ~ '^https://[^[:space:]]+$'),
 price numeric(10,2) not null check(price>=0 and price<'Infinity'),
 starts date not null, ends date not null check(ends>=starts),
 schedule text not null check(trim(schedule)<>''),
 status text not null default 'Abierto' check(status in ('Borrador','Abierto','En curso','Finalizado','Cerrado')),
 featured boolean not null default false
);
create table public.enrollments(
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references profiles on delete cascade,
 course_id uuid not null references courses on delete restrict,
 status text not null default 'Inscrito' check(status in ('Inscrito','Cancelado','Completado')),
 progress integer not null default 0 check(progress between 0 and 100),
 unique(student_id,course_id)
);
create table public.materials(
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references courses on delete cascade,
 title text not null check(trim(title)<>''),
 url text not null check(url ~ '^https://[^[:space:]]+$'),
 active boolean not null default true
);
create table public.certificates(
 id uuid primary key default gen_random_uuid(),
 enrollment_id uuid not null unique references enrollments on delete cascade,
 path text not null unique check(path ~ '^[a-zA-Z0-9_-]+[.]pdf$'),
 active boolean not null default true
);
create table public.notifications(
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references profiles on delete cascade,
 message text not null check(trim(message)<>''),
 seen boolean not null default false
);
create index on courses(status,starts);
create index on enrollments(course_id);
create index on materials(course_id);
create index on notifications(student_id,seen);
create function public.touch_row() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now();return new;end $$;
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,name) values(new.id,case when length(trim(new.raw_user_meta_data->>'name'))>=2 then left(trim(new.raw_user_meta_data->>'name'),100) else 'Estudiante' end);
 return new;
end $$;
revoke execute on function public.new_profile() from public, anon, authenticated;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();
insert into profiles(id,name) select id,'Estudiante' from auth.users;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin')
$$;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated;
do $$
declare t text;
begin
 foreach t in array array['profiles','courses','enrollments','materials','certificates','notifications'] loop
 execute format('alter table public.%I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now(), enable row level security',t);
 execute format('create trigger touch before update on public.%I for each row execute function public.touch_row()',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('create policy admin on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
 end loop;
end $$;
grant update(name,institution) on profiles to authenticated;
grant insert,update,delete on courses,materials,certificates to authenticated;
grant update(status,progress) on enrollments to authenticated;
grant insert,delete,update(seen) on notifications to authenticated;
create policy personal on profiles for all to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy catalog on courses for select to authenticated using(status<>'Borrador');
create policy mine on enrollments for select to authenticated using(student_id=(select auth.uid()));
create policy resources on materials for select to authenticated using(active and exists(select 1 from enrollments e where e.course_id=materials.course_id and e.student_id=auth.uid() and e.status<>'Cancelado'));
create policy diplomas on certificates for select to authenticated using(active and exists(select 1 from enrollments e where e.id=certificates.enrollment_id and e.student_id=auth.uid() and e.status='Completado'));
create policy inbox on notifications for select to authenticated using(student_id=auth.uid());
create policy mark on notifications for update to authenticated using(student_id=auth.uid()) with check(student_id=auth.uid() and seen);
create function public.participate(course uuid, cancel_request boolean default false) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_admin() then raise exception 'Se requiere una cuenta de estudiante';end if;
 if cancel_request then
 update public.enrollments set status='Cancelado' where student_id=auth.uid() and course_id=course and status='Inscrito';
 else
 perform 1 from public.courses where id=course and status='Abierto' for share;
 if not found then raise exception 'Inscripción cerrada'; end if;
 insert into public.enrollments(student_id,course_id) values(auth.uid(),course)
 on conflict(student_id,course_id) do update set status='Inscrito',progress=0 where enrollments.status='Cancelado';
 end if;
 if not found then raise exception 'Ya existe una inscripción o el estado cambió';end if;
end $$;
revoke all on function public.participate(uuid,boolean) from public,anon;
grant execute on function public.participate(uuid,boolean) to authenticated;
create function public.send_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.notifications(student_id,message) select new.student_id,title||' · '||new.status||' · '||new.progress||'%' from public.courses where id=new.course_id;
 return new;
end $$;
revoke execute on function public.send_notice() from public,anon,authenticated;
create trigger notice after insert or update on enrollments for each row execute function public.send_notice();
insert into storage.buckets(id,name,public,allowed_mime_types) values('certificates','certificates',false,array['application/pdf']);
create policy read_pdf on storage.objects for select to authenticated using(bucket_id='certificates' and exists(select 1 from public.certificates c where c.path=storage.objects.name));
insert into courses(title,category,description,instructor,syllabus,image,price,starts,ends,schedule,featured) values
('Visualización de datos con R','Datos','Convierte tablas de práctica en gráficos claros para tus presentaciones.','Equipo docente GTS','Tipos de datos • Escalas • Color • Exportación','https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=960',850,current_date+7,current_date+21,'Martes · 18:00–20:00 CDMX',true),
('Introducción a la bioinformática','Fundamentos','Explora el vocabulario del campo y las trayectorias profesionales.','Equipo docente GTS','Historia • Perfiles profesionales • Ética de datos','https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=960',0,current_date+14,current_date+28,'Sábados · 10:00–12:00 CDMX',true),
('Estadística para ciencias de la vida','Datos','Aprende a interpretar medidas de tendencia y dispersión.','Equipo docente GTS','Media • Mediana • Variabilidad','https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=960',650,current_date+20,current_date+40,'Jueves · 17:00–19:00 CDMX',false);
insert into materials(course_id,title,url) select id,'Manual de R','https://cran.r-project.org/doc/manuals/r-release/R-intro.html' from courses where title='Visualización de datos con R';
commit;
