-- categories: fixed creative-discipline taxonomy. Admins can add more later via the
-- admin dashboard. This is reference/taxonomy data, not marketplace activity, so
-- seeding it here (unlike users/teachers/bookings/reviews) is intentional.
create table public.categories (
  id smallint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

insert into public.categories (name, slug) values
  ('Graphic Design', 'graphic-design'),
  ('UI Design', 'ui-design'),
  ('UX Design', 'ux-design'),
  ('Product Design', 'product-design'),
  ('Branding', 'branding'),
  ('Illustration', 'illustration'),
  ('Photography', 'photography'),
  ('Videography', 'videography'),
  ('Motion Graphics', 'motion-graphics'),
  ('Animation', 'animation'),
  ('Fashion Design', 'fashion-design'),
  ('Interior Design', 'interior-design'),
  ('Music Production', 'music-production'),
  ('Singing', 'singing'),
  ('Creative Writing', 'creative-writing'),
  ('Copywriting', 'copywriting'),
  ('Content Creation', 'content-creation'),
  ('Digital Marketing', 'digital-marketing'),
  ('Social Media', 'social-media'),
  ('Public Speaking', 'public-speaking'),
  ('Creative Entrepreneurship', 'creative-entrepreneurship');
