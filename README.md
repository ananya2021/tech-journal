# Tech Journal

A personal public learning and knowledge-journaling platform built with Next.js (App Router), React, TypeScript, and Tailwind CSS.

## Local Development

```bash
npm install
npm run dev
```

## Environment variables

Copy `.env.example` to `.env.local` for local development. **Never commit `.env`, `.env.local`, or any `.env*` file (except `.env.example`) to git.**

| Variable | Visibility | Purpose | Where to set |
|---|---|---|---|
| `DATABASE_URL` | Server-only | Neon Postgres connection string. Use a non-production Neon branch locally and on Vercel Preview/Development, and your main Neon branch on Vercel Production. | `.env.local`, Vercel (**Production**, **Preview**, **Development**) |
| `OWNER_PASSWORD_HASH` | Server-only | Scrypt hash of the owner login password in the format `scrypt:<N>:<r>:<p>:<salt_base64url>:<hash_base64url>` (contains no `$` characters so it is safe in `.env` files). | `.env.local`, Vercel (**Production**, **Preview**, **Development**) |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical public base URL of the deployed site (falls back to `http://localhost:3000` locally). | `.env.local`, Vercel (**Production**, **Preview**, **Development**) |

### Generating `OWNER_PASSWORD_HASH`

Run the password hashing helper (reads via hidden prompt or stdin; never pass the password as an argument):

```bash
npm run hash-password
```

Copy the single printed `scrypt:...` line into `.env.local` and your Vercel project environment variables.
