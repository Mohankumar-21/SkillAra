# SkillAra Admin Panel

> Platform-operator app. For how the three SkillAra apps fit together, see the
> [workspace README](../README.md).

React frontend for **platform super administrators** — create and manage organizations, organization types, platform roles, and ownership transfers.

> **Note:** Organization owners and org admins use the **client app** at `{subdomain}.localhost:5173/admin`, not this panel. This app runs on plain `localhost:5174` only (tenant subdomains are redirected away).

## Who uses this app

| User | URL | Capabilities |
|------|-----|--------------|
| Super admin | `http://localhost:5174` | Tenants, org types, platform roles, ownership approvals |

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Requires **SkillAra_server** running on port **5000**.

Open **http://localhost:5174/login** and sign in with the super-admin credentials from server `.env` (`DEFAULT_SUPER_ADMIN_EMAIL` / `DEFAULT_SUPER_ADMIN_PASSWORD`).

## Environment

```env
VITE_ROOT_DOMAIN=skillara.com
VITE_API_URL=
```

| Variable | Description |
|----------|-------------|
| `VITE_ROOT_DOMAIN` | Production root domain for URL helpers |
| `VITE_API_URL` | Leave **empty** in dev — Vite proxies `/api` → `localhost:5000` |

## Features

### Organizations

- List, search, activate/deactivate tenants
- **Create organization** — 6-step wizard:
  1. Organization info (name, **org type** from API, contact, locale)
  2. Subdomain availability check
  3. Branding (logo, colors, welcome message)
  4. Subscription plan (from `/api/plans`)
  5. Organization owner account
  6. Review & submit
- Edit tenant (plan, branding, status)

### Platform master data

- **Organization types** — `/organization-types` (CRUD via super-admin API)
- **Platform roles & permissions** — `/roles` (embedded on super-admin catalog)

### Course catalog oversight

`/courses` is the only screen in the product that reads courses **without** a tenant
filter. It exists so platform staff can see what every organization is publishing and
take a course down when it violates policy.

- Cross-tenant listing with search, status, and blocked/allowed filters
- Headline counts: total, published, drafts, archived, blocked
- **Unpublish** — forces a course back to `DRAFT` in its tenant
- **Block** — requires a reason, hides the course from learners immediately, and
  prevents the instructor re-publishing it. The reason is shown to the instructor.

Backed by `/api/superadmin/courses`, which is `requireSuperadmin` on every route —
that guard is the only thing bounding the cross-tenant scope.

Blocking is deliberately separate from `status`: it does not overwrite the
instructor's own draft/published intent, so unblocking restores what they had.

### Operations

- Ownership transfer request review
- Dashboard (summary; more analytics planned)
- `/moderation` — reported-content queue (currently mock data, not yet API-backed)

All dropdowns for **org types** and **plans** in the create-tenant flow load from the API — no hardcoded option lists.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server on port **5174** |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | oxlint |

## Auth

- Super-admin login via `/api/superadmin/auth/login` (MFA when enabled)
- Access token in memory; refresh via httpOnly cookie
- `SuperAdminHostGuard` blocks tenant subdomain access — use plain `localhost`

## Source layout

```
src/
├── api/                    # Axios client, admin API helpers
├── components/
│   ├── create-tenant/      # Wizard steps, validation
│   ├── roles/              # Permission matrix
│   └── ui/
├── context/AuthContext.jsx
├── pages/                  # Tenants, Courses, OrganizationTypes, RolesPermissions, …
└── utils/
```

Shared tenant-admin UI components also exist under `src/pages/tenant/` for reuse patterns; **live org admin** runs in `SkillAra_client`.

## Local development tips

1. Start server → start admin panel → login at `localhost:5174`
2. Create a tenant with a subdomain (e.g. `acmebootcamp`)
3. Open the **client** at `http://acmebootcamp.localhost:5173/login` for the organization owner

## Related docs

- [Root README](../README.md)
- [SkillAra_client README](../SkillAra_client/README.md) — organization admin UI
- [SkillAra_server README](../SkillAra_server/README.md) — API reference
- [docs/DEVELOPMENT.md](../docs/DEVELOPMENT.md)

## License

Private — add a license before open-sourcing if needed.
