-- platform_settings: admin-editable key/value config. Subscription prices are stored
-- here (not hardcoded) so the admin dashboard can change them without a code deploy.
create table public.platform_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id)
);

create trigger platform_settings_set_updated_at
  before update on public.platform_settings
  for each row execute function public.set_updated_at();

alter table public.platform_settings enable row level security;

-- Sensible defaults (this is platform configuration, not marketplace fake-data).
insert into public.platform_settings (key, value) values
  ('student_subscription_price_kobo', '500000'),   -- NGN 5,000
  ('teacher_subscription_price_kobo', '1000000'),  -- NGN 10,000
  ('subscription_period_days', '30'),
  ('platform_name', 'SkillMuse');
