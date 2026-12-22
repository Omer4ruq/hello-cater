# Start here (handoff, 2026-12-22)

**Audience:** whoever picks this project up next, human or AI agent, on a fresh machine. Read this file first, then the docs it points to.

## What this is

**Evently BD** (placeholder brand, repo `hello-cater`): a *managed* marketplace for catering and event services in Bangladesh. It is not a vendor directory. A customer submits one brief, the platform shortlists verified partners, collects written quotes, combines them into one proposal, takes payment, coordinates delivery and pays partners out.

Four surfaces: public marketplace, customer dashboard, partner back-office, admin operations console. Stack: Next.js 16 (App Router, a newer version than most training data, see `AGENTS.md`), React canary, Tailwind v4, Supabase (Postgres + auth + storage, RLS everywhere), Playwright, Vitest. Money is integer poisha, double-entry ledger.

## Where everything is written down

| Question | File |
|---|---|
| What the product does, user flows | [BUSINESS-FLOW.md](BUSINESS-FLOW.md), [../README.md](../README.md) |
| How the code is organised | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Tables, RLS, migrations | [DATABASE.md](DATABASE.md), `supabase/migrations/` |
| What was planned vs built | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) |
| **Visual and interaction rules (read before any UI work)** | [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) |
| UI redesign: what was done, open decisions, gotchas | [plans/ui-redesign.md](plans/ui-redesign.md) |
| Running locally, demo logins | [LOCAL-DEVELOPMENT.md](LOCAL-DEVELOPMENT.md) |
| Deploy, payments, security, ops | DEPLOYMENT, PAYMENTS, SECURITY, OPERATIONS, PRODUCTION-CHECKLIST, TROUBLESHOOTING (all in `docs/`) |

## Timeline

- 2026-10-30: first commit; redesign foundation (Airbnb-like look: white, greys, one berry accent `#9b1c45`, Figtree, photo-led, motion on every state change).
- 2026-11-03: redesign finished on every page; connected a real Supabase test project, fixed the bugs that exposed; one demo login per partner.
- 2026-11-03 (committed 2026-12-22): two fixes found by `scripts/check-dashboards.mjs`:
  - **Sidebar icons are passed as names** (`icon: 'FileText'`) from server layouts to the client `AppShell`, which maps them via `NAV_ICONS`. To add a sidebar icon, add it to `NAV_ICONS` in `src/components/app/app-shell.tsx`.
  - **Public reads use `createPublicSupabase()`** (anonymous, no cookies) so marketing pages can render statically. Use `createServerSupabase()` only when the signed-in user matters.
  - File downloads and CSV exports use a plain `<a>`, not `<Link>` (they are API routes, not pages).
- 2026-12-21: dependency security fixes.

## Where we stopped / next steps

1. Redesign is **done in code**. Not yet checked: email templates (no preview route) and invoice print preview.
2. Open owner decisions (details in `plans/ui-redesign.md`): real brand name (`src/config/brand.ts` + `brand.*` in `system_settings`), real photography for `public/img/photos/`, whether to build an event-operations tool for event companies (a separate product, not in scope).
3. Not built yet for launch: real payment provider (SSLCommerz is stubbed behind `PAYMENT_PROVIDER=manual`), real email provider, production Supabase project, Sentry. See `PRODUCTION-CHECKLIST.md`.

## New machine setup

```bash
git clone https://github.com/Omer4ruq/hello-cater.git && cd hello-cater
npm install
cp .env.example .env.local   # then paste the real values (kept outside git, see below)
npm run dev                  # http://localhost:3000
npm run verify               # lint + typecheck + unit tests + build
```

Secrets are **not** in git. `.env.local` needs: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`. You can get them again from the Supabase dashboard (Project settings → API, and → Database for the connection string). The site runs without them on built-in content, but sign-in and dashboards need them.

Demo logins (after `supabase/seed_demo.sql`): see the table in LOCAL-DEVELOPMENT.md; password `DemoPassword2026!`.
