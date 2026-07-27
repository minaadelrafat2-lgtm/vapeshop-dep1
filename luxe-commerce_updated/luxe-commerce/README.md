# LUXE Commerce

A full-stack e-commerce + ERP-style storefront and admin dashboard, built with React, TypeScript, Vite, Tailwind CSS, and Supabase (Postgres, Auth, Row-Level Security).

## Stack

- **Frontend:** React 18, TypeScript, Vite, React Router 7, Tailwind CSS
- **Backend:** Supabase (Postgres, Auth, RLS policies, RPC functions)
- **Icons:** lucide-react

## Getting started

```bash
npm install
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npm run dev
```

## Available scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint
- `npm run typecheck` — run the TypeScript compiler with no emit

## Database

All schema, RLS policies, and RPC functions live in `supabase/migrations/`, applied in filename order. Apply them against a Supabase project using the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Project structure

```
src/
  components/{admin,auth,storefront,ui}/   UI components by domain
  context/                                 React context providers (auth, cart, wishlist, toast)
  hooks/                                   Data-fetching hooks
  lib/                                     Supabase client, auth helpers, utilities
  pages/{admin,storefront}/                Route-level pages
  types/                                   Shared TypeScript types
supabase/migrations/                       Database schema and policies
```
