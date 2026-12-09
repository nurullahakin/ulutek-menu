-- Ratings backend. Run once in the Supabase SQL editor.

-- One row per person, day and item ("nohut", or "menu" for the whole day)
create table public.ratings (
    user_id uuid not null default auth.uid() references auth.users on delete cascade,
    date date not null,
    item text not null check (item ~ '^[a-z0-9-]{1,80}$'),
    stars smallint not null check (stars between 1 and 5),
    updated_at timestamptz not null default now(),
    primary key (user_id, date, item)
);

alter table public.ratings enable row level security;

-- You see and change only your own ratings; only today (Turkey time) and past days can be rated
create policy "read own" on public.ratings for select to authenticated
    using (user_id = auth.uid());
create policy "add own" on public.ratings for insert to authenticated
    with check (user_id = auth.uid() and date <= (now() at time zone 'Europe/Istanbul')::date);
create policy "change own" on public.ratings for update to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid() and date <= (now() at time zone 'Europe/Istanbul')::date);
create policy "remove own" on public.ratings for delete to authenticated
    using (user_id = auth.uid());

grant select, insert, update, delete on public.ratings to authenticated;

-- Everyone's totals per day and item, without saying who rated what
create view public.rating_stats as
    select date, item, count(*)::int as count, sum(stars)::int as sum
    from public.ratings
    group by date, item;

grant select on public.rating_stats to anon, authenticated;
