-- Waitlist signups: a garment sold as a waitlist has only a few spots per
-- website opening (dials.waitlists). Once they are gone, a visitor can leave an
-- email and size to be told about the next opening.
--
-- Kept apart from subscribers on purpose: asking about one shirt is not opting
-- into the newsletter. RLS on with NO policies (service-role only), the same
-- posture as subscribers, since each row is a stranger's email address.

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null,
  email text not null,
  size text not null,
  created_at timestamptz not null default now()
);

-- Signing up twice is one place in line: the action upserts on this key, and it
-- lower-cases the email first.
create unique index waitlist_signups_product_email_key
  on public.waitlist_signups (product_slug, email);

alter table public.waitlist_signups enable row level security;
