-- Only the privileges the app needs (Supabase grants more by default; row-level security
-- does not cover TRUNCATE). Chat messages cannot be edited.
revoke all on public.chat_messages, public.reader_profiles, public.library_items from anon, authenticated;
grant select, insert, delete on public.chat_messages to authenticated;
grant select, insert, update, delete on public.reader_profiles, public.library_items to authenticated;
