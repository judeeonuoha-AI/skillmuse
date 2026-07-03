-- availability_rules: weekly recurring availability templates set by teachers.
-- These are templates only; the actual booked/free state of a specific date+time
-- lives in the bookings table. See utils/slots.ts for how the two are combined.
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0 = Sunday
  start_time time not null,
  end_time time not null check (end_time > start_time),
  timezone text not null default 'Africa/Lagos',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index availability_rules_teacher_idx on public.availability_rules (teacher_id, is_active);

alter table public.availability_rules enable row level security;
