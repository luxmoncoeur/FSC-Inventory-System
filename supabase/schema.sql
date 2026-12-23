-- FSC Inventory schema. Run once in Supabase → SQL Editor → New query → Run.

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  date date,
  description text not null default '' check (char_length(description) <= 300),
  image text,
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  category text not null default '' check (char_length(category) <= 60),
  location text not null check (char_length(location) between 1 and 100),
  quantity integer not null check (quantity between 0 and 1000000),
  description text not null default '' check (char_length(description) <= 160),
  notes text not null default '' check (char_length(notes) <= 2000),
  status text not null default '' check (char_length(status) <= 60),
  image text,
  -- Deleting an event keeps its items: they become General.
  event_id uuid references public.events (id) on delete set null,
  updated_at timestamptz not null default now()
);
create index items_event_id_idx on public.items (event_id);

-- Per-event to-do checklist; deleting an event deletes its to-dos.
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index todos_event_id_idx on public.todos (event_id);

-- Only signed-in users (council members) can read or change anything.
-- Turn OFF public sign-ups (Authentication → Sign In / Providers → "Allow new users to sign up")
-- so the only accounts are the ones you create.
alter table public.events enable row level security;
alter table public.items enable row level security;
alter table public.todos enable row level security;
create policy "members can do everything" on public.events for all to authenticated using (true) with check (true);
create policy "members can do everything" on public.items for all to authenticated using (true) with check (true);
create policy "members can do everything" on public.todos for all to authenticated using (true) with check (true);

-- Live updates between devices (Realtime follows the same policies as above).
alter publication supabase_realtime add table public.events, public.items, public.todos;

-- Photos: public-read bucket (file names are random UUIDs), only signed-in users can upload/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
create policy "members upload photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos');
create policy "members delete photos" on storage.objects for delete to authenticated using (bucket_id = 'photos');
