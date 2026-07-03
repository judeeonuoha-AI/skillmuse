-- profiles: extends auth.users with SkillMuse-specific data (role, name, suspension state).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  full_name text not null,
  email text not null,
  is_suspended boolean not null default false,
  welcomed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per auth.users row. role is set at signup and can only be changed by an admin thereafter.';

create index profiles_role_idx on public.profiles (role);

-- Keep updated_at current on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profiles row whenever a new auth.users row is created.
-- role and full_name come from the signup form via supabase.auth.signUp({ options: { data } }).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'role', 'student'),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent a user from elevating their own role via a direct table update.
-- Admins (checked via is_admin(), defined in 0013_functions.sql) are exempt.
-- Defined here as a trigger placeholder is not possible yet (is_admin() doesn't exist
-- until 0013), so this guard trigger is created at the end of 0013_functions.sql instead.

alter table public.profiles enable row level security;
