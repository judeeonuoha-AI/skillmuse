-- =============================================================================
-- Row Level Security policies.
--
-- General pattern: owners can read/write their own rows, admins (is_admin())
-- can do anything, and a handful of tables that must never be written directly
-- by a browser client (payments status, subscriptions, receipts, notifications,
-- booking_reschedules) have NO client-facing insert/update policy at all --
-- those rows are only ever written by trusted server code using the
-- service-role client (services/supabase/admin.ts) or by SECURITY DEFINER
-- functions, both of which bypass RLS entirely.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
  -- role escalation is separately blocked by profiles_prevent_self_role_change trigger

create policy "profiles_delete_admin_only"
  on public.profiles for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- teacher_profiles
-- ---------------------------------------------------------------------------

-- Guard is_approved / approved_at / approved_by against non-admin changes,
-- mirroring the role-change guard on profiles.
create or replace function public.prevent_self_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.is_approved is distinct from old.is_approved
      or new.approved_at is distinct from old.approved_at
      or new.approved_by is distinct from old.approved_by)
     and not public.is_admin() then
    raise exception 'APPROVAL_CHANGE_NOT_ALLOWED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger teacher_profiles_prevent_self_approval
  before update on public.teacher_profiles
  for each row execute function public.prevent_self_approval();

create policy "teacher_profiles_select_own_or_admin"
  on public.teacher_profiles for select
  using (teacher_id = auth.uid() or public.is_admin());

create policy "teacher_profiles_insert_own"
  on public.teacher_profiles for insert
  with check (
    teacher_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher')
  );

create policy "teacher_profiles_update_own_or_admin"
  on public.teacher_profiles for update
  using (teacher_id = auth.uid() or public.is_admin())
  with check (teacher_id = auth.uid() or public.is_admin());

create policy "teacher_profiles_delete_admin_only"
  on public.teacher_profiles for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- categories (public read; admin-managed)
-- ---------------------------------------------------------------------------
create policy "categories_select_anyone"
  on public.categories for select
  using (true);

create policy "categories_write_admin_only"
  on public.categories for insert
  with check (public.is_admin());

create policy "categories_update_admin_only"
  on public.categories for update
  using (public.is_admin());

create policy "categories_delete_admin_only"
  on public.categories for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- teacher_categories
-- ---------------------------------------------------------------------------
create policy "teacher_categories_select_anyone"
  on public.teacher_categories for select
  using (true);

create policy "teacher_categories_insert_own"
  on public.teacher_categories for insert
  with check (teacher_id = auth.uid() or public.is_admin());

create policy "teacher_categories_delete_own_or_admin"
  on public.teacher_categories for delete
  using (teacher_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- availability_rules
-- ---------------------------------------------------------------------------
create policy "availability_rules_select_anyone"
  on public.availability_rules for select
  using (true);

create policy "availability_rules_insert_own"
  on public.availability_rules for insert
  with check (teacher_id = auth.uid() or public.is_admin());

create policy "availability_rules_update_own_or_admin"
  on public.availability_rules for update
  using (teacher_id = auth.uid() or public.is_admin());

create policy "availability_rules_delete_own_or_admin"
  on public.availability_rules for delete
  using (teacher_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
create policy "bookings_select_participant_or_admin"
  on public.bookings for select
  using (student_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

create policy "bookings_insert_own_as_student"
  on public.bookings for insert
  with check (student_id = auth.uid());

create policy "bookings_update_participant_or_admin"
  on public.bookings for update
  using (student_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

create policy "bookings_delete_admin_only"
  on public.bookings for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- booking_reschedules (immutable log; writes only via reschedule_booking() RPC)
-- ---------------------------------------------------------------------------
create policy "booking_reschedules_select_participant_or_admin"
  on public.booking_reschedules for select
  using (teacher_id = auth.uid() or student_id = auth.uid() or public.is_admin());

-- No insert/update/delete policy: rows are written exclusively by the
-- SECURITY DEFINER reschedule_booking() function.

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
create policy "payments_select_own_or_admin"
  on public.payments for select
  using (payer_id = auth.uid() or public.is_admin());

-- The client is allowed to create the initial *pending* payment row when
-- kicking off a Paystack transaction; only the service-role client (webhook)
-- may ever flip it to success/failed.
create policy "payments_insert_own_pending"
  on public.payments for insert
  with check (payer_id = auth.uid() and status = 'pending');

-- No update/delete policy for regular clients.

-- ---------------------------------------------------------------------------
-- subscriptions (service-role writes only)
-- ---------------------------------------------------------------------------
create policy "subscriptions_select_own_or_admin"
  on public.subscriptions for select
  using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- receipts (service-role writes only)
-- ---------------------------------------------------------------------------
create policy "receipts_select_own_or_admin"
  on public.receipts for select
  using (payer_id = auth.uid() or teacher_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
create policy "reviews_select_anyone"
  on public.reviews for select
  using (true);

create policy "reviews_insert_own_completed_booking"
  on public.reviews for insert
  with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.student_id = auth.uid()
        and b.status = 'completed'
    )
  );

create policy "reviews_update_own"
  on public.reviews for update
  using (student_id = auth.uid() or public.is_admin());

create policy "reviews_delete_own_or_admin"
  on public.reviews for delete
  using (student_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- saved_teachers
-- ---------------------------------------------------------------------------
create policy "saved_teachers_select_own"
  on public.saved_teachers for select
  using (student_id = auth.uid());

create policy "saved_teachers_insert_own"
  on public.saved_teachers for insert
  with check (student_id = auth.uid());

create policy "saved_teachers_delete_own"
  on public.saved_teachers for delete
  using (student_id = auth.uid());

-- ---------------------------------------------------------------------------
-- notifications (service-role inserts only; owner can read/mark-read/delete)
-- ---------------------------------------------------------------------------
create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_delete_own"
  on public.notifications for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- platform_settings (public read for pricing display; admin-managed)
-- ---------------------------------------------------------------------------
create policy "platform_settings_select_anyone"
  on public.platform_settings for select
  using (true);

create policy "platform_settings_insert_admin_only"
  on public.platform_settings for insert
  with check (public.is_admin());

create policy "platform_settings_update_admin_only"
  on public.platform_settings for update
  using (public.is_admin());

create policy "platform_settings_delete_admin_only"
  on public.platform_settings for delete
  using (public.is_admin());
