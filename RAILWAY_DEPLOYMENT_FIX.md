# GEM deployment layout — keep the API and research agent separate

This package restores the Node.js API under `server/` and keeps the free local research agent in `research-agent/`.

## GitHub repository layout

- `server/package.json` — Railway Node.js API entry point
- `server/src/server.js` — API server
- `server/src/` — importer, scheduler, research modules
- `server/public/` — Data Manager interface
- `server/migrations/` — PostgreSQL schema
- `research-agent/` — Windows-only local Python research client
- `searxng/` and `research-agent-docker-compose.yml` — optional local SearXNG setup

## Railway settings

For the existing Railway API service:
- Source repository: this combined repository
- Root Directory: `/server`
- Build command: leave Railway's Node install/build detection, or use `npm install`
- Start command: `npm start` (package.json starts `src/server.js`)

Do NOT set Railway's Root Directory to `/research-agent`, `/`, or `/server/research-agent`.
Do NOT replace the `server/` folder with the Python research agent.

## Deploy

1. Replace the contents of your GitHub repository with this package while preserving the folder structure.
2. Commit and push.
3. Confirm Railway Root Directory is `/server`.
4. Redeploy the API service.

## Local research agent

Run `research-agent/` on your Windows PC separately. It searches and extracts information locally and submits records to the Railway API. The agent is not the API and should not be deployed as the Railway Node service.

Keep `GEM_DCI_PERMISSION_CONFIRMED=false` unless you have written permission from DCI covering the intended collection and reuse of its official results, score reports and recaps.
