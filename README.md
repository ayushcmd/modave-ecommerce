# MODAVÉ

MODAVÉ is a fashion storefront with a responsive editorial homepage and secure customer accounts. The current release includes collection previews, registration, login, and profile management. It does not yet include a product catalogue or purchasing.

## Stack

- Client: React 19, Vite, TypeScript, React Router, Tailwind CSS, Lucide React, CSS and WebGL hero
- API: Node.js, Express, TypeScript, Zod, Helmet, Express rate limiting
- Data: MongoDB, Mongoose, MongoDB backed Express sessions
- Password hashing: bcrypt (12 rounds)

## Prerequisites

- Node.js 22 or later and npm
- MongoDB 8 or compatible MongoDB service
- Windows PowerShell for the commands below

## Install and run

```powershell
cd C:\Projects\modave
npm install
Copy-Item server\.env.example server\.env
```

Edit `server\.env` and replace `SESSION_SECRET` with a random secret of at least 32 characters. The local development file created with this project already contains a generated secret and is ignored by Git. A fresh secret can be generated with:

```powershell
[Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Start MongoDB at the URI in `server\.env` (default `mongodb://127.0.0.1:27017/modave`). For a local MongoDB binary:

```powershell
New-Item -ItemType Directory -Force .local-mongo | Out-Null
mongod --dbpath C:\Projects\modave\.local-mongo --port 27017 --bind_ip 127.0.0.1
```

In another PowerShell terminal:

```powershell
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` to `http://127.0.0.1:5000`. The API health endpoint is `http://127.0.0.1:5000/api/health`. Run `npm run build` for production bundles and `npm run start -w server` to start the compiled API. Production deployment needs an HTTPS reverse proxy that serves the client and API under the same origin, and `NODE_ENV=production`.

## Structure

- `client/src/components`: layout and reference inspired hero
- `client/src/pages`: home, account, and profile views
- `client/src/context`: authentication and theme state
- `client/src/services`: same origin API client
- `client/src/styles`: design tokens, responsive styles, extracted hero mesh and grain
- `server/src/models`: MongoDB user model
- `server/src/app.ts`: API, sessions, authentication, and security middleware
- `server/src/validators.ts`: strict request schemas
- `server/tests`: isolated API integration tests

## Features

- Responsive homepage with four editorial collection previews, mobile navigation, light and dark themes, and a reference inspired animated hero
- Customer registration and login with normalized emails and persistent MongoDB backed sessions
- Protected customer profile editing and logout
- Inline validation, loading and error states, accessible controls, reduced motion support, and branded 404 page

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Database health |
| GET | `/api/auth/csrf` | Session CSRF token |
| POST | `/api/auth/register` | Create customer account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Destroy session |
| GET | `/api/auth/me` | Restore current customer |
| GET | `/api/users/profile` | Read current profile |
| PATCH | `/api/users/profile` | Update current profile |

Responses use `{ "ok": true, "data": ... }` or `{ "ok": false, "error": ... }`. State changing requests must include `X-CSRF-Token` from `/api/auth/csrf` (or the refreshed token returned after sign in). The client API service handles this automatically.

## Security

The API uses HTTP only, SameSite=Lax session cookies; production cookies require HTTPS. Session IDs regenerate after authentication and are invalidated on logout. Sessions are stored in MongoDB. Every state changing API call requires a per session CSRF token. Authentication endpoints are rate limited. Requests have a 16 KB body limit, Helmet headers, strict Zod validation, and explicit profile update fields. Password hashes are excluded from normal Mongoose queries and never returned by the API. Login errors do not reveal whether an email exists. The server refuses missing or placeholder session secrets.

## Checks

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm audit
```

The test suite uses only `mongodb://127.0.0.1:27017/modave_test`, checks the database name before connecting, and deletes only test user records. Never point tests at a development or production database.

## Vercel deployment

The project includes `vercel.json` for the Vite storefront and `api/index.ts` for the API. Deploy from the repository root with `vercel --prod`. Browser routes fall back to `index.html`; API routes run in a Node.js function.

The storefront can deploy before the hosted database is available. Until production `MONGODB_URI` and `SESSION_SECRET` are configured, account operations return HTTP 503 and do not simulate authentication. Add a MongoDB Atlas URI and a newly generated random session secret to the Vercel production environment, then redeploy to enable accounts. Never use the local `127.0.0.1` MongoDB URI on Vercel.

## Current limits

The collection cards are previews. Search, shopping bags, checkout, payments, orders, and product browsing are not implemented. They are intentionally absent from navigation. The WebGL hero falls back to the CSS mesh when WebGL2 is unavailable.

## Visual and image attribution

The hero shader was adapted from the read only local reference `C:\Projects\5.Org-PortfolioStore99\PortfolioStore99\components\HeroGrainient.js`. The exact CSS radial mesh, gradient stops, grain overlay, theme tokens, and drift animation were adapted from that project's `app\globals.css`. MODAVÉ branding and customer content are original.

The collection photos are stored locally under `client/public/images` and used under the [Unsplash License](https://unsplash.com/license):

| Collection | Photographer | Source |
| --- | --- | --- |
| Men | Ethan Hasenfratz | [Photo](https://unsplash.com/photos/a-man-wearing-a-jacket-mgI2mkvUxEQ) |
| Women | Artem Artemov | [Photo](https://unsplash.com/photos/a-person-wearing-a-garment-6FRQpPxqF-o) |
| Kids | Yujia Tang | [Photo](https://unsplash.com/photos/boy-in-white-t-shirt-and-blue-shorts-standing-on-seashore-during-daytime--CUg2tKMHV4) |
| Accessories | Mobina Ghazazani | [Photo](https://unsplash.com/photos/a-black-leather-bag-on-a-yellow-background-lnbuoKz2GlM) |
