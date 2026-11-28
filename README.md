# FreshCart E-commerce — Batch 30

Next.js 16 + React 19 + TypeScript e-commerce front end using the supplied Route E-commerce API.

## Requirements
- Node.js 20+ (Node.js 22 recommended)
- npm
- Network access for installing dependencies
- A valid backend account for authenticated commerce flows

## Setup
1. Extract this archive.
2. Install the locked dependencies:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env.local`.
4. Generate a private random value for `AUTH_SECRET` (do not use the placeholder).
5. Set `NEXT_PUBLIC_SITE_URL` to the app origin. For local development use `http://localhost:3000`.
6. Start the development server:
   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Verification commands
```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Environment variables
- `AUTH_SECRET`: required by the authentication/session configuration. Use a long, random, private value.
- `NEXT_PUBLIC_SITE_URL`: required for online checkout return URL generation. Use the deployed public origin in production.

Never commit or share `.env.local`. The archive intentionally contains placeholders only.

## Current QA status
- User-confirmed locally: Login/Logout and Cart add/update/remove/refresh persistence.
- Source-level API contract checks: 10/10 passed during the final handoff review.
- Still requires authenticated browser verification: Wishlist, address CRUD, Account Settings, cash checkout, online checkout and Stripe return, Orders, and desktop/mobile Figma comparison.
- Static lint/type/build could not be rerun in the isolated handoff environment because `npm ci` timed out and left incomplete dependencies. Run the verification commands above after a successful install.
