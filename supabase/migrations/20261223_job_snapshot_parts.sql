-- D-279 (5.186.0): un rând ×2 poate avea piese cu găuri diferite (laterala stângă și cea dreaptă, Base și Cielo, uși). `part` rămâne prima piesă;
-- `parts` (opțional) = celelalte variante, fiecare cu `copies` (numerele bucăților de pe etichetă). Aditiv: comenzile vechi rămân valide.
-- Anulare: se reaplică 20261114_job_snapshot_part.sql (comenzile deja create cu `parts` rămân în tabel și se citesc).
create or replace function public.job_snapshot_ok(p jsonb)
 returns boolean
 language plpgsql
 immutable
 set search_path to 'public'
as $function$
declare
  e jsonb; q jsonb; k text; pk text; seen text[] := '{}';
  allowed text[] := array['pk','modulo','elemento','role','lung','larg','sp','pz',
                          'material','decor','bordo','grain','note','part','parts'];
begin
  if p is null or jsonb_typeof(p) <> 'object' then return false; end if;
  if octet_length(p::text) > 2000000 then return false; end if;
  for k in select jsonb_object_keys(p) loop
    if k not in ('pieces', 'meta') then return false; end if;
  end loop;
  if jsonb_typeof(p -> 'pieces') <> 'array' then return false; end if;
  if jsonb_array_length(p -> 'pieces') not between 1 and 2000 then return false; end if;
  if p ? 'meta' then
    if jsonb_typeof(p -> 'meta') <> 'object' then return false; end if;
    for k in select jsonb_object_keys(p -> 'meta') loop
      if k not in ('app_ver', 'units', 'project_name') then return false; end if;
    end loop;
  end if;
  for e in select value from jsonb_array_elements(p -> 'pieces') loop
    if jsonb_typeof(e) <> 'object' then return false; end if;
    for k in select jsonb_object_keys(e) loop
      if not (k = any (allowed)) then return false; end if;
    end loop;
    if e ? 'part' then
      if jsonb_typeof(e -> 'part') is distinct from 'object'
         or jsonb_typeof(e -> 'part' -> 'operations') is distinct from 'array'
         or octet_length((e -> 'part')::text) > 40000 then return false; end if;
    end if;
    if e ? 'parts' then
      if not (e ? 'part') or jsonb_typeof(e -> 'parts') is distinct from 'array' then return false; end if;
      if jsonb_array_length(e -> 'parts') not between 1 and 50 then return false; end if;
      for q in select value from jsonb_array_elements(e -> 'parts') loop
        if jsonb_typeof(q) is distinct from 'object'
           or jsonb_typeof(q -> 'operations') is distinct from 'array'
           or jsonb_typeof(q -> 'copies') is distinct from 'array'
           or octet_length(q::text) > 40000 then return false; end if;
      end loop;
    end if;
    pk := e ->> 'pk';
    if pk is null or char_length(pk) not between 1 and 80 or pk = any (seen) then return false; end if;
    seen := seen || pk;
  end loop;
  return true;
end;
$function$;
