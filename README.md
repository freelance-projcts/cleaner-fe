# Sahaja Cleaning Service - website and staff portal

Frontend for **Sahaja Cleaning Service** (No. 70, Kuliyapitiya Road, Pannala, 037-2245241).
One Next.js app with two faces:

- **`/`** - the public website: scroll-animated landing page (services, how we work, contact).
- **`/login` + portal** - the staff portal on top of the `cleaner-be` API: employees, branches,
  users, roles & permissions, system configs and the signed-in user's profile.

Same stack and conventions as `wad-judging-fe`: Next.js 16 App Router, Ant Design 6,
TanStack Query 5, Tailwind CSS 4. Animations use [Motion](https://motion.dev) (`motion/react`).

## Run it locally

1. Start the backend first (see `../cleaner-be/README.md`). It listens on `http://localhost:3000`.
2. Then this app:

```bash
cp .env.example .env.local   # only needed if the backend isn't on localhost:3000
npm install
npm run dev                  # http://localhost:3001
```

Sign in at `http://localhost:3001/login` with the super admin the backend seed created
(`SEED_SUPER_ADMIN_EMAIL` / `SEED_SUPER_ADMIN_PASSWORD` in `cleaner-be/.env`).

| Script          | What it does                         |
| --------------- | ------------------------------------ |
| `npm run dev`   | Dev server on port 3001              |
| `npm run build` | Production build (type-checks too)   |
| `npm run start` | Serve the production build on 3001   |
| `npm run lint`  | ESLint                               |

> Node 20.17 works. Tailwind is pinned to 4.3.3 because 4.3.4+ needs Node 20.19 or newer;
> unpin it once Node is upgraded.

## How it talks to the backend

`next.config.ts` rewrites `/api/*` to `${BACKEND_ORIGIN}/api/*`. The browser only ever calls this
app's own origin, so the backend's http-only session cookie works without CORS. The token from
the login response is also kept in `localStorage` and sent as `Authorization: Bearer`, which the
backend accepts too.

`BACKEND_ORIGIN` is read at **build** time. On Netlify/Vercel, set it in the site's environment
variables to the deployed `cleaner-be` URL before building.

## Permissions in the UI

The backend decides access per permission key (`users.view`, `employees.create`, ...), and sends the
signed-in user's keys with `GET /api/profile`.

- `constants/route-access.ts` maps each portal route to the key it needs. The sidebar hides what
  you can't open and `AuthGate` redirects away from it.
- `usePermissions().can(key)` hides buttons (add, edit, delete, reset password, ...).
- The backend re-checks every request; the UI only avoids showing what would fail.

Edit a role's permissions under **Roles & Permissions**; users with that role get the change on
their next request. You can only grant permissions you hold yourself, and the super admin role
always has everything.

## Project layout

```
app/
  page.tsx                 public landing page
  (auth)/login             staff sign in
  (dashboard)/...          portal pages, wrapped in AuthGate + DashboardShell
components/
  landing/                 hero wipe, marquee, services bento, pinned process, manifesto, contact
  dashboard/               portal shell, overview
  employees/ branches/ users/ roles/ system-configs/ profile/   one feature + drawer/modal each
  common/                  brand mark, page header, query error
constants/                 brand, company details, landing content, routes, permissions
lib/api/                   typed fetch wrappers, one file per backend resource
lib/hooks/                 current user, permissions, branch/role options, debounce
```

## Content to confirm with the client

- **Logo:** `components/common/brand-mark.tsx` sets the red "S" tile and wordmark in type. Drop the
  official artwork into `public/` and swap it in when it's supplied.
- **Services and copy:** the service list, process steps and sector names in
  `constants/landing.ts` and `components/landing/*` are starting copy. Confirm them with Sahaja.
- **Photos:** free Pexels images ([license](https://www.pexels.com/license/)), hotlinked through
  `next/image` (only `images.pexels.com` is allowed in `next.config.ts`). Replace them with
  Sahaja's own photos when available: put files in `public/` and point `IMAGES` at them.
- **Company details:** address and phone live in `constants/company.ts`.

## Accessibility and motion

- Every scroll and entrance animation checks `prefers-reduced-motion`: the hero shows the clean
  photo straight away, the "how we work" steps become a plain list, the marquee stops and the
  manifesto renders as normal text.
- The public site follows the visitor's light/dark preference; the portal stays light.
- Antd's CSS sits in its own cascade layer (`@layer antd`, see `app/globals.css`) so Tailwind
  utilities win over antd's global resets.
