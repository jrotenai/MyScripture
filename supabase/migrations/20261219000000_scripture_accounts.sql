-- Scripture: accounts, reader profiles and each profile's library.
-- Every row belongs to one signed-in user; row-level security lets people read and change
-- only their own rows. Deleting an account deletes its profiles and items (on delete cascade).

create table public.reader_profiles (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null check (char_length(id) between 1 and 40),
  name       text not null check (char_length(name) between 1 and 24),
  color      text check (color ~ '^#[0-9a-fA-F]{6}$'),
  photo      text check (photo is null or (photo like 'data:image/%' and char_length(photo) <= 150000)),
  sort       integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.library_items (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  profile_id text not null,
  item_id    text not null check (char_length(item_id) between 1 and 200),
  data       jsonb not null check (pg_column_size(data) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, profile_id, item_id),
  foreign key (user_id, profile_id) references public.reader_profiles (user_id, id) on delete cascade
);

-- a person can have at most 12 profiles
create function public.limit_reader_profiles() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.reader_profiles where user_id = new.user_id and id = new.id)
     and (select count(*) from public.reader_profiles where user_id = new.user_id) >= 12 then
    raise exception 'A maximum of 12 profiles per account';
  end if;
  return new;
end $$;
create trigger reader_profiles_limit before insert on public.reader_profiles
  for each row execute function public.limit_reader_profiles();

alter table public.reader_profiles enable row level security;
alter table public.library_items enable row level security;

create policy "own profiles: read"   on public.reader_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "own profiles: add"    on public.reader_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own profiles: change" on public.reader_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own profiles: remove" on public.reader_profiles for delete to authenticated using ((select auth.uid()) = user_id);

create policy "own items: read"   on public.library_items for select to authenticated using ((select auth.uid()) = user_id);
create policy "own items: add"    on public.library_items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own items: change" on public.library_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own items: remove" on public.library_items for delete to authenticated using ((select auth.uid()) = user_id);

-- nobody signed out can touch either table
revoke all on public.reader_profiles, public.library_items from anon;
grant select, insert, update, delete on public.reader_profiles, public.library_items to authenticated;
