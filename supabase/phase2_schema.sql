-- NirogiTanman Phase 2 Schema Update

-- 6. PRESCRIPTIONS TABLE
create table prescriptions (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid references auth.users on delete cascade not null,
  doctor_id uuid references doctors on delete cascade not null,
  medicine_name text not null,
  type text not null,
  dosage text not null,
  timing text not null,
  status text not null default 'active' check (status in ('active', 'completed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table prescriptions enable row level security;
create policy "Patients can view own prescriptions" on prescriptions for select using ( auth.uid() = patient_id );
create policy "Doctors can view prescriptions they assigned" on prescriptions for select using (
  auth.uid() = (select user_id from doctors where doctors.id = prescriptions.doctor_id)
);
create policy "Anyone authenticated can insert prescriptions" on prescriptions for insert to authenticated with check (true);
