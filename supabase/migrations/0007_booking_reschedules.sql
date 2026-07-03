-- booking_reschedules: immutable audit log of every reschedule event. The monthly cap
-- (3 reschedules per teacher+student per calendar month) is computed by counting rows
-- here, enforced atomically by the trigger in 0013_functions.sql.
create table public.booking_reschedules (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id),
  student_id uuid not null references public.profiles (id),
  old_start_time timestamptz not null,
  old_end_time timestamptz not null,
  new_start_time timestamptz not null,
  new_end_time timestamptz not null,
  rescheduled_at timestamptz not null default now(),
  reschedule_month date not null default date_trunc('month', now())::date
);

create index booking_reschedules_cap_idx
  on public.booking_reschedules (teacher_id, student_id, reschedule_month);

alter table public.booking_reschedules enable row level security;
