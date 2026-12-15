-- E2 (D-224): licența Enterprise cu posturi. Neaplicată în producție până la decizia lui Liviu.
-- Acces NUMAI prin funcția Netlify /api/ent, cu cheia service_role: RLS pornit, fără nicio politică,
-- deci anon/authenticated nu citesc și nu scriu nimic. Codul se stochează ca SHA-256, niciodată în clar.

create table if not exists public.ent_licenses (
  code_hash   text primary key check (code_hash ~ '^[0-9a-f]{64}$'),
  org         text not null,
  seats       int  not null check (seats between 1 and 500),
  valid_until timestamptz not null,
  disabled    boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.ent_seats (
  code_hash   text not null references public.ent_licenses(code_hash) on delete cascade,
  device_id   uuid not null,
  device_name text not null default '',
  first_seen  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  primary key (code_hash, device_id)
);

alter table public.ent_licenses enable row level security;
alter table public.ent_seats    enable row level security;
revoke all on public.ent_licenses from anon, authenticated;
revoke all on public.ent_seats    from anon, authenticated;

-- Un post nou sau reînnoirea lui, atomic: rândul contractului e blocat cât se numără posturile,
-- deci două activări simultane nu pot depăși numărul de posturi.
create or replace function public.ent_take_seat(p_hash text, p_device uuid, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare lic public.ent_licenses; used int;
begin
  select * into lic from public.ent_licenses where code_hash = p_hash for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not-found'); end if;
  if exists (select 1 from public.ent_seats where code_hash = p_hash and device_id = p_device) then
    update public.ent_seats set last_seen = now(), device_name = left(coalesce(p_name, ''), 60)
      where code_hash = p_hash and device_id = p_device;
  else
    select count(*) into used from public.ent_seats where code_hash = p_hash;
    if used >= lic.seats then return jsonb_build_object('ok', false, 'error', 'no-seats', 'used', used); end if;
    insert into public.ent_seats (code_hash, device_id, device_name) values (p_hash, p_device, left(coalesce(p_name, ''), 60));
  end if;
  select count(*) into used from public.ent_seats where code_hash = p_hash;
  return jsonb_build_object('ok', true, 'used', used);
end $$;
revoke all on function public.ent_take_seat(text, uuid, text) from public, anon, authenticated;
grant execute on function public.ent_take_seat(text, uuid, text) to service_role;
