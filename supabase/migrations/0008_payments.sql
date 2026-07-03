-- payments: every Paystack transaction attempt/result, for subscriptions and sessions alike.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  paystack_reference text not null unique,
  payer_id uuid not null references public.profiles (id),
  type text not null check (type in ('student_subscription', 'teacher_subscription', 'session')),
  booking_id uuid references public.bookings (id),
  amount_kobo integer not null check (amount_kobo > 0),
  status text not null default 'pending' check (status in ('pending', 'success', 'failed')),
  paystack_raw_response jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index payments_payer_idx on public.payments (payer_id);
create index payments_reference_idx on public.payments (paystack_reference);

alter table public.payments enable row level security;
