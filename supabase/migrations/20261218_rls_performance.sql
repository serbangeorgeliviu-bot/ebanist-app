-- Performanță RLS și indexuri (D-244). Nu schimbă ce poate vedea sau scrie cineva:
--   1. auth.uid()/auth.role() în (select …): se evaluează o dată pe interogare, nu pe rând;
--   2. politicile trec de la `public` la `authenticated` (anon n-avea oricum rânduri: auth.uid() e null);
--   3. `machine_profiles: scriere doar rol tehnic` (ALL) se desparte în INSERT/UPDATE/DELETE: SELECT-ul
--      ei dubla politica de citire și făcea două politici permisive pe același rol și acțiune;
--   4. 16 indexuri pe chei străine.
-- Fiecare pas verifică întâi că tabelul/politica există, deci rulează și peste o schemă parțială.
-- Politicile care folosesc project_role_of()/atelier_role_of() nu pot fi „ridicate” în (select …):
-- funcțiile primesc coloana rândului. Rămân neschimbate ca logică.
-- Anulare: ALTER POLICY … TO public USING (… auth.uid() …) din migrațiile vechi; indexurile: DROP INDEX.

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='profiles: citește propriul rând') then
    ALTER POLICY "profiles: citește propriul rând" ON public.profiles TO authenticated
      USING ((select auth.uid()) = id);
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='profiles: actualizează propriul rând') then
    ALTER POLICY "profiles: actualizează propriul rând" ON public.profiles TO authenticated
      USING ((select auth.uid()) = id);
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='machine_profiles' and policyname='machine_profiles: citire utilizatori autentificați') then
    ALTER POLICY "machine_profiles: citire utilizatori autentificați" ON public.machine_profiles TO authenticated
      USING ((select auth.role()) = 'authenticated'::text);
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects: doar propriile proiecte') then
    ALTER POLICY "projects: doar propriile proiecte" ON public.projects TO authenticated
      USING (created_by = (select auth.uid()))
      WITH CHECK (created_by = (select auth.uid()));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects: membrii citesc') then
    ALTER POLICY "projects: membrii citesc" ON public.projects TO authenticated
      USING (EXISTS (SELECT 1 FROM project_members m WHERE m.project_id = projects.id AND m.user_id = (select auth.uid())));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects: editorii modifică') then
    ALTER POLICY "projects: editorii modifică" ON public.projects TO authenticated
      USING (EXISTS (SELECT 1 FROM project_members m WHERE m.project_id = projects.id AND m.user_id = (select auth.uid()) AND m.role = 'editor'::project_role))
      WITH CHECK (EXISTS (SELECT 1 FROM project_members m WHERE m.project_id = projects.id AND m.user_id = (select auth.uid()) AND m.role = 'editor'::project_role));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='revisions' and policyname='revisions: doar ale propriilor proiecte') then
    ALTER POLICY "revisions: doar ale propriilor proiecte" ON public.revisions TO authenticated
      USING (EXISTS (SELECT 1 FROM projects p WHERE p.id = revisions.project_id AND p.created_by = (select auth.uid())))
      WITH CHECK (EXISTS (SELECT 1 FROM projects p WHERE p.id = revisions.project_id AND p.created_by = (select auth.uid())));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='files' and policyname='files: doar ale propriilor proiecte') then
    ALTER POLICY "files: doar ale propriilor proiecte" ON public.files TO authenticated
      USING (EXISTS (SELECT 1 FROM projects p WHERE p.id = files.project_id AND p.created_by = (select auth.uid())))
      WITH CHECK (EXISTS (SELECT 1 FROM projects p WHERE p.id = files.project_id AND p.created_by = (select auth.uid())));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='user_settings' and policyname='user_settings: doar rândul propriu') then
    ALTER POLICY "user_settings: doar rândul propriu" ON public.user_settings TO authenticated
      USING (id = (select auth.uid()))
      WITH CHECK (id = (select auth.uid()));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='atelier_members' and policyname='atelier_members: lista, după rol') then
    ALTER POLICY "atelier_members: lista, după rol" ON public.atelier_members TO authenticated
      USING ((user_id = (select auth.uid())) OR (atelier_role_of(atelier_id) = ANY (ARRAY['responsabil'::atelier_role, 'birou'::atelier_role])));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='project_members' and policyname='membri: propriul rând sau proprietarul') then
    ALTER POLICY "membri: propriul rând sau proprietarul" ON public.project_members TO authenticated
      USING ((user_id = (select auth.uid())) OR (project_role_of(project_id) = 'owner'::text));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='project_comments' and policyname='comentarii: scriere') then
    ALTER POLICY "comentarii: scriere" ON public.project_comments TO authenticated
      WITH CHECK ((author = (select auth.uid())) AND (project_role_of(project_id) = ANY (ARRAY['owner'::text, 'editor'::text, 'commenter'::text])));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='project_comments' and policyname='comentarii: ștergere') then
    ALTER POLICY "comentarii: ștergere" ON public.project_comments TO authenticated
      USING ((author = (select auth.uid())) OR (project_role_of(project_id) = 'owner'::text));
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='atelier_invites' and policyname='atelier_invites: numai responsabilul') then
    ALTER POLICY "atelier_invites: numai responsabilul" ON public.atelier_invites TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='ateliers' and policyname='ateliers: le vezi dacă ești membru') then
    ALTER POLICY "ateliers: le vezi dacă ești membru" ON public.ateliers TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='job_events' and policyname='job_events: ale comenzilor vizibile') then
    ALTER POLICY "job_events: ale comenzilor vizibile" ON public.job_events TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='jobs' and policyname='jobs: echipa atelierului') then
    ALTER POLICY "jobs: echipa atelierului" ON public.jobs TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='project_comments' and policyname='comentarii: citire') then
    ALTER POLICY "comentarii: citire" ON public.project_comments TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='project_invites' and policyname='invitații: proprietarul') then
    ALTER POLICY "invitații: proprietarul" ON public.project_invites TO authenticated;
  end if;
