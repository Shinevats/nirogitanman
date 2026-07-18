-- NirogiTanman Supabase Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (Linked to auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null default 'free' check (role in ('guest', 'free', 'paid', 'doctor')),
  full_name text,
  phone text,
  dietary_preference text,
  health_goal text,
  prakriti_type text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Users can read/update their own profile
alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using ( auth.uid() = id );
create policy "Users can update own profile" on profiles for update using ( auth.uid() = id );
create policy "Users can insert own profile" on profiles for insert with check ( auth.uid() = id );


-- 2. DOCTORS TABLE (Public directory + specific info)
create table doctors (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade unique, -- Optional link to auth for doctor login
  name text not null,
  specialization text not null,
  experience text not null,
  rating numeric,
  availability text,
  avatar_initials text
);

-- RLS: Anyone logged in can read doctors. Only admins (if they exist) or the specific doctor can write (simplifying to read-only for clients)
alter table doctors enable row level security;
create policy "Anyone can view doctors" on doctors for select to authenticated using ( true );


-- 3. ASSESSMENTS TABLE (Prakriti Quiz Results)
create table assessments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  vata_score integer not null,
  pitta_score integer not null,
  kapha_score integer not null,
  prakriti_type text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Users can read/write their own assessments
alter table assessments enable row level security;
create policy "Users can view own assessments" on assessments for select using ( auth.uid() = user_id );
create policy "Users can insert own assessments" on assessments for insert with check ( auth.uid() = user_id );


-- 4. APPOINTMENTS TABLE
create table appointments (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid references auth.users on delete cascade not null,
  doctor_id uuid references doctors on delete cascade not null,
  appointment_date timestamp with time zone not null,
  type text not null check (type in ('Video Call', 'Chat', 'In-Person')),
  status text not null default 'upcoming' check (status in ('upcoming', 'confirmed', 'pending', 'cancelled', 'completed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Patient can read their own, Doctor can read their patients
alter table appointments enable row level security;
create policy "Patients can view own appointments" on appointments for select using ( auth.uid() = patient_id );
create policy "Patients can insert own appointments" on appointments for insert with check ( auth.uid() = patient_id );
create policy "Doctors can view their appointments" on appointments for select using (
  auth.uid() = (select user_id from doctors where doctors.id = appointments.doctor_id)
);


-- 5. RECOMMENDATIONS TABLE (Chatbot / AI Logs)
create table recommendations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  prompt text not null,
  response text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table recommendations enable row level security;
create policy "Users can view own recommendations" on recommendations for select using ( auth.uid() = user_id );
create policy "Users can insert own recommendations" on recommendations for insert with check ( auth.uid() = user_id );


-- ==========================================
-- TRIGGERS & FUNCTIONS
-- ==========================================
-- Automatically create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role'), 'free'),
    coalesce((new.raw_user_meta_data->>'full_name'), '')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================
-- SEED DATA (Doctors)
-- ==========================================
insert into doctors (name, specialization, experience, rating, availability, avatar_initials) values
('Dr. Arjun Mehta', 'Ayurvedic Physician', '12 yrs', 4.9, 'Today', 'AM'),
('Dr. Sunita Rao', 'Nutritionist & Naturopath', '8 yrs', 4.8, 'Tomorrow', 'SR'),
('Dr. Vikram Singh', 'General Physician', '15 yrs', 4.7, 'Today', 'VS'),
('Dr. Kavitha Nair', 'Panchakarma Specialist', '10 yrs', 4.9, 'Today', 'KN');
