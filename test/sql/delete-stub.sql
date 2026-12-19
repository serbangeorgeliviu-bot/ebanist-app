-- Tabelele care mai lipsesc din share-stub.sql, cu aceleași chei străine ca în producție (verificate 19.12.2026 în pg_constraint). Doar pentru delete-account.test.mjs.
create table public.revisions (id uuid primary key default gen_random_uuid(), project_id text not null references public.projects(id) on delete cascade, created_by uuid references public.profiles(id));
create table public.files (id uuid primary key default gen_random_uuid(), project_id text not null references public.projects(id) on delete cascade, revision_id uuid references public.revisions(id), created_by uuid references public.profiles(id));
create table public.ateliers (id uuid primary key default gen_random_uuid(), name text, created_by uuid not null references public.profiles(id) on delete restrict);
create table public.atelier_members (atelier_id uuid references public.ateliers(id) on delete cascade, user_id uuid references public.profiles(id) on delete cascade, primary key (atelier_id, user_id));
create table public.atelier_invites (id uuid primary key default gen_random_uuid(), atelier_id uuid references public.ateliers(id) on delete cascade, created_by uuid not null references public.profiles(id) on delete cascade, used_by uuid references public.profiles(id) on delete set null);
create table public.jobs (id uuid primary key default gen_random_uuid(), atelier_id uuid references public.ateliers(id) on delete cascade, project_id text references public.projects(id), created_by uuid not null references public.profiles(id) on delete restrict);
create table public.job_events (id uuid primary key default gen_random_uuid(), job_id uuid references public.jobs(id) on delete cascade, by_user uuid not null references public.profiles(id) on delete restrict);
create table public.user_settings (id uuid primary key references public.profiles(id) on delete cascade, data jsonb);
-- în producție profiles.created_by din projects/files/revisions e NO ACTION către profiles; stubul din share-stub îl are către auth.users (fără cascadă), deci ștergerea fără funcție ar eșua la fel
alter table public.projects drop constraint projects_created_by_fkey, add constraint projects_created_by_fkey foreign key (created_by) references public.profiles(id);
grant select, insert, update, delete on all tables in schema public to authenticated;
