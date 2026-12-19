\set ON_ERROR_STOP off
insert into auth.users (id,email) values
 ('aaaaaaaa-0000-0000-0000-000000000001','a@t'),('bbbbbbbb-0000-0000-0000-000000000002','b@t'),('cccccccc-0000-0000-0000-000000000003','c@t');
-- A: proiect propriu P1 (cu B membru adăugat de A), un atelier cu B ca membru; B: proiect P2 în care A a comentat, a invitat și a adăugat pe C; atelier propriu al lui C fără alți membri
insert into public.projects (id,name,created_by) values ('P1','p1','aaaaaaaa-0000-0000-0000-000000000001'),('P2','p2','bbbbbbbb-0000-0000-0000-000000000002'),('P3','p3','cccccccc-0000-0000-0000-000000000003');
insert into public.revisions (project_id,created_by) values ('P1','aaaaaaaa-0000-0000-0000-000000000001'),('P2','aaaaaaaa-0000-0000-0000-000000000001');
insert into public.files (project_id,revision_id,created_by) select 'P2', id, 'aaaaaaaa-0000-0000-0000-000000000001' from public.revisions where project_id='P2';
insert into public.project_members (project_id,user_id,role,added_by) values
 ('P1','bbbbbbbb-0000-0000-0000-000000000002','editor','aaaaaaaa-0000-0000-0000-000000000001'),
 ('P2','cccccccc-0000-0000-0000-000000000003','editor','aaaaaaaa-0000-0000-0000-000000000001'),
 ('P2','aaaaaaaa-0000-0000-0000-000000000001','editor','bbbbbbbb-0000-0000-0000-000000000002');
set role authenticated; set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
insert into public.project_comments (project_id,body) values ('P2','salut');
reset role;
select 'comentariu al lui A creat: ' || count(*) from public.project_comments where author='aaaaaaaa-0000-0000-0000-000000000001';
insert into public.ateliers (id,name,created_by) values ('11111111-0000-0000-0000-000000000001','atA','aaaaaaaa-0000-0000-0000-000000000001'),('11111111-0000-0000-0000-000000000003','atC','cccccccc-0000-0000-0000-000000000003');
insert into public.atelier_members values ('11111111-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001'),('11111111-0000-0000-0000-000000000003','cccccccc-0000-0000-0000-000000000003'),('11111111-0000-0000-0000-000000000003','aaaaaaaa-0000-0000-0000-000000000001');
insert into public.jobs (id,atelier_id,project_id,created_by) values ('22222222-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000003','P2','aaaaaaaa-0000-0000-0000-000000000001');
insert into public.job_events (job_id,by_user) values ('22222222-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001');
insert into public.user_settings values ('aaaaaaaa-0000-0000-0000-000000000001','{}');

-- 1) anonim: respins
set role anon;
do $$ begin perform public.delete_my_account(); raise notice 'anon apelează: PERMIS (GREȘIT)'; exception when others then raise notice 'anon apelează: respins'; end $$;
reset role;
-- 2) A are atelier propriu fără alți membri → ar merge, dar atC e al lui C (A doar membru). Facem întâi un caz de blocare: B intră în atelierul lui A.
insert into public.atelier_members values ('11111111-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000002');
set role authenticated; set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
do $$ begin perform public.delete_my_account(); raise notice 'A cu atelier cu membri: PERMIS (GREȘIT)'; exception when others then raise notice 'A cu atelier cu membri: respins (%)', sqlerrm; end $$;
reset role;
select 'A încă există după respingere: ' || (select count(*) from auth.users where id='aaaaaaaa-0000-0000-0000-000000000001') || ', proiecte ' || (select count(*) from public.projects where created_by='aaaaaaaa-0000-0000-0000-000000000001');
-- 3) B iese din atelierul lui A → A poate fi șters
delete from public.atelier_members where user_id='bbbbbbbb-0000-0000-0000-000000000002' and atelier_id='11111111-0000-0000-0000-000000000001';
set role authenticated; set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
do $$ begin perform public.delete_my_account(); raise notice 'A își șterge contul: ok'; exception when others then raise notice 'A își șterge contul: ESEC (%)', sqlerrm; end $$;
reset role;
select 'contul A: ' || (select count(*) from auth.users where id='aaaaaaaa-0000-0000-0000-000000000001') || ', profil ' || (select count(*) from public.profiles where id='aaaaaaaa-0000-0000-0000-000000000001') || ', setări ' || (select count(*) from public.user_settings) ;
select 'proiectele lui A: ' || (select count(*) from public.projects where id='P1') || ', atelierul lui A: ' || (select count(*) from public.ateliers where id='11111111-0000-0000-0000-000000000001');
select 'datele altora rămân: P2=' || (select count(*) from public.projects where id='P2') || ', P3=' || (select count(*) from public.projects where id='P3') || ', atC=' || (select count(*) from public.ateliers where id='11111111-0000-0000-0000-000000000003');
select 'urme ale lui A rămase: comentarii ' || (select count(*) from public.project_comments where author='aaaaaaaa-0000-0000-0000-000000000001') || ', joburi ' || (select count(*) from public.jobs where created_by='aaaaaaaa-0000-0000-0000-000000000001') || ', evenimente ' || (select count(*) from public.job_events where by_user='aaaaaaaa-0000-0000-0000-000000000001') || ', membru ' || (select count(*) from public.project_members where user_id='aaaaaaaa-0000-0000-0000-000000000001' or added_by='aaaaaaaa-0000-0000-0000-000000000001');
select 'C rămâne membru în P2: ' || (select count(*) from public.project_members where project_id='P2' and user_id='cccccccc-0000-0000-0000-000000000003') || ', fișiere ale lui A: ' || (select count(*) from public.files where created_by is not null and created_by='aaaaaaaa-0000-0000-0000-000000000001');
-- 4) B (are proiect P2 cu membri) își poate șterge contul; P2 dispare, P3 rămâne
set role authenticated; set request.jwt.claim.sub = 'bbbbbbbb-0000-0000-0000-000000000002';
do $$ begin perform public.delete_my_account(); raise notice 'B își șterge contul: ok'; exception when others then raise notice 'B își șterge contul: ESEC (%)', sqlerrm; end $$;
reset role;
select 'după B: P2=' || (select count(*) from public.projects where id='P2') || ', P3=' || (select count(*) from public.projects where id='P3') || ', utilizatori ' || (select count(*) from auth.users);
-- 5) fără autentificare (auth.uid() null) cu rol authenticated
set role authenticated; reset request.jwt.claim.sub; set request.jwt.claim.sub = '';
do $$ begin perform public.delete_my_account(); raise notice 'fără sub: PERMIS (GREȘIT)'; exception when others then raise notice 'fără sub: respins (%)', sqlerrm; end $$;
