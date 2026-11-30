# GEM — General Effect Media

This package combines the current Expo mobile prototype with a first backend foundation for the GEM historical data archive.

## Project layout

- `mobile/` — current Expo app prototype (SDK 58 configuration).
- `server/` — Node.js + Express + PostgreSQL data service and admin import dashboard.

## What the data platform does now

- Creates relational tables for DCI/BOA organizations, people, productions, staff appointments, individual production credits, repertoire, competitions, results, source records, import batches and reviewable staged records.
- Accepts CSV and JSON imports into a staging queue.
- Validates required fields and basic season/score formats.
- Flags exact normalized-key duplicates for review rather than silently merging people.
- Lets an administrator approve or reject pending rows.
- Preserves source metadata and verification status.
- Exposes API endpoints for dashboard counts, import batches, staged records and admin actions.
- Includes an automated, allowlisted research worker. It checks robots.txt, uses a conservative request delay, stores page titles and short attributed excerpts, discovers same-domain links, and can use Tavily for search plus OpenAI for structured factual extraction into the review queue. Source permissions are configurable in the admin dashboard.

## Local server setup (Windows / VS Code)

1. Install Node.js 20+ and PostgreSQL.
2. Open a terminal in `server/`.
3. Copy `.env.example` to `.env`.
4. Create a PostgreSQL database named `gem`.
5. Set `DATABASE_URL` and a long random `ADMIN_API_KEY` in `.env`.
6. Run:

```bash
npm install
npm start
```

7. Open `http://localhost:3000`.
8. Paste the `ADMIN_API_KEY` into the dashboard to connect.

The first start creates the database schema. Do not expose the admin dashboard publicly without HTTPS, a strong key, and preferably proper user authentication/role controls. The API key is a development-stage admin gate, not the final production authentication system.

## Import order

Use the CSV templates in `server/templates/`:

1. `organizations.csv` and `people.csv`
2. `productions.csv` and `competitions.csv`
3. `appointments.csv`
4. `production_credits.csv` and `repertoire.csv`
5. `results.csv`

For every upload, choose its matching data type. Each upload creates a batch. Review pending rows before approving them. Productions must exist before production credits/repertoire; competitions must exist before results. Staff identity matching is deliberately conservative: people with identical normalized names are not automatically treated as the same real-world person beyond a normalized-name match; review identity before consolidating any person records.

## Historical scope

The schema has no arbitrary year cutoff. It can store records from the earliest documented season through current seasons. This package does **not** include a complete preloaded historical archive. Historical data must be obtained from authorized datasets, licensed feeds, source-approved exports, or manually verified records and then imported.

## Automated web research and source permissions

- DCI's published copyright policy expressly includes event results, score reports and recaps and says reuse requires express written permission. See https://www.dci.org/copyright_information/ . Keep `DCI_IMPORT_ENABLED=false` and `DCI_PERMISSION_CONFIRMED=false` until permission is obtained and documented.
- BOA/Music for All publishes copyright resources and a licensing agreement for certain scoresheets. Review the relevant terms and obtain any required authorization before automated collection or republication. See https://marching.musicforall.org/copyright/ and https://marching.musicforall.org/adjudication/ .
- The app can store factual credits entered from authorized sources, but music, photos, logos, show art, program scans and other protected creative material need separate rights review.
- No scraper, anti-bot bypass, or external polling is enabled in this version. `scheduler.js` is a safe adapter scaffold. A real connector should only be added after source-specific permission, rate limits, attribution, and allowed fields are documented.

## Current limitations

- The importer currently stages all eight record types and promotes them to the relational database after admin approval.
- Duplicate detection is an exact normalized-key flag, not AI/entity resolution. Similar names are not automatically merged.
- The API key is a temporary admin gate. Production needs proper account login, role-based authorization, audit logging and secret rotation.
- The Expo app is not yet connected to these APIs. The next integration step is to add a backend base URL and read-only endpoints for organization, show, person and result profiles, then implement account authentication.
- No complete historical dataset or automatic source adapters are bundled. The dashboard is the foundation for loading authorized historical exports and verifying them.

## Checks

```bash
npm run check
```

This checks JavaScript syntax only. Database migrations and end-to-end imports still need to be tested against a running PostgreSQL instance.
