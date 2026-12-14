# FSC Inventory — FAITH Student Council

General inventory with events (e.g. Bravevolution). Dashboard → event cards → each event's items. Items can also be General (no event).
Photos, location, quantity, description, notes, ⌘K / Ctrl+K search, filters, pagination.

## Run

```bash
npm install          # if registry.npmjs.org is blocked (e.g. school wifi): npm install --registry=https://registry.yarnpkg.com/
npm run dev          # http://localhost:3000
npm test             # search/filter/pagination tests
npm run build && npm start   # production
```

## Data

Events and items are stored in `data/db.json`, photos in `data/uploads/` (created on first save). Back up the `data/` folder.
Needs a normal Node server (not serverless): there is no database. There is also no login — anyone who can open the site can edit.
