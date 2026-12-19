-- D-249: ștergerea contului de către utilizator (GDPR art. 17, cerința Google Play pentru conturi create în aplicație).
-- Fără cheie de serviciu în Netlify: o funcție SECURITY DEFINER, apelabilă numai de `authenticated`, care șterge numai
-- datele utilizatorului curent (auth.uid()) și apoi contul. Cheile străine NO ACTION/RESTRICT din schemă ar bloca altfel ștergerea.
--  * proiectele create de el se șterg (cu revizii, fișiere, comentarii, invitații, membri); jobs ale lor la fel;
--  * atelierele create de el se șterg numai dacă nu au alți membri; altfel eroarea `atelier-has-members` (nimic nu se șterge);
--  * ce a făcut el în proiectele altora: comentariile și invitațiile se șterg, `added_by` trece pe membrul adăugat, câmpurile nulabile devin null.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  aid uuid;
begin
  if uid is null then
    raise exception 'not-authenticated' using errcode = '28000';
  end if;

  for aid in select id from public.ateliers where created_by = uid loop
    if exists (select 1 from public.atelier_members m where m.atelier_id = aid and m.user_id <> uid) then
      raise exception 'atelier-has-members' using errcode = 'P0001';
    end if;
  end loop;

  delete from public.job_events where by_user = uid;
  delete from public.jobs where created_by = uid
     or project_id in (select id from public.projects where created_by = uid);
  delete from public.ateliers where created_by = uid;

  delete from public.files where created_by = uid;
  delete from public.projects where created_by = uid;

  delete from public.project_comments where author = uid;
  delete from public.project_invites where created_by = uid;
  update public.project_invites set used_by = null where used_by = uid;
  update public.project_members set added_by = user_id where added_by = uid and user_id <> uid;
  update public.revisions set created_by = null where created_by = uid;

  delete from auth.users where id = uid;   -- cascade: profiles, user_settings, atelier_members, project_members, sesiuni
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
