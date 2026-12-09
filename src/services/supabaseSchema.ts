export const SUPABASE_SQL_SCHEMA = `-- ==============================================================================
-- TAXI AMIGO - SCHEMA SEGURO E IDEMPOTENTE PARA SUPABASE
-- Actualiza columnas faltantes y tablas sin romper las existentes
-- ==============================================================================

-- 1. EXTENSIONES
create extension if not exists "uuid-ossp";

-- 2. TABLA DE PERFILES
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  role text not null check (role in ('admin', 'operator', 'driver', 'passenger')) default 'driver',
  full_name text not null,
  phone text,
  eco_number text,
  avatar_url text,
  status text not null default 'activo',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;
drop policy if exists "Perfiles visibles para todos los autenticados" on public.profiles;
create policy "Perfiles visibles para todos los autenticados" 
  on public.profiles for select using (auth.role() = 'authenticated');

drop policy if exists "Usuarios pueden actualizar su propio perfil" on public.profiles;
create policy "Usuarios pueden actualizar su propio perfil" 
  on public.profiles for update using (auth.uid() = id);

-- 3. TRIGGER AUTOMÁTICO DE PERFILES
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role, full_name, phone, eco_number)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'driver'),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'eco_number', '')
  )
  on conflict (id) do update
  set email = excluded.email;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. TABLA DE CONDUCTORES Y COLUMNAS RECIENTES
create table if not exists public.drivers (
  id text primary key,
  profile_id text,
  eco_number text unique not null,
  full_name text not null,
  phone text not null,
  email text,
  pin text default '1234',
  license_number text,
  license_expiry date,
  address text,
  balance_days integer default 15,
  balance_expiry_date date,
  current_status text not null default 'libre',
  current_lat double precision default 19.4326,
  current_lng double precision default -99.1332,
  heading double precision default 0,
  vehicle_id text,
  vehicle_info text,
  rating double precision default 5.0,
  total_trips integer default 0,
  today_earnings numeric(10,2) default 0,
  is_locked boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Asegurar columnas si la tabla ya existía previamente
alter table public.drivers add column if not exists profile_id text;
alter table public.drivers add column if not exists pin text default '1234';
alter table public.drivers add column if not exists email text;
alter table public.drivers add column if not exists branch_id text default 'suc-xalapa';
alter table public.drivers add column if not exists license_number text default 'LIC-TX-00000';
alter table public.drivers add column if not exists license_expiry text default '2028-12-31';
alter table public.drivers add column if not exists address text default 'Base Central';
alter table public.drivers add column if not exists balance_days integer default 15;
alter table public.drivers add column if not exists balance_expiry_date text default '2028-12-31';
alter table public.drivers add column if not exists heading double precision default 0;
alter table public.drivers add column if not exists rating double precision default 5.0;
alter table public.drivers add column if not exists total_trips integer default 0;
alter table public.drivers add column if not exists today_earnings numeric(10,2) default 0;
alter table public.drivers add column if not exists is_locked boolean default false;
alter table public.drivers add column if not exists vehicle_info text;
alter table public.drivers add column if not exists vehicle_id text;

alter table public.drivers enable row level security;
drop policy if exists "Conductores acceso completo autenticados" on public.drivers;
create policy "Conductores acceso completo autenticados" on public.drivers for all using (true) with check (true);

-- 5. TABLA DE VEHÍCULOS
create table if not exists public.vehicles (
  id text primary key,
  eco_number text unique not null,
  branch_id text default 'suc-xalapa',
  brand text not null,
  model text not null,
  year integer not null,
  plates text not null,
  current_driver_id text,
  status text not null default 'activo',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.vehicles add column if not exists branch_id text default 'suc-xalapa';
alter table public.vehicles enable row level security;
drop policy if exists "Vehiculos acceso completo" on public.vehicles;
create policy "Vehiculos acceso completo" on public.vehicles for all using (true) with check (true);

-- 6. TABLA DE SERVICIOS
create table if not exists public.services (
  id text primary key,
  folio text unique not null,
  branch_id text default 'suc-xalapa',
  client_name text not null,
  client_phone text not null,
  origin_address text not null,
  origin_between_streets text,
  origin_lat double precision default 19.4326,
  origin_lng double precision default -99.1332,
  destination_address text,
  destination_lat double precision,
  destination_lng double precision,
  zone text default 'Centro',
  status text not null default 'solicitado',
  driver_id text,
  driver_name text,
  driver_eco text,
  vehicle_plates text,
  fare_estimated numeric(10,2) default 50,
  fare_final numeric(10,2),
  payment_method text default 'Efectivo',
  operator_id text,
  operator_name text,
  notes text,
  requires_ac boolean default false,
  is_scheduled boolean default false,
  scheduled_datetime timestamp with time zone,
  route_breadcrumbs jsonb,
  assigned_at timestamp with time zone,
  completed_at timestamp with time zone,
  cancelled_reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.services add column if not exists branch_id text default 'suc-xalapa';
alter table public.services add column if not exists vehicle_plates text;
alter table public.services add column if not exists fare_final numeric(10,2);
alter table public.services add column if not exists operator_id text;
alter table public.services add column if not exists operator_name text;
alter table public.services add column if not exists route_breadcrumbs jsonb;
alter table public.services add column if not exists assigned_at timestamp with time zone;
alter table public.services add column if not exists completed_at timestamp with time zone;
alter table public.services add column if not exists cancelled_reason text;

alter table public.services enable row level security;
drop policy if exists "Servicios acceso completo" on public.services;
create policy "Servicios acceso completo" on public.services for all using (true) with check (true);

-- 7. TABLA DE HISTORIAL DE RECARGAS DE SALDO
create table if not exists public.balance_logs (
  id text primary key,
  driver_id text not null,
  driver_name text not null,
  driver_eco text not null,
  days_added integer not null,
  previous_balance integer default 0,
  new_balance integer default 15,
  amount_paid numeric(10,2) not null,
  operator_id text,
  operator_name text not null,
  payment_method text default 'Efectivo',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.balance_logs add column if not exists previous_balance integer default 0;
alter table public.balance_logs add column if not exists new_balance integer default 15;
alter table public.balance_logs enable row level security;
drop policy if exists "Balance logs acceso completo" on public.balance_logs;
create policy "Balance logs acceso completo" on public.balance_logs for all using (true) with check (true);

-- 8. TABLA DE ALERTAS SOS
create table if not exists public.emergency_alerts (
  id text primary key,
  driver_id text not null,
  driver_name text not null,
  eco_number text not null,
  driver_phone text,
  vehicle_info text,
  lat double precision not null,
  lng double precision not null,
  location_name text,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null,
  status text not null default 'active',
  resolved_by text,
  resolved_at timestamp with time zone,
  notes text
);

alter table public.emergency_alerts add column if not exists driver_phone text;
alter table public.emergency_alerts add column if not exists vehicle_info text;
alter table public.emergency_alerts enable row level security;
drop policy if exists "Emergencias acceso completo" on public.emergency_alerts;
create policy "Emergencias acceso completo" on public.emergency_alerts for all using (true) with check (true);

-- 9. TABLA DE MENSAJES DE RADIO
create table if not exists public.internal_messages (
  id text primary key,
  sender_name text not null,
  recipient text not null default 'all',
  recipient_type text default 'all',
  recipient_id text,
  recipient_name text,
  subject text not null,
  body text not null,
  is_urgent boolean default false,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.internal_messages add column if not exists recipient_type text default 'all';
alter table public.internal_messages add column if not exists recipient_id text;
alter table public.internal_messages add column if not exists recipient_name text;
alter table public.internal_messages enable row level security;
drop policy if exists "Mensajes acceso completo" on public.internal_messages;
create policy "Mensajes acceso completo" on public.internal_messages for all using (true) with check (true);

-- 10. SUSCRIPCIÓN SEGURA A REALTIME (Sin errores de duplicado)
do $$
begin
  begin
    alter publication supabase_realtime add table public.drivers;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.services;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.emergency_alerts;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.internal_messages;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.vehicles;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.balance_logs;
  exception when duplicate_object then null;
  end;
end $$;
`;
