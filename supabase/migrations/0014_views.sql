-- public_teacher_listings: the single source of truth for "is this teacher publicly
-- visible". A teacher must be email-verified, admin-approved, not suspended, have a
-- complete profile (bio, rate, at least one category, at least one availability rule),
-- and hold an active teacher subscription. Used by both the search page and the
-- landing page's Featured Teachers section -- never query teacher_profiles directly
-- for public-facing listings.
create view public.public_teacher_listings
with (security_invoker = false)
as
select
  p.id as teacher_id,
  p.full_name,
  tp.bio,
  tp.skills,
  tp.years_experience,
  tp.portfolio_url,
  tp.linkedin_url,
  tp.behance_url,
  tp.dribbble_url,
  tp.languages,
  tp.hourly_rate_kobo,
  tp.completed_sessions_count,
  tp.average_rating,
  tp.rating_count,
  tp.created_at,
  coalesce(
    (
      select array_agg(c.name order by c.name)
      from public.teacher_categories tc
      join public.categories c on c.id = tc.category_id
      where tc.teacher_id = p.id
    ),
    '{}'
  ) as category_names,
  coalesce(
    (
      select array_agg(tc.category_id)
      from public.teacher_categories tc
      where tc.teacher_id = p.id
    ),
    '{}'
  ) as category_ids
from public.profiles p
join public.teacher_profiles tp on tp.teacher_id = p.id
join auth.users u on u.id = p.id
where tp.is_approved = true
  and u.email_confirmed_at is not null
  and p.is_suspended = false
  and coalesce(tp.bio, '') <> ''
  and tp.hourly_rate_kobo is not null
  and exists (select 1 from public.teacher_categories tc where tc.teacher_id = p.id)
  and exists (
    select 1 from public.availability_rules ar
    where ar.teacher_id = p.id and ar.is_active
  )
  and public.has_active_subscription(p.id, 'teacher');

grant select on public.public_teacher_listings to anon, authenticated;

-- admin_dashboard_stats: single cheap query backing the admin overview page.
-- Guarded by "where public.is_admin()" so a non-admin querying this view simply
-- gets zero rows back, rather than relying solely on route-level checks.
create view public.admin_dashboard_stats
with (security_invoker = false)
as
select
  (select count(*) from public.profiles where role = 'student') as total_students,
  (select count(*) from public.profiles where role = 'teacher') as total_teachers,
  (select count(*) from public.teacher_profiles where is_approved = false) as pending_approvals,
  (select coalesce(sum(amount_kobo), 0) from public.payments where status = 'success') as total_revenue_kobo,
  (select count(*) from public.bookings where status = 'confirmed') as active_bookings,
  (select count(*) from public.bookings where status = 'completed') as completed_bookings,
  (select count(*) from public.subscriptions where now() between current_period_start and current_period_end) as active_subscriptions
from (select 1) as _one_row
where public.is_admin();

grant select on public.admin_dashboard_stats to authenticated;
