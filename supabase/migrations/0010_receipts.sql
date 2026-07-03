-- receipts: immutable, human-readable record of a successful payment. Kept as its own
-- table (not a view) so the receipt number is stable forever and there's a clean,
-- stable target for PDF generation/email, even if payment metadata changes later.
create sequence public.receipt_number_seq start 1;

create or replace function public.generate_receipt_number()
returns text
language sql
as $$
  select 'SM-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.receipt_number_seq')::text, 6, '0');
$$;

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique default public.generate_receipt_number(),
  payment_id uuid not null references public.payments (id),
  payer_id uuid not null references public.profiles (id), -- the student or teacher who paid
  teacher_id uuid references public.profiles (id), -- session counterpart teacher; null for subscription payments
  type text not null check (type in ('student_subscription', 'teacher_subscription', 'session')),
  amount_kobo integer not null check (amount_kobo > 0),
  issued_at timestamptz not null default now()
);

create index receipts_payer_idx on public.receipts (payer_id);
create index receipts_teacher_idx on public.receipts (teacher_id);

alter table public.receipts enable row level security;
