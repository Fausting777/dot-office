# Dot Office

A responsive dashboard for verified AI-assisted work: team desks, project statuses, milestones and a timeline. Browser refreshes the latest snapshot every 5 seconds. Old or missing reports are marked as stale; the dashboard never invents progress.

This repository contains the reusable application, not the original private office's data, service credentials or integrations. It starts with an empty dashboard and does not automatically connect to any AI service.

## Run locally or deploy

Requires Node.js 20+ and a Cloudflare account for deployment.

1. Copy `wrangler.example.jsonc` to `wrangler.jsonc`.
2. Run `npx wrangler d1 create dot-office`; insert the returned database ID in the config.
3. For local development, create `.dev.vars` with `PUBLISH_TOKEN=<your own random secret>`; never commit it.
4. Apply migrations with `npx wrangler d1 migrations apply dot-office --local`.
5. Start with `npx wrangler dev`. Run automated tests with `npm test`.
6. For deployment, use `npx wrangler d1 migrations apply dot-office --remote`, `npx wrangler secret put PUBLISH_TOKEN`, and `npx wrangler deploy`.

**Privacy:** The example Worker protects writes with the publisher secret, but GET routes are public by default. Before storing genuine private task information, place the whole application behind an authenticated access gateway (such as Cloudflare Access), including both API routes and any alternate Worker domains. Do not publish private reports to an unauthenticated deployment. The original owner-only instance remains separate.

## Publisher API

`GET /api/snapshot` reads the last saved report. `POST /api/snapshot` replaces it; supply `Authorization: Bearer <PUBLISH_TOKEN>` and JSON content type. The server assigns the timestamp. Publish only verified observations, using `unknown` when status cannot be established.

Example JSON (fictional):

```json
{
  "mode": "working",
  "focus": "Testing the sample project",
  "pc": "unknown",
  "team": [{"name":"Assistant","role":"Development","state":"working","detail":"Running tests"}],
  "projects": [{"id":"sample","name":"Sample project","state":"working","detail":"Testing","tasks":[{"title":"Build","detail":"Build verified","state":"done","time":"2026-01-01T10:00:00Z"}]}]
}
```

Allowed states: working, monitoring, done, idle, blocked, planned, unknown.

## Service marks

The ChatGPT and Claude avatars use their public site icons from [ChatGPT](https://chatgpt.com/) and [Claude](https://claude.com/). The Gemini avatar uses the [Gemini icon from Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Google_Gemini_icon_2025.svg), derived from Google's product artwork. The marks identify the respective services, belong to their respective owners, and are not the Dot Office logo or a claim of endorsement. The break and thinking animations are decorative representations of reported statuses, not service-provided activity.

## GitHub Pages frontend

Run `node scripts/build-pages.mjs`, publish `docs/` from the default branch, and open the Pages URL with `#backend=https%3A%2F%2FYOUR-PRIVATE-SITE.chatgpt.site` (or enter that address manually). The frontend only renders private reports in memory after the owner signs in to the backend and explicitly permits that session in the new tab. Keep the private tab open while viewing live reports. The bridge uses a per-session random nonce and validates both sender origin and window; no access token, reports or credentials are stored in the repository or GitHub Pages.

The backend must be owner-authenticated at the hosting gateway. In the portable Worker, set `PAGES_ORIGIN` to the exact HTTPS GitHub Pages origin only after the backend has that authentication. The bridge is disabled when the variable is missing. Do not enable it for an unauthenticated deployment. The hosted private office has its own fixed allowed origin.
