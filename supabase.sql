-- Ratings backend. Run once in the Supabase SQL editor.

-- One row per person, day and item ("nohut", or "menu" for the whole day),
-- with the device it was given from
create table public.ratings (
    user_id uuid not null default auth.uid() references auth.users on delete cascade,
    date date not null,
    item text not null check (item ~ '^[a-z0-9-]{1,80}$'),
    stars smallint not null check (stars between 1 and 5),
    updated_at timestamptz not null default now(),
    ip text,
    user_agent text,
    platform text,
    mobile boolean,
    app boolean,
    screen text,
    language text,
    timezone text,
    cores smallint,
    memory real,
    primary key (user_id, date, item)
);

-- The server sets the time and the IP address; the page can't fake them
create function public.ratings_stamp() returns trigger
language plpgsql set search_path = '' as $$
declare
    headers json := current_setting('request.headers', true)::json;
begin
    new.updated_at := now();
    new.ip := coalesce(headers ->> 'cf-connecting-ip', split_part(headers ->> 'x-forwarded-for', ',', 1));
    return new;
end;
$$;

create trigger ratings_stamp before insert or update on public.ratings
    for each row execute function public.ratings_stamp();

alter table public.ratings enable row level security;

-- Whether a day's ratings can still be changed. The page allows today's menu and the previous one;
-- the database doesn't know the menu, so it allows the last 10 days (Turkey time): enough for a long holiday
create function public.ratings_open(day date) returns boolean
language sql stable set search_path = '' as $$
    select day between (now() at time zone 'Europe/Istanbul')::date - 10 and (now() at time zone 'Europe/Istanbul')::date;
$$;

-- You see only your own ratings, and add, change or remove them only while the day is open
create policy "read own" on public.ratings for select to authenticated
    using (user_id = auth.uid());
create policy "add own" on public.ratings for insert to authenticated
    with check (user_id = auth.uid() and public.ratings_open(date));
create policy "change own" on public.ratings for update to authenticated
    using (user_id = auth.uid() and public.ratings_open(date))
    with check (user_id = auth.uid() and public.ratings_open(date));
create policy "remove own" on public.ratings for delete to authenticated
    using (user_id = auth.uid() and public.ratings_open(date));

grant select, insert, update, delete on public.ratings to authenticated;

-- Everyone's totals per day and item, without saying who rated what
create view public.rating_stats as
    select date, item, count(*)::int as count, sum(stars)::int as sum
    from public.ratings
    group by date, item;

grant select on public.rating_stats to anon, authenticated;
