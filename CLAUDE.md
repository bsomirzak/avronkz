# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # next dev (http://localhost:3000)
npm run build    # next build — also validates generateStaticParams() for /products/[id] and /catalog/[slug]
npm run start    # serve built output
npm run lint     # eslint (flat config, eslint-config-next + typescript rules)
```

No test framework is configured.

## Stack notes that bite

- **Next.js 16.2.6 + React 19.2.4, App Router only.** `searchParams` and `params` in page/layout/metadata functions are `Promise<...>` — you must `await` them (see [app/page.tsx](app/page.tsx) and [app/products/[id]/page.tsx](app/products/%5Bid%5D/page.tsx)). AGENTS.md warns to consult `node_modules/next/dist/docs/` before writing Next code — that warning is real, not boilerplate.
- **Tailwind v4 via `@tailwindcss/postcss`**, not v3. There is no `tailwind.config.{js,ts}` — config lives in CSS. In practice the app uses **hand-written CSS in [app/globals.css](app/globals.css)** with CSS custom properties (`--navy`, `--ink`, etc.); Tailwind utilities are barely used. Match that style — extend `globals.css` rather than introducing utility-class soup.
- **TypeScript strict, path alias `@/*` → repo root** (see [tsconfig.json](tsconfig.json#L21-L24)). Import as `@/lib/products`, `@/components/Header`.

## Architecture

Russian-language storefront for AVRON (Almaty, KZ). No cart/checkout — purely a catalog with strong SEO. KZT currency, `lang="ru"`. Fonts: Geologica (headings, prices) and Golos Text (body), both with `cyrillic-ext` for Kazakh letters.

### Single source of truth: [lib/products.ts](lib/products.ts)

`PRODUCTS` and `CATEGORIES` arrays are hardcoded TypeScript constants. Everything downstream derives from them:
- The homepage grid ([app/page.tsx](app/page.tsx)) via `productsByCategory(catKey)`.
- The product detail pages ([app/products/[id]/page.tsx](app/products/%5Bid%5D/page.tsx)) via `generateStaticParams()` → one static page per product id.
- The sitemap ([app/sitemap.ts](app/sitemap.ts)) and JSON-LD ([lib/seo.ts](lib/seo.ts)).
- The icon shown on each card — `Product.icon` is an `IconName` literal that must match a branch in [components/ProductIcon.tsx](components/ProductIcon.tsx) (inline SVG, no image files). Adding a product with a new icon name requires adding both the `IconName` union member and the SVG case.

Adding/removing a product or category propagates automatically to the grid, routes, sitemap, and structured data — but you must rebuild for the static product pages to update.

Note: [app/data/](app/data/) contains raw product photos (Monitor, E-Book, …) that are **not currently wired into the app**. The catalog renders SVG icons via `ProductIcon`, not these assets.

### Site config & SEO

- [lib/site.ts](lib/site.ts) — canonical site metadata (name, URL, city, phone, social). `SITE.url` falls back to `https://avron.kz` but can be overridden with `NEXT_PUBLIC_SITE_URL` for previews.
- [lib/seo.ts](lib/seo.ts) — JSON-LD builders (`organizationJsonLd`, `websiteJsonLd`, `productJsonLd`, `breadcrumbJsonLd`). `jsonLdScript()` escapes `<` to prevent script-tag injection — always use it when emitting JSON-LD via `dangerouslySetInnerHTML`.
- Organization + WebSite JSON-LD are injected once in [app/layout.tsx](app/layout.tsx); Product + BreadcrumbList are injected per product page.
- Each category has its own landing page at `/catalog/<slug>` ([app/catalog/[slug]/page.tsx](app/catalog/%5Bslug%5D/page.tsx)). Its `slug`, H1, intro, comparison-table columns, SEO text and FAQ live on the `CATEGORIES` entry in `lib/products.ts`; `{minPrice}` in that copy is filled from live `/admin` prices. Link to categories via `categoryHref(key)`, never hand-built URLs.
- Legacy `/?cat=<key>` homepage URLs 308-redirect to the category page, keeping other query params (`gclid`, `utm_*`). They are still in Google's index and ads — keep the redirect.
- `Product.seoTitle` is the product page `<title>` phrased the way people search ("Интерактивная панель 65 дюймов …"); `name` stays the card label.

### Storefront design

- [app/globals.css](app/globals.css): storefront styles first, internal sections (/orders, /print, /chats, /stats, /admin) after the «Внутренние разделы» divider; both share the `:root` tokens. Navy and yellow come from the logo; yellow is an accent only, green is only for WhatsApp.
- The homepage and `/lp/paneli-65-75` open with `PanelPicker`: an SVG drawn in centimetres (1 unit = 1 cm), so panels and the 170 cm person are to scale. Sizes and room hints live in [lib/panels.ts](lib/panels.ts); a new diagonal needs a row there.
- Delivery terms and rates come from [lib/delivery.ts](lib/delivery.ts); the FAQ/SEO copy in `lib/products.ts`, the `/lp/paneli-65-75` FAQ and Merchant Center shipping settings repeat them and must match.
- WhatsApp links with a prefilled message and price labels come from [lib/order-link.ts](lib/order-link.ts).
- `public/brand/` holds cutouts and the horizontal logo derived from the originals in `public/products/`.

### Server vs client components

Server by default. On the storefront only four components are marked `"use client"`: [components/Header.tsx](components/Header.tsx) (mobile menu), [components/PanelPicker.tsx](components/PanelPicker.tsx), [components/Gallery.tsx](components/Gallery.tsx) and [components/OrderForm.tsx](components/OrderForm.tsx). Keep new interactivity contained to small leaf components — don't promote parents to client unnecessarily.

### Localization & formatting

All user-facing copy is Russian. Prices use `formatPrice()` from [lib/products.ts](lib/products.ts) (ru-RU locale, `₸` suffix, narrow-space separators). Pluralization uses `countLabel()` for Russian "товар / товара / товаров" forms — reuse it, don't reinvent.
