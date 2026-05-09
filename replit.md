# Gozy Travel

A premium travel booking search engine for flights and hotels worldwide — like Skyscanner meets Booking.com. Multi-language (EN/AR/TR/FR/DE/ES/RU/ZH), multi-currency, dark/light mode, SEO optimized, Framer Motion animations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/travel-booking run dev` — run the Next.js frontend (port from $PORT env)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend**: Next.js 15 App Router, React 19, Tailwind CSS v4, Framer Motion, Lucide icons, next-themes, shadcn/ui components
- **API**: Express 5
- **DB**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec → React Query hooks)
- **Build**: esbuild (CJS bundle for server)

## Where things live

- `artifacts/travel-booking/` — Next.js 15 frontend (App Router, `src/` layout)
  - `src/app/` — pages (home, /flights, /hotels, /destinations/[slug], /about, /contact)
  - `src/app/globals.css` — CSS theme (ocean-blue palette, Plus Jakarta Sans font)
  - `src/components/` — all UI components (Navbar, Footer, SearchBox, FlightCard, HotelCard, DestinationCard, FilterSidebar, etc.)
  - `src/contexts/LanguageContext.tsx` — EN/AR language support
  - `src/components/ui/` — shadcn/ui base components
- `artifacts/api-server/` — Express 5 REST API
  - `src/routes/` — flights, hotels, destinations, newsletter, health
- `lib/api-spec/openapi.yaml` — OpenAPI 3.0 contract (source of truth)
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks & Zod schemas

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks used throughout the frontend
- Next.js App Router with client components for interactive UI; server components export metadata for SEO
- `suppressHydrationWarning` on `<html>` to prevent next-themes dark mode SSR mismatch
- CSS theme in `src/app/globals.css` (not `src/index.css` which is the legacy Vite file, unused)
- All API calls go through the shared reverse proxy at `/api/*` → Express server on port 8080
- Hotels API supports `?lang=` query param to return locale-appropriate descriptions and names
- HomeClient uses direct `useQuery` fetch with locale for hotels (instead of generated hook) to pass `?lang=` param

## Product

- **Brand**: Gozy Travel / gozytravel.com
- **Email**: support@gozytravel.com
- **Social**: @gozytravel on TikTok, Snapchat, X, Instagram, YouTube
- **Home**: Hero search (flights/hotels tabs), popular destinations grid, why-choose-us features, testimonials marquee, trending hotels, newsletter signup
- **Flights** (`/flights`): Search results with filter sidebar (price, stops, airline, cabin, departure time)
- **Hotels** (`/hotels`): Search results with filter sidebar (price, star rating, amenities, rating)
- **Destinations** (`/destinations/[slug]`): Destination detail with highlights, climate, flight prices, CTAs
- **About & Contact**: Informational pages with contact form

## User preferences

- App name: Gozy Travel
- Domain: gozytravel.com
- Email: support@gozytravel.com
- Primary color: ocean blue (hsl(211, 90%, 45%))
- Font: Plus Jakarta Sans
- Affiliate-ready for Travelpayouts integration (Book Now / View Deal links)

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`
- Do NOT run `pnpm dev` at the workspace root — use `restart_workflow` or the Replit workflow panel
- `src/index.css` is the legacy Vite entry CSS and is NOT imported by Next.js — edit `src/app/globals.css` for theme changes
- Next.js app uses `process.env.NEXT_PUBLIC_*` (not `import.meta.env`)
- **Proxy redirect fix**: Next.js middleware generates `Location: http://localhost:21224/...` headers (internal port) in redirects. The middleware.ts wraps next-intl's middleware and converts these absolute redirects to relative paths so the browser stays on the proxy (port 80) and API calls continue working. Do NOT remove this wrapper.
- With `localePrefix: 'as-needed'`, visiting `/ar/...` URLs redirects to `/...` (no prefix, Arabic is default). This is correct behavior — canonical Arabic URLs have no locale prefix.

## Localization

- 8 languages: AR (default, RTL), EN, TR, FR, DE, ES, RU, ZH
- City name translations in `cityNames` namespace in each message file (12 destinations)
- Hotel names/descriptions served locale-aware from API with `?lang=` param
- `localePrefix: 'as-needed'` — Arabic at `/` (no prefix), others at `/en`, `/tr`, etc.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
