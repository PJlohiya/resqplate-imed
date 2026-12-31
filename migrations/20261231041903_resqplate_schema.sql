create table public.profiles (
  user_id text primary key default auth.uid(),
  display_name text not null default 'Campus Rescuer',
  role text not null default 'rescuer' check (role in ('rescuer', 'organizer')),
  karma_points int not null default 0 check (karma_points >= 0),
  meals_rescued int not null default 0 check (meals_rescued >= 0),
  co2e_saved_kg numeric(8,2) not null default 0 check (co2e_saved_kg >= 0),
  created_at timestamptz not null default now()
);

create table public.food_drops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  venue text not null,
  description text not null default '',
  dietary_tags text[] not null default array['Veg'],
  remaining_qty int not null check (remaining_qty >= 0),
  initial_qty int not null check (initial_qty > 0),
  co2e_per_meal numeric(5,2) not null default 2.40,
  water_liters_per_meal int not null default 420,
  expires_at timestamptz not null,
  created_by text,
  created_at timestamptz not null default now()
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.food_drops(id) on delete cascade,
  user_id text not null default auth.uid(),
  qty int not null check (qty > 0 and qty <= 3),
  pickup_code text not null unique,
  co2e_saved_kg numeric(6,2) not null,
  water_saved_liters int not null,
  karma_earned int not null,
  status text not null default 'claimed' check (status in ('claimed', 'picked_up')),
  created_at timestamptz not null default now()
);

create index claims_user_idx on public.claims (user_id);
create index food_drops_expires_idx on public.food_drops (expires_at);

-- Enable Row-Level Security on every table
alter table public.profiles enable row level security;
alter table public.food_drops enable row level security;
alter table public.claims enable row level security;

-- Public can browse active food drops and the community leaderboard
create policy "drops_public_read" on public.food_drops
  for select to anon, authenticated using (true);

create policy "profiles_leaderboard_read" on public.profiles
  for select to anon, authenticated using (true);

-- Users can only see their own claimed passes
create policy "claims_select_own" on public.claims
  for select to authenticated using ((select auth.uid()) = user_id);

-- Explicit SELECT grants only (no direct browser INSERT/UPDATE on quantities or karma)
grant select on public.food_drops to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.claims to authenticated;

-- Atomic server-side claim function (prevents race conditions & tampering)
create or replace function public.claim_drop(p_drop_id uuid, p_qty int default 1)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid text := auth.uid();
  v_drop public.food_drops%rowtype;
  v_code text;
  v_co2e numeric(6,2);
  v_water int;
  v_karma int;
  v_claim_id uuid;
begin
  if v_uid is null then
    raise exception 'Please sign in to claim a meal drop.';
  end if;

  if p_qty < 1 or p_qty > 3 then
    raise exception 'You can claim between 1 and 3 meals at a time.';
  end if;

  -- Lock the row so two people cannot claim the last box simultaneously
  select * into v_drop
  from public.food_drops
  where id = p_drop_id
  for update;

  if not found then
    raise exception 'Food drop not found.';
  end if;

  if v_drop.expires_at <= now() then
    raise exception 'This drop has already expired.';
  end if;

  if v_drop.remaining_qty < p_qty then
    raise exception 'Not enough portions left (% remaining).', v_drop.remaining_qty;
  end if;

  -- Ensure rescuer profile exists
  insert into public.profiles (user_id, display_name)
  values (v_uid, 'Campus Rescuer')
  on conflict (user_id) do nothing;

  -- Compute impact strictly on the server
  v_co2e := round((v_drop.co2e_per_meal * p_qty)::numeric, 2);
  v_water := v_drop.water_liters_per_meal * p_qty;
  v_karma := p_qty * 50;
  v_code := 'RQ-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  update public.food_drops
  set remaining_qty = remaining_qty - p_qty
  where id = p_drop_id;

  insert into public.claims (drop_id, user_id, qty, pickup_code, co2e_saved_kg, water_saved_liters, karma_earned)
  values (p_drop_id, v_uid, p_qty, v_code, v_co2e, v_water, v_karma)
  returning id into v_claim_id;

  update public.profiles
  set karma_points = karma_points + v_karma,
      meals_rescued = meals_rescued + p_qty,
      co2e_saved_kg = co2e_saved_kg + v_co2e
  where user_id = v_uid;

  return jsonb_build_object(
    'claim_id', v_claim_id,
    'pickup_code', v_code,
    'co2e_saved_kg', v_co2e,
    'water_saved_liters', v_water,
    'karma_earned', v_karma
  );
end;
$$;

revoke execute on function public.claim_drop(uuid, int) from public, anon;
grant execute on function public.claim_drop(uuid, int) to authenticated;
