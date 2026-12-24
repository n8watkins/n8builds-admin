# HANDOFF - n8builds-admin

## Current state and open work (2026-12-03): start here

### What this is

The owner-only dashboard at https://admin.n8builds.dev (Next.js, GitHub sign-in).
It runs on Cloudflare Workers (DEPLOY.md): `admin.n8builds.dev` is a Workers custom domain in `wrangler.jsonc`, and https://n8builds-admin.nathancwatkins23.workers.dev answers too.
It left Vercel; the leftover Vercel files are still in the repo (see "Next").
It isn't listed publicly.
Setup details: `docs/SETUP.md`.

### State

- 2026-11-03: moved to Cloudflare Workers with OpenNext: the daily snapshot is a Cron Trigger, the data cache is in R2, `APP_ENV` replaces `VERCEL_ENV`, and the Releases page reads Worker deploys from the Cloudflare API.
- 2026-11-04: Upstash is gone. The counters, game and waitlist pages read n8builds-web's D1 databases read-only, and the daily snapshot is in the dashboard's own D1 database (docs/DATABASE.md).
- admin.n8builds.dev moved to the Worker in #40.
- The Newsletter page turns the n8builds newsletter on or off and shows Kit's side of it, over the `NEWSLETTER` service binding to n8builds-web's `NewsletterAdmin` entrypoint (#68). The switch has been on since 2026-12-03.
- The Announcements, Mailroom, Cloudflare usage (Workers and Workers AI against the plan's included amounts) and Apps (`docs/APP-STATS.md`) pages exist, and the Overview is a grid of section tiles.
- The Security page shows live Dependabot counts for the build repos.
- `GITHUB_TOKEN` (used for the GitHub data) expires on 2027-10-27, and `GITHUB_ORG_TOKEN` (`n8builds-admin billing`: Appturnity, Administration read-only, for the Actions minutes card) on 2027-10-28; renew both before then.
- CI (`.github/workflows/ci.yml`) runs lint, types, unit tests, both builds and the E2E specs on every PR (a push to `main` runs only lint, types, unit tests and the Cloudflare types check), without secrets. "CI result" is the check to require if the repo ever gets rulesets (private repos need GitHub Pro).

### Next

1. Delete the Vercel leftovers named in DEPLOY.md, "How admin.n8builds.dev moved over" (`vercel.json`, `.vercelignore`, `scripts/vercel-ignore-build.sh`, the `VERCEL` and `VERCEL_ENV` fallbacks).
2. Add the next apps to `APP_SOURCES` as they get an `AdminStats` entrypoint (`docs/APP-STATS.md`).

### Blocked on the owner

Nothing blocks the code.
The owner's open steps are in the local, gitignored `OWNER-TODO.md` in the main checkout (the repo is public, so it never goes in git); keep that file current instead of listing them here.

The cross-project backlog lives in n8builds-web: `PROJECT_BACKLOG.md`.
