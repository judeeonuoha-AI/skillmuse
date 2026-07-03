-- =============================================================================
-- Helper functions used throughout RLS policies and Server Actions.
-- =============================================================================

-- is_admin(): SECURITY DEFINER so it can read profiles even from within a policy
-- that hasn't resolved yet (avoids RLS-recursion issues on the profiles table itself).
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- has_active_subscription(): the single source of truth for "does this user currently
-- have paid access". Cheap indexed lookup (see subscriptions_active_lookup_idx).
create or replace function public.has_active_subscription(p_user_id uuid, p_type text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions
    where user_id = p_user_id
      and type = p_type
      and now() between current_period_start and current_period_end
  );
$$;

-- =============================================================================
-- Guard against a user elevating their own role. Admin-driven role changes
-- (there is currently no product flow that changes role after signup) remain
-- possible for a service-role/admin caller because is_admin() short-circuits.
-- =============================================================================
create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'ROLE_CHANGE_NOT_ALLOWED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_self_role_change
  before update on public.profiles
  for each row execute function public.prevent_self_role_change();

-- =============================================================================
-- Reschedule cap: a teacher may reschedule the same student's booking at most
-- 3 times within a calendar month. Enforced atomically via an advisory lock
-- scoped to (teacher, student, month) so concurrent reschedule attempts can't
-- both slip past a COUNT(*) check before either commits.
-- =============================================================================
create or replace function public.enforce_reschedule_cap()
returns trigger
language plpgsql
as $$
declare
  v_count integer;
begin
  perform pg_advisory_xact_lock(
    hashtextextended(new.teacher_id::text || new.student_id::text || new.reschedule_month::text, 0)
  );

  select count(*) into v_count
  from public.booking_reschedules
  where teacher_id = new.teacher_id
    and student_id = new.student_id
    and reschedule_month = new.reschedule_month;

  if v_count >= 3 then
    raise exception 'RESCHEDULE_LIMIT_EXCEEDED' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger trg_enforce_reschedule_cap
  before insert on public.booking_reschedules
  for each row execute function public.enforce_reschedule_cap();

-- reschedule_booking(): atomically logs the reschedule (triggering the cap check
-- above) and moves the booking's time (re-triggering the no-double-booking
-- EXCLUDE constraint against the new time). Called from the client via
-- supabase.rpc('reschedule_booking', {...}) so both steps happen in one transaction.
create or replace function public.reschedule_booking(
  p_booking_id uuid,
  p_new_start timestamptz,
  p_new_end timestamptz
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.bookings;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;

  if v_booking.id is null then
    raise exception 'BOOKING_NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_booking.teacher_id <> auth.uid() and not public.is_admin() then
    raise exception 'NOT_AUTHORIZED' using errcode = 'P0003';
  end if;

  if v_booking.status not in ('confirmed') then
    raise exception 'BOOKING_NOT_RESCHEDULABLE' using errcode = 'P0004';
  end if;

  insert into public.booking_reschedules (
    booking_id, teacher_id, student_id,
    old_start_time, old_end_time, new_start_time, new_end_time
  ) values (
    v_booking.id, v_booking.teacher_id, v_booking.student_id,
    v_booking.start_time, v_booking.end_time, p_new_start, p_new_end
  );

  update public.bookings
  set start_time = p_new_start, end_time = p_new_end
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

-- =============================================================================
-- Denormalized counter maintenance.
-- =============================================================================

-- A booking is marked 'completed' by the daily cron once its end_time has passed
-- (see app/api/cron/reminders/route.ts). When that transition happens, bump the
-- teacher's completed_sessions_count.
create or replace function public.increment_completed_sessions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'completed' and old.status is distinct from 'completed' then
    update public.teacher_profiles
    set completed_sessions_count = completed_sessions_count + 1
    where teacher_id = new.teacher_id;
  end if;
  return new;
end;
$$;

create trigger trg_increment_completed_sessions
  after update on public.bookings
  for each row execute function public.increment_completed_sessions();

-- Recompute a teacher's average_rating/rating_count whenever a review is added.
create or replace function public.update_teacher_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.teacher_profiles
  set
    average_rating = (
      select round(avg(rating)::numeric, 2) from public.reviews where teacher_id = new.teacher_id
    ),
    rating_count = (
      select count(*) from public.reviews where teacher_id = new.teacher_id
    )
  where teacher_id = new.teacher_id;
  return new;
end;
$$;

create trigger trg_update_teacher_rating
  after insert on public.reviews
  for each row execute function public.update_teacher_rating();