end $m$;

do $m$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename='machine_profiles' and policyname='machine_profiles: scriere doar rol tehnic') then
    drop policy "machine_profiles: scriere doar rol tehnic" on public.machine_profiles;
    create policy "machine_profiles: inserare doar rol tehnic" on public.machine_profiles for insert to authenticated
      with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'tehnic'::user_role));
    create policy "machine_profiles: modificare doar rol tehnic" on public.machine_profiles for update to authenticated
      using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'tehnic'::user_role))
      with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'tehnic'::user_role));
    create policy "machine_profiles: ștergere doar rol tehnic" on public.machine_profiles for delete to authenticated
      using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'tehnic'::user_role));
  end if;
end $m$;

do $m$ begin if to_regclass('public.atelier_invites') is not null then create index if not exists atelier_invites_created_by_idx on public.atelier_invites (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.atelier_invites') is not null then create index if not exists atelier_invites_used_by_idx on public.atelier_invites (used_by); end if; end $m$;
do $m$ begin if to_regclass('public.ateliers') is not null then create index if not exists ateliers_created_by_idx on public.ateliers (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.files') is not null then create index if not exists files_created_by_idx on public.files (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.files') is not null then create index if not exists files_project_id_idx on public.files (project_id); end if; end $m$;
do $m$ begin if to_regclass('public.files') is not null then create index if not exists files_revision_id_idx on public.files (revision_id); end if; end $m$;
do $m$ begin if to_regclass('public.job_events') is not null then create index if not exists job_events_by_user_idx on public.job_events (by_user); end if; end $m$;
do $m$ begin if to_regclass('public.jobs') is not null then create index if not exists jobs_created_by_idx on public.jobs (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.jobs') is not null then create index if not exists jobs_project_id_idx on public.jobs (project_id); end if; end $m$;
do $m$ begin if to_regclass('public.project_comments') is not null then create index if not exists project_comments_author_idx on public.project_comments (author); end if; end $m$;
do $m$ begin if to_regclass('public.project_invites') is not null then create index if not exists project_invites_created_by_idx on public.project_invites (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.project_invites') is not null then create index if not exists project_invites_project_id_idx on public.project_invites (project_id); end if; end $m$;
do $m$ begin if to_regclass('public.project_invites') is not null then create index if not exists project_invites_used_by_idx on public.project_invites (used_by); end if; end $m$;
do $m$ begin if to_regclass('public.project_members') is not null then create index if not exists project_members_added_by_idx on public.project_members (added_by); end if; end $m$;
do $m$ begin if to_regclass('public.projects') is not null then create index if not exists projects_created_by_idx on public.projects (created_by); end if; end $m$;
do $m$ begin if to_regclass('public.revisions') is not null then create index if not exists revisions_created_by_idx on public.revisions (created_by); end if; end $m$;
