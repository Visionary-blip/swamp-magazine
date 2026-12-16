-- People the founder knows bought from a state but whom the orders cannot show:
-- a sale made by hand, or a pickup buyer, who leaves no address. Typed in on
-- Stork's stats page and added to what the shipped orders already say. No
-- policies, so only the service role reads or writes it.
create table if not exists public.state_buyers (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  people integer not null check (people between 1 and 100000),
  updated_at timestamptz not null default now()
);

alter table public.state_buyers enable row level security;
