-- Item status (TO BUY, HAVE, COMPLETE…), editable from the item lists. Run once in Supabase → SQL Editor
-- on a database created before this column existed (schema.sql already has it for new setups).
alter table public.items add column status text not null default '' check (char_length(status) <= 60);
-- The BE 2027 import put the status in description: move it over.
update public.items set status = description, description = ''
where event_id in (select id from public.events where name = 'BE 2027');
