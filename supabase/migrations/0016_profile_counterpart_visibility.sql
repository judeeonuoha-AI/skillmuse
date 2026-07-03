-- Teachers need to see the name of the student who booked them (and vice versa),
-- which the base profiles RLS policy (own row or admin) doesn't allow. Add a
-- narrow, additional permissive SELECT policy scoped strictly to users who share
-- a booking -- this does not expose any other profile data platform-wide.
create policy "profiles_select_booking_counterpart"
  on public.profiles for select
  using (
    exists (
      select 1 from public.bookings b
      where (b.teacher_id = auth.uid() and b.student_id = profiles.id)
         or (b.student_id = auth.uid() and b.teacher_id = profiles.id)
    )
  );
