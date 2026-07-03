-- bookings: the core scheduling table. A row is inserted with status = 'pending_payment'
-- the instant a student picks a slot (before they even reach Paystack), which immediately
-- reserves that time range so no other student can book an overlapping slot.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id),
  student_id uuid not null references public.profiles (id),
  start_time timestamptz not null,
  end_time timestamptz not null check (end_time > start_time),
  duration_hours smallint not null check (duration_hours in (1, 2, 3)),
  price_kobo integer not null check (price_kobo > 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'confirmed', 'completed', 'cancelled')),
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  time_range tstzrange generated always as (tstzrange(start_time, end_time, '[)')) stored
);

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

create index bookings_teacher_idx on public.bookings (teacher_id, start_time);
create index bookings_student_idx on public.bookings (student_id, start_time);
create index bookings_status_idx on public.bookings (status);

-- THE critical no-double-booking guard: Postgres itself rejects any INSERT/UPDATE
-- that would create two non-cancelled bookings for the same teacher with overlapping
-- time ranges, regardless of how many concurrent requests race to book the same slot.
-- Violations raise SQLSTATE 23P01, which actions/booking.actions.ts catches and turns
-- into a friendly "that slot was just taken" error.
alter table public.bookings
  add constraint no_overlapping_teacher_bookings
  exclude using gist (
    teacher_id with =,
    time_range with &&
  )
  where (status in ('pending_payment', 'confirmed'));

alter table public.bookings enable row level security;
