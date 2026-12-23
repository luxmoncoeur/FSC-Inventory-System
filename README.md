# FSC Inventory

Inventory system for the FAITH Student Council (FSC).
Currently used for **Bravevolution 2027 (BE 2027)**: the materials for each game, who provides them, and their status.

## What it does

- **Dashboard:** totals, out-of-stock items, and breakdowns by location and category.
- **Events:** each event (e.g. BE 2027) has its own items and a **to-do checklist**.
- **General inventory:** items the council keeps year-round, not tied to an event.
- **Items:** photo, location, quantity, category, description, notes and a **status** (TO REQUEST, TO BUY, HAVE, COMPLETE…). You can change the status straight from the list, without opening Edit.
- **Views:** list, grid, or large grid.
- **Search and filters:** search with ⌘K / Ctrl+K, filter by event, category, location and stock.
- **Login:** only council members with an account can see or edit anything.

## Project structure

```
fsc-inventory-system/
├── src/
│   ├── app/                     # pages (Next.js App Router)
│   │   ├── page.tsx             # dashboard
│   │   ├── actions.ts           # server actions: save/delete items and events, status, to-dos, login
│   │   ├── inventory/           # all items
│   │   ├── general/             # general (non-event) items
│   │   ├── events/              # event page, new, edit
│   │   ├── items/               # item page, new, edit
│   │   ├── login/
│   │   └── api/search/          # used by the ⌘K search
│   ├── components/              # UI pieces (InventoryView, TodoList, StatusSelect, forms…)
│   ├── lib/
│   │   ├── store.ts             # reads data from Supabase
│   │   ├── supabase.ts          # Supabase client (as the signed-in user)
│   │   └── filter.ts            # search, filters, pagination (+ filter.test.ts)
│   └── proxy.ts                 # redirects to /login when signed out
├── supabase/
│   ├── schema.sql               # tables, security rules, photo bucket (run first)
│   ├── seed.sql                 # BE 2027 materials (optional)
│   ├── todos.sql                # upgrade for older databases
│   └── status.sql               # upgrade for older databases
├── public/                      # logo and static files
└── .env.example                 # environment variables to fill in
```

## Setup

You need **Node.js 20.9+** and a free **[Supabase](https://supabase.com)** account.

### 1. Database (Supabase)

1. Create a new Supabase project.
2. Go to **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. *(Optional)* To load the BE 2027 materials, run [`supabase/seed.sql`](supabase/seed.sql) the same way. **Run it only once.** Each run adds another copy.
4. Go to **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up".
5. Go to **Authentication → Users → Add user** and create an account (email + password) for each council member.

> **Database made before the to-do and status features?** Run `supabase/todos.sql` and `supabase/status.sql` once each instead of `schema.sql`.

### 2. Code

```bash
git clone <repo-url>
cd fsc-inventory-system
npm install
cp .env.example .env.local
```

Fill in `.env.local` from Supabase **Project Settings → API Keys**:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### 3. Run

```bash
npm run dev                  # http://localhost:3000, sign in with an account from step 1.5
npm test                     # search/filter tests
npm run build && npm start   # production
```

> If `npm install` is blocked (e.g. on school Wi-Fi): `npm install --registry=https://registry.yarnpkg.com/`

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Turbopack) |
| UI | React 19 + React Compiler, [Tailwind CSS 4](https://tailwindcss.com) |
| Language | TypeScript |
| Database, login, photos | [Supabase](https://supabase.com) (Postgres, Auth, Storage) |
| Tests | Node's built-in test runner (`node --test`) |
