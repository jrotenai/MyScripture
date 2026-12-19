-- Scripture group chat: one open room for everyone who is signed in.
-- Signed-in people can read every message, post as themselves and delete their own.
-- Messages cannot be edited. A trigger stamps the author and time and limits posting speed.

create table public.chat_messages (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name  text not null check (char_length(btrim(author_name)) between 1 and 24),
  author_color text check (author_color ~ '^#[0-9a-fA-F]{6}$'),
  body         text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at   timestamptz not null default now()
);
create index chat_messages_created_at on public.chat_messages (created_at desc);
create index chat_messages_user on public.chat_messages (user_id, created_at desc);

create function public.chat_messages_guard() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.user_id := (select auth.uid());
  new.created_at := now();
  if new.user_id is null then raise exception 'Sign in to post'; end if;
  if (select count(*) from public.chat_messages
      where user_id = new.user_id and created_at > now() - interval '1 minute') >= 8 then
    raise exception 'You are posting too quickly. Please wait a moment.';
  end if;
  return new;
end $$;
create trigger chat_messages_guard before insert on public.chat_messages
  for each row execute function public.chat_messages_guard();

alter table public.chat_messages enable row level security;
create policy "chat: signed-in people read"  on public.chat_messages for select to authenticated using (true);
create policy "chat: post as yourself"       on public.chat_messages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "chat: delete your own"        on public.chat_messages for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.chat_messages from anon;
grant select, insert, delete on public.chat_messages to authenticated;

-- live updates
alter publication supabase_realtime add table public.chat_messages;
