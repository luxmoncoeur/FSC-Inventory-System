-- Event to-do checklist. Run once in Supabase → SQL Editor (already included in schema.sql for new setups).
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index todos_event_id_idx on public.todos (event_id);
alter table public.todos enable row level security;
create policy "members can do everything" on public.todos for all to authenticated using (true) with check (true);
