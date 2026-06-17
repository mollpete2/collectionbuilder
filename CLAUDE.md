# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start dev server with nodemon + inspector on port 8080
                   # App runs at http://localhost:8080
```

There are no tests (`npm test` exits with an error).

## Architecture

**CollectionsBuilder** is a Node.js/Express application for managing, displaying, and exporting multilingual content collections (quotes, bible verses, structured text). It runs as a local server with a browser UI.

### Layer structure

```
routes/         → Express routers, one file per domain entity
services/       → Business logic + DB queries (wrapped better-sqlite3 calls)
views/pages/    → EJS page templates
views/partials/ → EJS partial components (popups, header, menus, etc.)
public/         → Static assets (JS, CSS, fonts, reveal.js, froala-editor)
db/             → SQLite database files
```

Every route handler calls service functions; services execute SQL directly via `better-sqlite3`. There is no ORM. Each service file opens its own database connection at module load time. `services/dbsqlite.js` exports additional shared DB helpers used by some services.

### Databases

Two SQLite files, opened via `better-sqlite3`:
- `db/collections.db` — main app data: collections, sections, section texts, authors, languages, customizing, styles
- `db/data.db` — Shout/sermon source data

### Section types (`stype`)

Sections stored in `collections_sections` have a type integer that drives rendering and export:

| stype | Meaning |
|-------|---------|
| 1 | Quote |
| 2 | Comment |
| 3 | Header |
| 4 | SubHeader |
| 5 | Title Main |
| 6 | Title Sub |
| 7 | Bible Verse |
| 8 | Images group |
| 9 | Texts group |
| 10 | Mixed group |
| 15 | Video |

### Export system

Routes in `collections_routes.js` handle three export formats:
- `/display/:id/:lang?` → HTML (EJS rendered)
- `/buildhtmlfolios/:id/:lang?` → Reveal.js presentation (folio view)
- `/buildword/:id/:lang?` → Word `.docx` via the `docx` library, assembled in `services/wordgenerator_services.js`
- PDF generation via `services/pdfmakegenerator.js` (pdfmake + html-to-pdfmake)

### Translation

Three translation backends, all in `services/`:
- `translate_services.js` — Google Cloud Translate API (credentials from `CREDENTIALS` env var)
- `deepl_services.js` — DeepL API
- `translate_services.js` also wraps LibreTranslate (self-hosted, no key needed)

### Customizing table

Runtime behavior is driven by `customizing` table rows (field/class pairs). `services/customizing_services.js` exposes `getFieldValue(field, class)` which falls back from a specific class name to `*` (global default).

### Environment

`.env` must exist with a `CREDENTIALS` key containing the Google Cloud service account JSON (stringified). See `.env` for the expected format.

### Key routes

- `GET /listcollections` — collection list
- `GET /createcollection`, `GET /updatecollection/:id` — collection form
- `GET /display/:id/:lang?/:notes?` — rendered HTML collection
- `GET /buildhtmlfolios/:id/:lang?` — folio/presentation view
- `GET /buildword/:id/:lang?` — Word export
- Section, section-text, shout-link, and bible-link CRUD are in their respective route files
