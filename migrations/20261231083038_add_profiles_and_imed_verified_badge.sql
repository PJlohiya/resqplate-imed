-- add profiles and imed verified badge

create table public.profiles (
  id text primary key default auth.uid() references auth."user"(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  rescues_count integer not null default 0,
  is_imed_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_public"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant select (id, display_name, rescues_count, is_imed_verified, created_at)
  on public.profiles to anon, authenticated;

grant insert (display_name) on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create or replace function public.set_imed_verified()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  user_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  new.is_imed_verified := (split_part(user_email, '@', 2) = 'bharatividyapeeth.edu');
  return new;
end;
$$;

create trigger trg_set_imed_verified
  before insert or update on public.profiles
  for each row execute function public.set_imed_verified();