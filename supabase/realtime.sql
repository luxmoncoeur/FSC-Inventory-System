-- Live updates between devices. Run once in Supabase → SQL Editor (already included in schema.sql for new setups).
alter publication supabase_realtime add table public.events, public.items, public.todos;
