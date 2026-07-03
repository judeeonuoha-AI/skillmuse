-- teacher_profiles: one row per teacher (1:1 with profiles where role = 'teacher').
create table public.teacher_profiles (
  teacher_id uuid primary key references public.profiles (id) on delete cascade,
  bio text,
  skills text[] not null default '{}',
  years_experience smallint check (years_experience >= 0),
  portfolio_url text,
  linkedin_url text,
  behance_url text,
  dribbble_url text,
  languages text[] not null default '{}',
  hourly_rate_kobo integer check (hourly_rate_kobo > 0),
  is_approved boolean not null default false,
  approved_at timestamptz,
  approved_by uuid references public.profiles (id),
  completed_sessions_count integer not null default 0,
  average_rating numeric(3, 2),
  rating_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.teacher_profiles is 'Extended profile data for teachers. Public visibility is governed by the public_teacher_listings view (0014_views.sql), not by is_approved alone.';

create trigger teacher_profiles_set_updated_at
  before update on public.teacher_profiles
  for each row execute function public.set_updated_at();

create index teacher_profiles_is_approved_idx on public.teacher_profiles (is_approved);
create index teacher_profiles_hourly_rate_idx on public.teacher_profiles (hourly_rate_kobo);
create index teacher_profiles_languages_idx on public.teacher_profiles using gin (languages);

alter table public.teacher_profiles enable row level security;

-- teacher_categories: many-to-many join between teachers and categories.
create table public.teacher_categories (
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  category_id smallint not null references public.categories (id) on delete restrict,
  primary key (teacher_id, category_id)
);

alter table public.teacher_categories enable row level security;
