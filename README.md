<p align="center"><img src="docs/assets/hero-banner.svg" alt="MODAVÉ — Wear Your Style. Define Your Identity. B2C Fashion E-Commerce Platform" width="960" /></p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-141519?logo=react&amp;logoColor=ffffff" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-141519?logo=typescript&amp;logoColor=ffffff" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Express-4-141519?logo=express&amp;logoColor=ffffff" alt="Express 4" />
  <img src="https://img.shields.io/badge/MongoDB-local%20API%20tested-FE5116" alt="MongoDB: local API tested" />
</p>

<p align="center"><a href="https://modave-two.vercel.app">Live storefront</a> · <a href="https://github.com/ayushcmd/modave-ecommerce">Repository</a> · ClientHunt — Freelanthropy</p>

> **Deployment status:** The storefront is live. Customer accounts are implemented and tested against local MongoDB, but production account services await MongoDB Atlas and session-secret configuration. Collection cards are editorial previews; purchasing is not available.

## Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation Instructions](#installation-instructions)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Implemented Features](#implemented-features)
- [System Architecture](#system-architecture)
- [Customer Workflow](#customer-workflow)
- [API Documentation](#api-documentation)
- [Security Considerations](#security-considerations)
- [Responsive Design](#responsive-design)
- [Testing and Verification](#testing-and-verification)
- [Known Limitations](#known-limitations)
- [Team Members](#team-members)
- [Asset Attribution](#asset-attribution)
- [Repository Information](#repository-information)

## Project Overview

MODAVÉ is a B2C fashion project for shoppers exploring Men, Women, Kids and Accessories collections. Its visual identity pairs near-black surfaces with fiery orange gradients, subtle grain, bold white type, rounded containers and pill-shaped controls.

The current application provides an editorial homepage and a customer account foundation: registration, login, session restoration, profile updates and logout. The frontend calls real Express endpoints, and the backend stores users and sessions in MongoDB. Authentication is not mocked. The deployed storefront is available while hosted database configuration remains pending.

## Technology Stack

| Area | Technologies used | Purpose |
| --- | --- | --- |
| Frontend | React 19, TypeScript 5, Vite 6, React Router 7 | UI, compilation, development server and routing |
| Design | Tailwind CSS 4, CSS variables, Lucide React, WebGL2 | Styles, themes, icons and animated hero |
| State | React Context | Authentication and theme state |
| Backend | Node.js, Express 4, Zod 4, dotenv | HTTP API, validation and environment configuration |
| Data | MongoDB, Mongoose 9, connect-mongo 6 | User records and session persistence |
| Security | bcryptjs, express-session, Helmet, express-rate-limit | Password hashing, cookies, headers and request limiting |
| Development | npm workspaces, concurrently, tsx, ESLint, TypeScript | Dependency management, local processes and checks |
| Tests | Vitest 5, Supertest | API integration tests |
| Hosting | Vercel | Static storefront and Node.js API function |

Exact dependency resolutions are recorded in [package-lock.json](package-lock.json). Package manifests define the allowed version ranges.

## Prerequisites

Use the verified local baseline for a reproducible setup:

- **Node.js 24.14.0** and **npm 11.20.0** (or a compatible newer release).
- **MongoDB Community Server 8.2.5** for the verified local database setup; `mongod` must be on `PATH`.
- **Git** to clone the repository.
- **PowerShell 7** for the Windows commands below.
- A modern browser. WebGL2 enables the hero shader; the CSS gradient remains the fallback.
- A Vercel account and authenticated Vercel CLI only if deploying.

MongoDB is required for local account functionality and integration tests. Viewing the frontend alone does not provide working accounts.

## Installation Instructions

Run in PowerShell from a parent directory where `modave` does not already exist:

```powershell
git clone https://github.com/ayushcmd/modave-ecommerce.git modave
Set-Location modave
npm ci
```

The npm workspace install covers both `client` and `server`. For the existing development checkout, use `Set-Location C:\Projects\modave` instead of cloning again.

## Environment Configuration

Create the server environment file only if it does not already exist:

```powershell
if (-not (Test-Path server\.env)) {
  Copy-Item server\.env.example server\.env
}
```

[server/.env.example](server/.env.example) contains safe examples:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/modave
SESSION_SECRET=replace_with_secure_random_secret
SESSION_MAX_AGE_MS=86400000
CLIENT_ORIGIN=http://localhost:5173
```

Replace the placeholder secret before starting. Generate a random value locally, then paste it into `server/.env`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

| Variable | Use |
| --- | --- |
| `PORT` | Local Express listener port; defaults to `5000` |
| `NODE_ENV` | `development`, `test` or `production`; production enables Secure cookies and trusts one proxy hop |
| `MONGODB_URI` | Database connection used by Mongoose and the session store |
| `SESSION_SECRET` | Session signing secret; minimum 32 characters, no placeholder fallback |
| `SESSION_MAX_AGE_MS` | Cookie lifetime in milliseconds; defaults to one day |
| `CLIENT_ORIGIN` | Validated origin value; the current API uses same-origin requests, not a CORS allowlist |

The frontend requires no `VITE_*` environment variables. Only the theme preference is stored in localStorage. Never place secrets in frontend configuration or commit a real `.env` file.

On Vercel, configure `MONGODB_URI` and a newly generated `SESSION_SECRET` for Production, then redeploy. The API entry sets production mode and can derive `CLIENT_ORIGIN` from Vercel's `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL`. These are platform-provided values. Vercel cannot connect to the database on your PC through `127.0.0.1`.

## Database Setup

From the repository root, start a local MongoDB process in its own terminal:

```powershell
New-Item -ItemType Directory -Force .local-mongo | Out-Null
mongod --dbpath "$((Get-Location).Path)\.local-mongo" --port 27017 --bind_ip 127.0.0.1
```

Keep that terminal running. The API connects to `modave` using `server/.env` and checks the connection before listening. MongoDB creates the database and collections as data is written. There are no migration or seed scripts and no preloaded product records.

| User field | Stored value |
| --- | --- |
| `_id` | MongoDB identifier |
| `fullName` | Required trimmed name, maximum 80 characters |
| `email` | Required lowercase trimmed email with a unique index |
| `passwordHash` | bcrypt hash, excluded from ordinary queries |
| `phone` | Optional phone string |
| `address` | `line`, `city`, `state`, `pinCode`, `country` |
| `createdAt`, `updatedAt` | Mongoose timestamps |

Mongoose defines the email index in [User.ts](server/src/models/User.ts). The Vercel entry and tests await model initialization. `connect-mongo` stores server sessions separately with expiry handling. The local API tests have verified registration, saved profile data and authenticated requests against MongoDB. Production database connectivity has not been verified because Atlas setup is pending.

## Running the Application

With MongoDB running, open another PowerShell terminal in the repository root:

```powershell
npm run dev
```

| Service | Address |
| --- | --- |
| Storefront | `http://localhost:5173` |
| API | `http://127.0.0.1:5000/api` |
| Database health | `http://127.0.0.1:5000/api/health` |

Vite forwards `/api` to port 5000. Use the same frontend hostname throughout a session. If port 5173 is occupied, check the URL printed by Vite.

| Command | Effect |
| --- | --- |
| `npm ci` | Install locked workspace dependencies |
| `npm run dev` | Run client and server together |
| `npm run dev -w client` | Run the frontend only |
| `npm run dev -w server` | Run the API only |
| `npm run build` | Compile the backend and build the frontend |
| `npm run start -w server` | Start the compiled API after a build |
| `npm run lint` | Run ESLint on client and server source and API tests |
| `npm run typecheck` | Check both TypeScript workspaces |
| `npm test` | Run the isolated MongoDB API suite |
| `npm audit` | Query current dependency advisories |
| `vercel --prod` | Deploy using the root Vercel configuration |

The build emits `client/dist` and `server/dist`. Starting the compiled API does not serve the frontend. A conventional production host needs HTTPS and a same-origin reverse proxy. The Vercel configuration serves `client/dist`, routes `/api` to [api/index.ts](api/index.ts), and sends browser routes to `index.html`.

## Project Structure

```text
modave/
├── api/
│   └── index.ts                 # Vercel API entry and unavailable-service handling
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/              # Four local collection photographs
│   ├── src/
│   │   ├── components/          # Layout and HeroGrainient
│   │   ├── context/             # AuthContext and ThemeContext
│   │   ├── pages/               # Home, Auth and Profile
│   │   ├── services/api.ts      # Fetch client and CSRF handling
│   │   ├── styles/              # Design tokens and reference hero CSS
│   │   ├── App.tsx             # Routes and 404 view
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/assets/                 # Original documentation SVGs
├── server/
│   ├── src/
│   │   ├── models/User.ts
│   │   ├── app.ts               # Endpoints and Express middleware
│   │   ├── config.ts            # Environment validation
│   │   ├── server.ts            # Local database connection and listener
│   │   ├── session.d.ts
│   │   └── validators.ts
│   ├── tests/auth.test.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
├── .vercelignore
├── eslint.config.js
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

This tree shows tracked application files and documentation. Dependencies, build output, database files, local Vercel metadata and private configuration are excluded.

## Implemented Features

**Local API tested** means the feature passed the repository's integration tests with MongoDB. **Implemented UI** means the source exists and was inspected; it does not imply automated browser coverage. All account features still require production database configuration.

| Requirement | Status | Scope and evidence |
| --- | --- | --- |
| Registration and login | Local API tested | Real user creation, normalized emails, duplicate rejection, correct and incorrect credentials |
| Input validation | Implemented; API tested | Client form checks and strict server schemas; invalid registration rejected |
| Secure password handling | Local API tested | bcrypt with 12 rounds; 8–72 characters and a 72-byte registration limit; hash excluded from API responses |
| Profile management | Local API tested | Authenticated name, phone and address updates persist; email stays read-only |
| Logout | Local API tested | Session destruction; subsequent authenticated request rejected |
| Error handling | Implemented; partially tested | Form errors, network messages, JSON API errors and Vercel unavailable-service responses; not every failure path covered |
| Homepage and collection previews | Implemented UI; deployed | Local imagery for four categories, hero and brand story |
| Theme and mobile navigation | Implemented UI | Persistent theme preference and responsive menu; no automated interaction suite |
| Product catalogue | Not implemented | Editorial cards contain no inventory or purchasable products |
| Category filtering | Not implemented | Category controls scroll to previews; they do not filter products |
| Product search | Not implemented | No search API or search control |
| Product details | Not implemented | No product detail route |
| Size and colour selection | Not implemented | No product variants |
| Stock validation | Not implemented | No inventory model |
| Shopping cart | Not implemented | No cart state or API |
| Checkout | Not implemented | No checkout or payment integration |
| Order confirmation | Not implemented | No order creation flow |
| Order history | Not implemented | No order model or history page |

## System Architecture

<p align="center"><img src="docs/assets/architecture.svg" alt="React client to same-origin API, Express and MongoDB; local database tested, production Atlas pending" width="640" /></p>

The frontend shares authentication state through React Context and restores it through `/api/auth/me`. Express authorizes profile operations using the server-side session's user ID. Mongoose manages customer records; `connect-mongo` manages sessions. The Vercel function reuses an initialization promise within a warm instance.

## Customer Workflow

<p align="center"><img src="docs/assets/shopping-flow.svg" alt="Discover the homepage, explore collection previews, register or log in, edit profile and log out. Accounts require a database; checkout is not implemented." width="640" /></p>

| Browser route | Experience |
| --- | --- |
| `/` | Hero, category previews and brand story |
| `/register` | Account creation form |
| `/login` | Customer login form |
| `/profile` | Protected personal details and shipping address form |
| Other paths | Branded 404 view |

## API Documentation

All paths begin with `/api`. State-changing requests require the session cookie and `X-CSRF-Token`, including registration and login. Get a token from `/api/auth/csrf` first. Authentication responses return a new token after session regeneration.

| Method | Endpoint | Access | Request / response purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Database readiness, HTTP 200 or 503 |
| GET | `/auth/csrf` | Public session | Returns `data.csrfToken` |
| POST | `/auth/register` | CSRF protected | `fullName`, `email`, `password`, `confirmPassword`; returns user and token |
| POST | `/auth/login` | CSRF protected | `email`, `password`; returns user and token |
| POST | `/auth/logout` | Authenticated + CSRF | Destroys session and clears cookie |
| GET | `/auth/me` | Authenticated | Returns current public user |
| GET | `/users/profile` | Authenticated | Returns current profile |
| PATCH | `/users/profile` | Authenticated + CSRF | Accepts `fullName`, `phone` and all five `address` fields |

Successful data responses use `{ "ok": true, "data": ... }`. Failures use `{ "ok": false, "error": "..." }`, with field `details` on some validation failures. Health returns an `ok` flag. The API uses 201 for registration, 400 for validation, 401 for unauthenticated requests or invalid credentials, 403 for CSRF rejection, 409 for duplicate emails, 429 for authentication rate limits and 500 for handled server errors.

Without production credentials, the Vercel entry returns 503 for account services and health. `/api/auth/me` returns 401 in that state so the public storefront can load as a guest. A 401 from this endpoint alone does not prove database readiness.

## Security Considerations

- Passwords are hashed with bcrypt; plain passwords are not persisted or returned. Login uses a generic invalid-credentials response.
- Session cookies are HTTP-only and SameSite=Lax, expire explicitly and require Secure transport in production. Authentication regenerates the session ID; logout invalidates the stored session.
- Random per-session CSRF tokens protect state-changing requests. Authentication is limited to 20 attempts per 15-minute window per limiter key.
- Helmet, a 16 KB JSON body limit, strict Zod schemas and explicit profile fields reduce common API attack surfaces. Authorization uses the session's user ID, not a submitted ID.
- `.gitignore` excludes real environment files, dependencies, logs, database storage, private key extensions, generated output and Vercel metadata. `.vercelignore` excludes local secrets and database files from deployment uploads.

These are implemented controls, not a claim of a completed security audit. The rate limiter currently uses process memory, which does not provide a shared limit across Vercel instances. Configure deployment networking and database permissions before enabling public accounts.

## Responsive Design

The interface uses fluid type, a four-column collection grid that becomes two columns, and mobile navigation below 900 CSS pixels. The hero combines the adapted shader with a layered CSS mesh and SVG noise texture. Images are local and lazy-loaded.

Earlier browser checks inspected the layout at phone and tablet widths near 375 and 768 CSS pixels, plus a desktop view. No screenshot files are included here; the SVGs are documentation graphics, not application screenshots. Labels, visible focus outlines and CSS reduced-motion rules are present. The WebGL animation does not currently respond to the reduced-motion preference; full accessibility conformance has not been audited.

## Testing and Verification

Run from the repository root, with MongoDB listening on port 27017 for the API suite:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

The API suite uses the hardcoded isolated database `modave_test`, validates that database name and deletes test users before each test. It does not use the development database for its user cleanup. Test session documents may remain until their expiry. Never repoint this suite at customer data.

The four integration tests cover account creation, password hashing, email normalization, duplicate and invalid registration, successful and failed login, persistent authenticated requests, saved profile data, unauthorized profile access, rejection of extra user-ID fields, CSRF rejection and logout invalidation.

**Recorded verification on 11 December 2026:** lint, type checking and the production build passed; all four integration tests passed with local MongoDB. The dependency audit reported zero vulnerabilities at that time; this is a point-in-time result. Public deployment checks returned HTTP 200 for `/` and `/register`, 503 for `/api/health`, and 401 for `/api/auth/me`, consistent with pending production account configuration. These checks do not establish end-to-end browser authentication or production database readiness.

## Known Limitations

- Atlas and production session configuration are pending. The deployed account pages cannot complete registration, login or profile updates yet.
- Collections are static editorial previews. Product data, variants, stock, cart, checkout, payment processing and orders are absent.
- There is no email verification, password reset, social login or account deletion flow.
- Automated tests cover API scenarios only. Mobile menu interactions, theme persistence, full browser refresh behavior and every error path do not have automated browser coverage.
- Session expiry produces API errors; automatic client state clearing and navigation after every expired-session response are not fully implemented.
- The WebGL shader lacks reduced-motion handling, and production rate limiting is not shared across instances.
- The root TypeScript build covers `client/src` and `server/src`; the Vercel function is compiled by Vercel separately.
- There are no migrations, seed scripts, CI workflow or published performance measurements. No open-source license file is currently provided.

## Team Members

| Team Member | Position |
| --- | --- |
| Parveen Kumar | Team Leader |
| Ayush Raj | Team Member |
| Ayush Sharma | Team Member |
| Ranveer Raj | Team Member |

## Asset Attribution

The hero's shader, radial mesh, grain, theme tokens and animation were adapted from the owner's PortfolioStore99 reference, specifically `components/HeroGrainient.js` and `app/globals.css`. MODAVÉ's copies are [HeroGrainient.jsx](client/src/components/HeroGrainient.jsx) and [reference-hero.css](client/src/styles/reference-hero.css). The source reference was kept read-only.

The four photographs are stored in [client/public/images](client/public/images) and were sourced under the [Unsplash License](https://unsplash.com/license):

| Collection | Photographer | Source |
| --- | --- | --- |
| Men | Ethan Hasenfratz | [Portrait in a jacket](https://unsplash.com/photos/a-man-wearing-a-jacket-mgI2mkvUxEQ) |
| Women | Artem Artemov | [Fashion portrait](https://unsplash.com/photos/a-person-wearing-a-garment-6FRQpPxqF-o) |
| Kids | Yujia Tang | [Children by the sea](https://unsplash.com/photos/boy-in-white-t-shirt-and-blue-shorts-standing-on-seashore-during-daytime--CUg2tKMHV4) |
| Accessories | Mobina Ghazazani | [Black bag on yellow](https://unsplash.com/photos/a-black-leather-bag-on-a-yellow-background-lnbuoKz2GlM) |

The original documentation assets in `docs/assets` are self-contained SVGs with accessible titles and descriptions, no scripts and no external dependencies. They use the site's black and orange palette. Technology badges are served by Shields.io.

## Repository Information

| Item | Value |
| --- | --- |
| Project | MODAVÉ |
| Domain | B2C Fashion E-Commerce |
| Competition | ClientHunt — Freelanthropy |
| Repository | [ayushcmd/modave-ecommerce](https://github.com/ayushcmd/modave-ecommerce) |
| Main branch | `main` |
| Live storefront | [modave-two.vercel.app](https://modave-two.vercel.app) |

<p align="center"><img src="docs/assets/footer.svg" alt="MODAVÉ — Wear Your Style. Define Your Identity." width="960" /></p>
