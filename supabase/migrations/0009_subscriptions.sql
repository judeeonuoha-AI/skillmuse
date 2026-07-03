-- subscriptions: pay-per-period access windows. Each successful subscription payment
-- inserts a NEW row (full audit history) rather than mutating one row in place.
-- "Active" simply means now() is between current_period_start and current_period_end
-- for the user's most recent row of that type -- see has_active_subscription() in
-- 0013_functions.sql.
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  type text not null check (type in ('student', 'teacher')),
  payment_id uuid not null references public.payments (id),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null,
  created_at timestamptz not null default now()
);

create index subscriptions_active_lookup_idx
  on public.subscriptions (user_id, type, current_period_end desc);

alter table public.subscriptions enable row level security;
