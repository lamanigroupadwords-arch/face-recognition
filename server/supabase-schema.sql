create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  roll_no numeric not null unique,
  name text not null,
  email text default '',
  face_descriptor jsonb not null default '[]'::jsonb,
  registration_method text not null default 'face' check (registration_method in ('face', 'email')),
  created_at timestamptz not null default now()
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  date text not null,
  time text not null,
  timestamp timestamptz not null default now(),
  unique (employee_id, date)
);

create table if not exists otps (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  otp text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists otps_email_otp_idx on otps(email, otp);
create index if not exists attendance_timestamp_idx on attendance(timestamp desc);
