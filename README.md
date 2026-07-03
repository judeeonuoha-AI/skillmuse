# SkillMuse

A premium marketplace where creatives discover experienced teachers, subscribe to the
platform, book paid one-on-one sessions, and grow their creative careers.

Built with Next.js 15 (App Router), Supabase (Postgres + Auth + Row Level Security),
Paystack, and Resend. No dummy data, no Docker, no paid services required to run it.

This guide is written for someone setting this up for the first time -- no prior
Supabase/Paystack/Resend experience assumed.

---

## Table of contents

1. [Clone the project](#1-clone-the-project)
2. [Create a Supabase project](#2-create-a-supabase-project)
3. [Configure environment variables](#3-configure-environment-variables)
4. [Create the database (run the migrations)](#4-create-the-database-run-the-migrations)
5. [Add Paystack test keys](#5-add-paystack-test-keys)
6. [Add a Resend API key](#6-add-a-resend-api-key)
7. [Run the app locally](#7-run-the-app-locally)
8. [Make yourself an admin](#8-make-yourself-an-admin)
9. [Push to GitHub](#9-push-to-github)
10. [Deploy to Vercel for free](#10-deploy-to-vercel-for-free)
11. [Switch Paystack from test mode to live mode](#11-switch-paystack-from-test-mode-to-live-mode)
12. [Troubleshooting](#12-troubleshooting)
13. [Project structure](#13-project-structure)
14. [Database schema summary](#14-database-schema-summary)
15. [Key business rules](#15-key-business-rules)

---

## 1. Clone the project

```bash
git clone <your-repo-url> skillmuse
cd skillmuse
npm install
```

Requires Node.js 20+ and npm.

---

## 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up (free).
2. Click **New Project**. Choose any name/region, and set a strong database password
   (save it somewhere -- you won't need it day-to-day, but keep it safe).
3. Wait a minute or two for the project to finish provisioning.
4. Go to **Project Settings -> API**. You'll need three values from this page in the
   next step:
   - **Project URL**
   - **anon / public key**
   - **service_role key** (click "Reveal" -- keep this one secret, never expose it to
     the browser)

---

## 3. Configure environment variables

1. Copy the example file:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
     from step 2 above.
   - `NEXT_PUBLIC_SITE_URL` -- use `http://localhost:3000` for local development.
   - `CRON_SECRET` -- any long random string, e.g. generate one with
     `openssl rand -hex 32` (or just mash the keyboard -- it just needs to be
     unguessable).
   - Paystack and Resend keys -- see steps 5 and 6 below.

`.env.local` is already excluded from git via `.gitignore` -- never commit it.

---

## 4. Create the database (run the migrations)

All database tables, security policies, and functions are defined as plain SQL files
in `supabase/migrations/`, numbered in the order they must run. The **simplest** way
to apply them (no CLI install needed):

1. In your Supabase project, open the **SQL Editor** (left sidebar).
2. Open each file in `supabase/migrations/` **in numeric order** (`0001_...` first,
   `0016_...` last), copy its contents, paste into a new SQL Editor query, and click
   **Run**. Repeat for every file in order.
3. That's it -- your database now has every table, the 21 starter creative
   categories, the no-double-booking safeguard, the reschedule-limit rule, and all
   Row Level Security policies.

### Alternative: Supabase CLI (optional, faster for repeated setups)

If you'd rather automate this:
```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>   # found in Project Settings -> General
supabase db push
```
This applies every migration in `supabase/migrations/` in one command. It does **not**
require Docker (Docker is only needed for `supabase start`, which runs a full local
Postgres copy -- this project doesn't use that).

### Generating TypeScript types from your live schema (optional)

`types/database.types.ts` is hand-written to match the migrations exactly. Once your
project is linked, you can regenerate it from the live schema instead:
```bash
npx supabase gen types typescript --project-id <your-project-ref> > types/database.types.ts
```

---

## 5. Add Paystack test keys

1. Sign up at [paystack.com](https://paystack.com) (free).
2. Go to **Settings -> API Keys & Webhooks**. Make sure you're in **Test Mode**
   (toggle at the top of the dashboard).
3. Copy the **Test Secret Key** and **Test Public Key** into `.env.local`:
   - `PAYSTACK_SECRET_KEY=sk_test_...`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_...`
4. On the same page, set a **Webhook URL** pointing to your deployed app:
   `https://your-app.vercel.app/api/paystack/webhook`. For local testing, use a
   tunneling tool like `ngrok` and point the webhook at the tunnel URL, or just test
   the client-redirect flow (`/payments/callback`) locally -- it processes payments
   the same way.

Test-mode payments use Paystack's test card numbers (e.g. `4084084084084081`,
any future expiry, any CVV) -- listed in Paystack's docs. No real money moves.

---

## 6. Add a Resend API key

1. Sign up at [resend.com](https://resend.com) (free tier is generous).
2. Go to **API Keys** and create a new key. Put it in `.env.local` as `RESEND_API_KEY`.
3. For `RESEND_FROM_EMAIL`, you can use Resend's shared sandbox sender while testing,
   or verify your own domain under **Domains** in the Resend dashboard for
   production (recommended before going live, so emails don't land in spam).

Note: SkillMuse uses **Supabase's own built-in email sending** for the account
verification link and password-reset link (Project Settings -> Authentication ->
Email Templates in Supabase, where you can customize the subject/copy). Resend
handles every other email (welcome, receipts, booking confirmations, reminders,
reschedules, teacher approval).

---

## 7. Run the app locally

```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000). Sign up as a student or teacher,
verify your email (check your inbox -- Supabase sends the verification link), and
explore.

The database starts completely empty -- there are no seeded users, teachers,
bookings, reviews, or payments. Everything you see comes from accounts you actually
create.

---

## 8. Make yourself an admin

Since no accounts are seeded (including admin accounts), you bootstrap the first
admin manually:

1. Sign up normally through the app (as either role -- it doesn't matter, you're
   about to change it).
2. In the Supabase **SQL Editor**, run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Log out and back in. You'll now be redirected to `/admin` instead of the
   student/teacher dashboard.

---

## 9. Push to GitHub

```bash
git init                     # if not already a git repo
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## 10. Deploy to Vercel for free

1. Go to [vercel.com](https://vercel.com), sign up/log in, and click **Add New ->
   Project**.
2. Import your GitHub repository.
3. Under **Environment Variables**, add every variable from your `.env.local` file
   (set `NEXT_PUBLIC_SITE_URL` to your Vercel URL, e.g.
   `https://your-app.vercel.app`, once you know it -- you can update it after the
   first deploy).
4. Click **Deploy**. Vercel's free "Hobby" plan covers everything this app needs,
   including the daily cron job defined in `vercel.json`.
5. After deploying, update the Paystack webhook URL (step 5) and
   `NEXT_PUBLIC_SITE_URL` env var to your real production URL, then redeploy.

No database, payment, or email provider in this stack requires a paid plan to run
SkillMuse at small scale.

---

## 11. Switch Paystack from test mode to live mode

1. In the Paystack dashboard, complete your business verification (required before
   live keys are issued).
2. Toggle out of **Test Mode** and copy your **Live Secret Key** / **Live Public Key**.
3. Update `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` in your Vercel
   project's environment variables with the live values.
4. Update the webhook URL under live-mode API keys (test and live mode have separate
   webhook configurations in Paystack).
5. Redeploy. No code changes are needed -- the same `lib/paystack.ts` code works for
   both modes since it just reads whichever secret key is configured.

---

## 12. Troubleshooting

**"relation does not exist" errors after signing up** -- you likely skipped a
migration file or ran them out of order. Re-check step 4; migrations must run in
numeric order since later files depend on earlier ones (e.g. RLS policies reference
functions created in an earlier file).

**Verification email never arrives** -- check Supabase's Auth email rate limits
(Project Settings -> Authentication). Supabase's default email sending has modest
rate limits; for higher volume, configure a custom SMTP provider (including Resend's
own SMTP) under Authentication -> SMTP Settings -- no code changes required.

**Payment succeeds on Paystack but booking never confirms** -- check that the
webhook URL in Paystack's dashboard matches your deployed domain exactly, and that
`PAYSTACK_SECRET_KEY` in your deployment matches the same mode (test/live) as the
keys used to initiate the payment. You can also check Vercel's function logs for
`/api/paystack/webhook`.

**A teacher doesn't show up in search** -- a teacher only appears publicly once
*all* of these are true: email verified, admin-approved (`/admin/teachers`), profile
has a bio + at least one category + an hourly rate, at least one availability
window is configured, and their subscription is active. Check
`public.public_teacher_listings` in the SQL Editor to see exactly which condition is
failing for a given teacher.

**"A Node.js API is used... not supported in the Edge Runtime" build warning** --
this is a known, harmless warning from `@supabase/ssr`'s bundling in `middleware.ts`;
it does not affect functionality.

**Cron reminders never fire** -- Vercel's free tier runs cron jobs on their own
schedule tolerance (usually within the hour); also confirm `CRON_SECRET` matches
between your env vars and what Vercel sends (Vercel sets the `Authorization: Bearer
<CRON_SECRET>` header automatically for configured cron jobs -- you don't need to do
anything beyond setting the env var).

---

## 13. Project structure

```
app/            Next.js App Router routes (pages, layouts, API routes)
actions/        Server Actions -- the primary way the UI mutates data
services/       Typed Supabase query wrappers (reads) + Supabase client factories
lib/            Paystack/Resend/Day.js/constants/error-handling utilities
components/     UI components (shadcn/ui primitives in components/ui, plus
                feature folders: landing, teachers, booking, dashboard, forms, admin)
hooks/          Client-side React hooks
types/          Shared TypeScript types, incl. database.types.ts (Supabase schema)
utils/          Formatting helpers, slot-computation logic, Zod validation schemas
supabase/       SQL migrations (the database schema, in numbered order)
middleware.ts   Route protection: verified-email + role-based dashboard gating
```

---

## 14. Database schema summary

See `supabase/migrations/` for the authoritative definitions. In short:

- **profiles** -- one row per user (student/teacher/admin), extends Supabase Auth.
- **categories** / **teacher_categories** -- the 21 creative categories and which
  teachers teach them. Admins can add more from `/admin/categories`.
- **teacher_profiles** -- bio, rate, links, approval status, denormalized rating.
- **availability_rules** -- a teacher's recurring weekly schedule.
- **bookings** -- the core scheduling table. A database-level constraint (not just
  application code) makes double-booking the same teacher at overlapping times
  physically impossible.
- **booking_reschedules** -- an audit log used to enforce the 3-reschedules-per-
  student-per-month limit atomically.
- **payments** / **subscriptions** / **receipts** -- Paystack transaction records,
  the resulting subscription access windows, and generated receipts.
- **reviews**, **saved_teachers**, **notifications**, **platform_settings** -- self
  explanatory; `platform_settings` holds the admin-editable subscription prices.

Every table has Row Level Security enabled -- students and teachers can only ever
read/write their own data (plus a narrow exception letting a teacher and their
student see each other's name once they share a booking); admins bypass all of it.

---

## 15. Key business rules

- **Teachers can't reject bookings, only reschedule** -- and only up to 3 times per
  calendar month for the same student. Enforced in the database itself, not just the
  UI, so it can't be bypassed by calling the API directly.
- **No double-booking, ever** -- enforced by a Postgres `EXCLUDE` constraint on the
  `bookings` table, not just application logic. Two students racing to book the same
  slot will always have exactly one succeed.
- **Subscriptions are pay-per-period**, not auto-recurring card billing -- a payment
  opens a 30-day access window (configurable in `/admin/settings`); renewing is just
  another one-off payment before or after expiry.
- **Teacher payouts are manual** -- SkillMuse tracks each teacher's earnings from
  completed sessions, but does not automate bank transfers. Handle payouts to
  teachers directly (bank transfer, etc.) based on the earnings shown in
  `/teacher/earnings`.
- **No profile picture uploads anywhere** -- by design, per the product spec.
