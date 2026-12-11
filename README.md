<p align="center"><img src="docs/assets/hero-banner.svg" alt="MODAVÉ — Wear Your Style. Define Your Identity." width="960" /></p>

## Team Members

| Team Member | Position |
| --- | --- |
| Parveen Kumar | Team Leader |
| Ayush Raj | Team Member |
| Ayush Sharma | Team Member |
| Ranveer Raj | Team Member |

## Project Deliverables

- **Live Website:** [MODAVÉ](https://modave-two.vercel.app)
- **Source Code:** [GitHub Repository](https://github.com/ayushcmd/modave-ecommerce)
- **Marketing Poster:** [View Marketing Poster](https://drive.google.com/drive/folders/1Biz9jfENApunUNuaDj76fBRUU6M__oAU)
- **Freelance Project Proposal:** [View Project Proposal (PDF)](docs/MODAVE_Freelance_Project_Proposal.pdf)

The proposal outlines proposed work. Implemented functionality and current limitations are documented below. Personal contact details have been removed from the public PDF.

## Project Overview

MODAVÉ is a B2C fashion project developed for **ClientHunt — Freelanthropy**, serving Men, Women, Kids and Accessories shoppers. Its visual identity uses a black-and-orange textured gradient, bold typography and rounded controls.

The application includes an editorial storefront and customer registration, login and profile management backed by an Express API and MongoDB. Account functionality has been tested locally. The [live storefront](https://modave-two.vercel.app) is deployed on Vercel; production account services await hosted database and session configuration. Collection cards link to a browseable sample catalogue with search, category filters and product detail pages. A shopping bag supports quantity changes, removal and totals; checkout and order placement are not implemented.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript 5, Vite 6, React Router 7, React Context |
| Styling | Tailwind CSS 4, CSS variables, Lucide React, WebGL2 hero |
| Backend | Node.js, Express 4, Zod 4, dotenv |
| Database and sessions | MongoDB, Mongoose 9, express-session, connect-mongo 6 |
| Security | bcryptjs, Helmet, express-rate-limit, session CSRF tokens |
| Development and tests | npm workspaces, concurrently, tsx, ESLint, Vitest 5, Supertest |
| Deployment | Vercel static hosting and Node.js API function |

Dependency versions are locked in [package-lock.json](package-lock.json).

## Prerequisites

- Node.js **24.14.0** and npm **11.20.0** are the verified development baseline.
- MongoDB Community Server **8.2.5** was used locally; make `mongod` available on `PATH`.
- Git and PowerShell 7 for the Windows commands below.
- A modern browser; WebGL2 enables the animated hero, with a CSS gradient fallback.

MongoDB is required for account functionality and integration tests. Vercel CLI authentication is required only for deployment.

## Installation Instructions

Run from a directory where a `modave` folder does not already exist:

```powershell
git clone https://github.com/ayushcmd/modave-ecommerce.git modave
Set-Location modave
npm ci
```

This installs both npm workspaces. For the existing checkout, use `Set-Location C:\Projects\modave` instead of cloning again.

## Environment Configuration

Create the local server configuration without overwriting an existing file:

```powershell
if (-not (Test-Path server\.env)) {
  Copy-Item server\.env.example server\.env
}
```

The [example environment file](server/.env.example) contains:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/modave
SESSION_SECRET=replace_with_secure_random_secret
SESSION_MAX_AGE_MS=86400000
CLIENT_ORIGIN=http://localhost:5173
```

Generate a random secret, then replace the placeholder in `server/.env`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

`PORT` sets the local API port. `MONGODB_URI` connects both user and session storage. `SESSION_SECRET` must contain at least 32 characters; missing or placeholder secrets are rejected. `SESSION_MAX_AGE_MS` sets cookie lifetime, and `NODE_ENV=production` enables Secure cookies. `CLIENT_ORIGIN` is validated, while requests use the same-origin API proxy.

The frontend requires no environment variables. Keep real `.env` files out of Git and never place backend secrets in `VITE_*` variables.

For Vercel accounts, configure a hosted `MONGODB_URI` and a new `SESSION_SECRET` in the production environment, then redeploy. The function sets production mode and can derive `CLIENT_ORIGIN` from Vercel's supplied deployment URL. A local `127.0.0.1` database cannot serve the deployed application.

## Database Setup

From the repository root, start MongoDB in its own PowerShell terminal:

```powershell
New-Item -ItemType Directory -Force .local-mongo | Out-Null
mongod --dbpath "$((Get-Location).Path)\.local-mongo" --port 27017 --bind_ip 127.0.0.1
```

Keep this process running. The local API connects to the `modave` database and checks the connection before listening. Collections are created as data is written; no migration or seed commands are implemented.

The [User model](server/src/models/User.ts) stores `_id`, `fullName`, normalized unique `email`, `passwordHash`, `phone`, `address`, `createdAt` and `updatedAt`. Address fields are `line`, `city`, `state`, `pinCode` and `country`. Password hashes are excluded from normal queries and public responses. `connect-mongo` stores expiring sessions in a separate collection.

Local integration tests verified account creation, authenticated requests and persisted profile updates. Production database connectivity remains unverified pending Atlas configuration.

## Running the Application

With MongoDB running, open another terminal in the repository root:

```powershell
npm run dev
```

- Storefront: `http://localhost:5173`
- API: `http://127.0.0.1:5000/api`
- Database health: `http://127.0.0.1:5000/api/health`

Vite proxies `/api` to port 5000. If port 5173 is occupied, use the URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run frontend and backend together |
| `npm run dev -w client` | Run the frontend only |
| `npm run dev -w server` | Run the API only |
| `npm run build` | Build both workspaces |
| `npm run start -w server` | Start the compiled API after building |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check both TypeScript workspaces |
| `npm test` | Run the MongoDB API integration suite |
| `node --test client/tests/catalogue.test.mjs client/tests/cart.test.mjs` | Run sample catalogue, variant and shopping bag tests (Node 24) |
| `vercel --prod` | Deploy from the root using `vercel.json` |

Build output is written to `client/dist` and `server/dist`. The compiled API does not serve the frontend; Vercel serves the client separately and routes `/api` to `api/index.ts`. Other production hosting needs HTTPS and a same-origin reverse proxy.

Tests require MongoDB on port 27017 and use only the isolated `modave_test` database. They delete test user records before each test. Do not repoint the suite at development or customer data.

## Project Structure

```text
modave/
├── api/index.ts                 # Vercel API entry
├── client/
│   ├── public/                  # Favicon, collection photos and unused legacy SVGs
│   ├── src/
│   │   ├── components/          # Layout and hero
│   │   ├── context/             # Authentication, theme and shopping bag
│   │   ├── data/                # Sample products, variant and shopping bag helpers
│   │   ├── pages/               # Home, catalogue, bag, authentication and profile
│   │   ├── services/api.ts      # API client and CSRF handling
│   │   ├── styles/              # Design tokens and hero styles
│   │   ├── App.tsx              # Routes and 404 view
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/assets/hero-banner.svg
├── server/
│   ├── src/
│   │   ├── models/User.ts
│   │   ├── app.ts               # API endpoints and middleware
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

Generated files, dependencies, private environments and local database storage are excluded from this tree.

## Implemented Features

| Feature | Current implementation |
| --- | --- |
| Storefront | Responsive homepage, four collection links, brand story and branded 404 |
| Catalogue | Eight sample products across Men, Women, Kids and Accessories, category filtering and search |
| Product details | INR prices, descriptions, stock photography across all four categories, colour/size combinations and sample stock checks |
| Shopping bag | Add valid size/colour selections, edit quantities, remove items, display subtotal and total, enforce sample stock limits and restore the bag on refresh in the same browser tab |
| Navigation and theme | Category section links, mobile menu and persistent light/dark preference |
| Registration and login | Real API integration, normalized emails, duplicate prevention and session restoration |
| Input validation | Client form checks and strict server schemas, including password confirmation |
| Password security | bcrypt with 12 rounds; registration enforces 8–72 characters and a 72-byte maximum |
| Profile management | Protected name, phone and shipping address updates; email is read-only |
| Logout | Server session destruction and cookie clearing |
| API protection | CSRF tokens, HTTP-only cookies, authentication rate limits, Helmet and a 16 KB JSON body limit |
| Error handling | Form feedback, loading states, network errors and unavailable-service responses |

The browser routes are `/`, `/products`, `/products/:productId`, `/cart`, `/register`, `/login` and `/profile`. The API provides health, CSRF, registration, login, logout, current-user and profile endpoints. Profile authorization uses the session's user ID.

On 11 December 2026, lint, type checking and the production build passed, and ten local API integration tests passed. Browser checks also verified signup, login, refresh persistence, profile updates, logout and expired-session handling. See the [verification report](docs/verification.md) for scope and remaining limits. This is local verification, not confirmation of production account availability.

The hero adapts the owner's PortfolioStore99 shader and styles. Collection photographs are used under the [Unsplash License](https://unsplash.com/license): [Ethan Hasenfratz](https://unsplash.com/photos/a-man-wearing-a-jacket-mgI2mkvUxEQ), [Artem Artemov](https://unsplash.com/photos/a-person-wearing-a-garment-6FRQpPxqF-o), [Yujia Tang](https://unsplash.com/photos/boy-in-white-t-shirt-and-blue-shorts-standing-on-seashore-during-daytime--CUg2tKMHV4) and [Mobina Ghazazani](https://unsplash.com/photos/a-black-leather-bag-on-a-yellow-background-lnbuoKz2GlM).

Accessory product imagery uses representative stock photographs under the [Pexels License](https://www.pexels.com/license/), not photographs of verified MODAVÉ inventory: [Black bag](https://www.pexels.com/photo/stylish-black-leather-crossbody-bag-on-hay-32498610/), [Tan bag](https://www.pexels.com/photo/bag-with-belt-on-white-background-22432989/), [Black sunglasses](https://www.pexels.com/photo/grayscale-photo-of-a-sunglasses-on-a-white-surface-8360305/), [Tortoiseshell sunglasses](https://www.pexels.com/photo/stylish-tortoiseshell-sunglasses-on-beige-background-29538708/). Photos are served by the Pexels CDN and require an internet connection; all catalogue variant images now use stock photography. Prices and stock remain sample data.

Men's product imagery uses representative Pexels stock photography (not verified MODAVÉ inventory): [Black tee](https://www.pexels.com/photo/a-black-shirt-hanging-on-the-wall-8532638/), [White tee](https://www.pexels.com/photo/white-t-shirt-hanging-on-a-rack-11671964/), [Olive overshirt](https://www.pexels.com/photo/man-walking-in-olive-over-over-shirt-16166719/), [Beige overshirt](https://www.pexels.com/photo/person-in-brown-button-up-long-sleeve-shirt-7745318/). The tee colours are Black and White to reflect the photographs. Overshirt images illustrate the style and colour rather than guaranteeing identical garment construction.

Women's product imagery uses representative [Pexels](https://www.pexels.com/license/) fashion photography: [Sand blazer (Mizuno K)](https://www.pexels.com/photo/woman-wearing-clothes-12911882/), [Black blazer (cottonbro studio)](https://www.pexels.com/photo/photo-of-woman-wearing-black-blazer-3917671/), [Black dress](https://www.pexels.com/photo/a-woman-in-a-black-dress-7466265/), [Rust dress](https://www.pexels.com/photo/portrait-of-beautiful-woman-wearing-red-elegant-dress-12569274/). These are style and colour references, not verified photographs of identical garments or actual MODAVÉ inventory.

Kids' imagery uses representative Pexels stock photography: [Green hoodie](https://www.pexels.com/photo/boy-walking-on-road-1858058/), [Lavender hoodie](https://www.pexels.com/photo/young-girl-in-lavender-hoodie-with-cat-print-35804457/), [Blue jogging pants](https://www.pexels.com/photo/a-boy-in-blue-hoodie-jacket-and-blue-jogging-pants-6093535/), [Beige casual pants](https://www.pexels.com/photo/a-young-boy-in-white-long-sleeves-sitting-on-the-bed-8654764/). Colour labels and the casual pants description reflect these references. Photographs illustrate clothing styles, not verified inventory or endorsement by the models. All eight catalogue products now use externally hosted representative photographs; actual delivery and availability remain unverified sample data.

## Known Limitations

- **Production accounts:** Hosted MongoDB and session configuration are pending. Registration, login and profile updates are not operational on the deployed storefront. The Vercel API returns 503 for unavailable account services and health; guest session restoration returns 401.
- **Shopping functionality:** The catalogue uses typed sample data in `client/src/data/catalogue.ts`, not MongoDB. Stock is illustrative, not persistent inventory. The shopping bag uses browser sessionStorage for non-sensitive product IDs, colours, sizes and quantities; it persists on refresh and navigation in the same tab, not across devices or after the browser session ends. It is not account-specific or backed by the database. Checkout, payments, order confirmation and order history are not implemented. Catalogue and bag work without account services.
- **Catalogue verification:** Catalogue, variant and shopping bag tests are provided but have not been executed in this branch review. The earlier verification report applies to authentication and the original storefront only.
- **Account lifecycle:** Email verification, password reset, social login and account deletion are absent.
- **Coverage and accessibility:** Automated tests cover API scenarios; browser flows were checked manually through automation but have no committed browser test suite. Reduced motion uses the CSS hero fallback; accessibility has not been fully audited.
- **Production hardening:** Rate limits use process memory and are not shared across Vercel instances. The root TypeScript build covers the workspaces; Vercel compiles the API entry separately.
