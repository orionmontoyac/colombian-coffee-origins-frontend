# TASKS.md — factory work list

The single source of state for the factory. Work top to bottom. A task is ticked only when **its verify command passes** and every checkpoint under it is ticked. Owners and file ownership come from `.claude/agents/*.md`; the planner may split tasks but never deletes checkpoints.

**Definition of Done (whole site)** — all must be true; `scripts/factory/is-done.sh` checks it (these are not checkboxes, the tasks below are):
- Every task below is ticked.
- `npm run verify` exits 0 (lint, typecheck, token check, build, SEO/AI checker, Playwright e2e + axe, Lighthouse CI on every page in `scripts/factory/pages.json`).
- Lighthouse mobile on every page: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.
- No "Lorem", "TODO", "TBD" visible on any page; every placeholder image is listed in `ASSETS.md`.
- Final reviewer report verdict PASS and final qa report all PASS.

Legend: `Owner` = agent · `Owns` = files only that agent may edit · `Verify` = command that must pass.

---

## Phase 0 — Kick-off (planner, alone)

- [x] **T0.1 Read and confirm the plan** · Owner: planner · Owns: TASKS.md, DECISIONS.md
  - [x] Read FACTORY.md, SPEC.md, DESIGN.md, ASSETS.md, AGENTS.md, current code under `src/`.
  - [x] Confirm `design/boards/*.dc.html` exist (Main, Lots, Lot, Producer, Shop); note any page without a board.
  - [x] Check whether `.claude/skills/impeccable/` exists; record the answer in DECISIONS.md (agents use it if present).
  - [x] Work on branch `factory/website` (created from `main` during setup; if missing, `git switch -c factory/website main`).
  - Verify: `test -f SPEC.md && test -f DESIGN.md && git rev-parse --abbrev-ref HEAD | grep -q factory/website`

## Phase 1 — Foundation (foundation-builder, alone, in order)

- [x] **T1.1 Tooling and scripts** · Owns: package.json, playwright.config.ts, lighthouserc.json, tests/e2e/smoke.spec.ts
  - [x] Install pinned dev deps: `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`; run `npx playwright install chromium`.
  - [x] npm scripts exist: `typecheck`, `lint`, `test:e2e`, `lhci`, `check:tokens`, `check:seo`, `verify`.
  - [x] Playwright projects: desktop 1440×900, Pixel 7, `x-country: CO` variant, `reducedMotion: 'reduce'` variant; `webServer` builds and starts on port 3100.
  - [x] `tests/e2e/smoke.spec.ts`: `/en` and `/es` return 200, one H1, no console errors.
  - Verify: `npm run lint && npm run typecheck && npm run build && npx playwright test tests/e2e/smoke.spec.ts`
- [x] **T1.2 Tokens from DESIGN.md** · Owns: src/app/globals.css, scripts/factory/check-tokens.mjs
  - [x] Every DESIGN.md color, radius, spacing and type token exists in `globals.css` under the same name (colors include the roasted line: roast, roast-dark, caramel, roast-surface, roast-line, roast-body, on-roast-body; add `roast-card #F3E6D8` to DESIGN.md through the planner).
  - [x] Type utilities: `font-display` Vollkorn, `font-sans` Fira Sans, `font-label` Ubuntu; text styles headline-xl/lg/md/sm, body-lg/md/sm, label-md, label-caps, nav-caps.
  - [x] Motion block placeholder at the end of `globals.css` (`/* motion */`), handed to the motion agent.
  - [x] `npm run check:tokens` fails on raw hex colors in `src/components/**` and `src/app/**/*.tsx` (data files allowed) and passes now (fix the existing `#5e3820` hovers with a `roast-hover` token).
  - Verify: `npm run check:tokens && npm run build`
- [x] **T1.3 Fonts to WOFF2** · Owns: src/fonts/**, src/app/[lang]/layout.tsx
  - [x] TTF → WOFF2, subset Latin + Latin-1, only the weights DESIGN.md uses; unused files removed.
  - [x] Total font bytes < 250 KB (`du -cb src/fonts/**/*.woff2`).
  - [x] No visual change on home at 1440 and 390 (screenshots before/after in `artifacts/screenshots/t1-3-*`).
  - Verify: `test $(find src/fonts -name '*.woff2' -exec cat {} + | wc -c) -lt 256000 && npm run build`
- [x] **T1.4 Shared components** · Owns: src/components/ui/**, src/components/home/site-header.tsx
  - [x] SubpageBanner, StatBox, Chip, TrustBadge, Button (5 variants), SectionHeader, LotCard, ProductCard (+BagMockup, RoastMeter with the bean icon), ProducerCard, CtaPanel, FilterBar shell, Breadcrumbs, PlaceholderImage, WhatsAppButton, SkipLink.
  - [x] Home page refactored to use LotCard, ProductCard, SectionHeader, CtaPanel with no visual change.
  - [x] Header: Cart button variant for shop pages; skip link to `#main`; mobile menu keyboard-accessible.
  - [x] Bean icon and pattern assets added from `design/assets/` (bean-brown.png, bean-white.png, beans-caramel.png).
  - Verify: `npm run lint && npm run typecheck && npm run build && npx playwright test tests/e2e/smoke.spec.ts`
- [x] **T1.5 Site constants, routes, data** · Owns: src/lib/site.ts, src/lib/routes.ts, src/data/**
  - [x] `site.ts` with name, base URL, locales, placeholder contacts (each listed in ASSETS.md).
  - [x] All SPEC.md §3 route keys plus `lotHref`, `producerHref`, `productHref`.
  - [x] Data: 6 example lots (the 3 existing + 3 from the Lots board), 3 producers (Luz Mery Higuita, Hernán Darío Restrepo, Jhon Jairo Úsuga) with slugs, 8 roasted products and 6 brands from the Shop board, prices in COP; every file headed "EXAMPLE DATA".
  - Verify: `npm run typecheck && npm run build`

- [x] **T1.6 Per-key dictionary files (enables parallel page work)** · Owner: foundation-builder · Owns: src/app/[lang]/dictionaries.ts, src/app/[lang]/dictionaries/**
  - [x] Each top-level dictionary key lives in its own pair of files `dictionaries/<key>/en.json` + `es.json` (or an equivalent layout); `getDictionary()` merges them and the `Dictionary` type is still inferred, with EN as the source of truth and ES checked to have the same shape.
  - [x] A new page key is added by creating its own folder only. No shared file needs editing, so parallel page builders never touch the same file.
  - [x] Home renders identically (same keys, same text).
  - Verify: `npm run typecheck && npm run build && npx playwright test tests/e2e/smoke.spec.ts`
- [x] **T1.7 Isolated build and test slots for parallel builders** · Owner: foundation-builder · Owns: next.config.ts, playwright.config.ts, .gitignore
  - [x] `next.config.ts` reads `distDir` from `NEXT_DIST_DIR` (default `.next`); `.gitignore` ignores `/.next-*/`.
  - [x] `playwright.config.ts` reads the port from `E2E_PORT` (default 3100) for baseURL, the webServer command and url, and writes output to `artifacts/playwright-<port>`, so four builders can each build and test at once.
  - Verify: `npm run build && npx playwright test tests/e2e/smoke.spec.ts && NEXT_DIST_DIR=.next-slot1 E2E_PORT=3101 npx playwright test tests/e2e/smoke.spec.ts`
- [x] **T1.8 Shared fixes from Phase 2 reports** · Owner: foundation-builder · Owns: src/proxy.ts, src/components/ui/**, src/components/home/site-header.tsx
  - [x] Unknown `/coffees/<code>`, `/producers/<slug>`, `/shop/<slug>` (and their ES paths) return HTTP 404 on the FIRST request. The proxy checks the data helpers, because `partialPrefetching` otherwise serves 200 + noindex on first hit.
  - [x] PlaceholderImage: move the `node:fs` ASSETS.md check out of the client import graph (dev-only server module) so client components can import `@/components/ui`.
  - [x] Header language switcher: accessible name starts with its visible text (axe `label-content-name-mismatch`). Then remove the per-spec axe exclusions in lots.spec.ts and lot.spec.ts.
  - [x] SubpageBanner: stat values don't wrap at 390 (e.g. "2.150 m").
  - [x] PlaceholderImage caption passes axe contrast (currently `text-muted` on `placeholder`); then remove the local override in src/components/producer/.
  - [x] SectionHeader takes an optional `id` (so sections can use aria-labelledby); SiteHeader/SubpageBanner `NavKey` gains the nav items used by sub-pages (e.g. forBuyers) so the active pill shows.
  - [x] StatBox gets a roasted variant (translucent white on dark roast with a kraft border, per the Shop board), driven by SubpageBanner `line="roasted"`; ProductCard gets an optional `vtName` (renders `data-vt-name`) and an optional bordered style, so the shop can drop its wrapper `<li>` hacks.
  - [x] Routing: the proxy also returns a first-hit 404 for unknown journal article slugs (EN and ES slugs differ); `src/app/[lang]/[...rest]/page.tsx` calls `notFound()` so unmatched URLs show the branded 404; `articleHref`/`articleAlternates` move from src/components/journal/articles.ts into src/lib/routes.ts (journal keeps a re-export).
  - Verify: `npm run lint && npm run typecheck && npm run build && npx playwright test tests/e2e/smoke.spec.ts tests/e2e/lots.spec.ts tests/e2e/lot.spec.ts`

- [x] **T1.9 Token cleanup and small shared follow-ups** · Owner: foundation-builder · Owns: src/components/ui/**, src/components/lots/**, src/components/lot/**, src/app/globals.css, tests/e2e/smoke.spec.ts
  - [x] Replace every `ink-soft` / `line-soft` use (ui/trust-badge, ui/lot-card, ui/placeholder-image, ui/product-card, lots/catalog, lot/decision-panel, lot/lot-sections) with DESIGN.md palette tokens; remove both from globals.css; `grep -r "ink-soft\|line-soft" src` is empty.
  - [x] LotCard gets an optional `producerHref` so home cards link to the producer page (catalog wiring in `src/app/[lang]/coffees/page.tsx` moved to T5.3).
  - [x] Confirm whether the `_rsc` 404 allowance in smoke.spec.ts is still needed; remove it if not.
  - Verify: `npm run lint && npm run typecheck && npm run check:tokens && npm run build && npx playwright test tests/e2e/smoke.spec.ts tests/e2e/home.spec.ts tests/e2e/lots.spec.ts tests/e2e/lot.spec.ts`

## Phase 2 — Pages (page-builder × up to 4 in parallel; each owns its route folder + dictionary key)

Each page task has these **standard checkpoints** in addition to its own:
`[ ] matches its board (or DESIGN.md sub-page pattern) at 1440 and 390, EN and ES` · `[ ] one H1, sub-page banner with exactly 3 stats` · `[ ] all copy in en.json and es.json under its own key` · `[ ] generateMetadata with title/description from SPEC §5 keywords` · `[ ] JSON-LD per SPEC §6` · `[ ] missing photos use PlaceholderImage + ASSETS.md row` · `[ ] check-seo-ai passes for the route` · `[ ] qa report PASS` · `[ ] renders `<main id="main">` (skip-link target)`

- [x] **T2.1 Green coffee lots catalog** `/coffees` · Owns: src/app/[lang]/coffees/page.tsx, src/components/lots/**, dict key `lotsPage`
  - [x] Filters (variety, process, altitude, score, availability, price) and sort work client-side and sync to the URL; filtered URLs canonical to `/coffees`.
  - [x] Empty state with reset; Load more; "Can't find what you need?" CTA → samples/contact.
  - [x] ItemList JSON-LD; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en/coffees,/es/cafes && npx playwright test tests/e2e/lots.spec.ts`
- [x] **T2.2 Lot detail** `/coffees/[code]` · Owns: src/app/[lang]/coffees/[code]/**, src/components/lot/**, dict key `lotPage`
  - [x] `generateStaticParams` for every lot × locale; unknown code → 404.
  - [x] Gallery, sticky decision panel (price USD/kg FOB or "price on request", min order, free sample, Request sample → `/samples?lot=CODE`), specs table, cup profile, producer block, "What we checked", "How buying works", "More from Urrao", CTA.
  - [x] Product + Offer JSON-LD (no Offer when price on request); BreadcrumbList; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en/coffees/urr-024,/es/cafes/urr-024 && npx playwright test tests/e2e/lot.spec.ts`
- [x] **T2.3 Producers directory + producer profile** · Owns: src/app/[lang]/producers/**, src/components/producer/**, dict keys `producersPage`, `producerPage`
  - [x] Directory grid; profile per Producer board (no avatar; in-page nav; story; green lots; roasted panel CO-only; farm gallery with map placeholder; CTA).
  - [x] Person + Place JSON-LD; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en/producers,/en/producers/luz-mery-higuita,/es/productores/luz-mery-higuita && npx playwright test tests/e2e/producers.spec.ts`
- [x] **T2.4 Roasted coffee shop + product detail + cart** · Owns: src/app/[lang]/shop/**, src/components/shop/**, dict keys `shopPage`, `productPage`, `cart`
  - [x] Shop page per Shop board (brown identity, bean pattern banner, perks, brands, filters, product grid with roast meter, coffee club, quiz card, delivery steps, sell band).
  - [x] Product page per SPEC §4.6 (roast date promise, grind selector, size, price/kg, shipping & returns).
  - [x] Cart drawer: add/remove/quantity, COP subtotal, free-shipping progress (threshold COP 150,000), persisted in localStorage, focus-trapped, WhatsApp checkout with prefilled order text; "online payment coming soon (PSE, Nequi, cards)".
  - [x] Non-CO visitors get the "ships inside Colombia only" page, HTTP 200, noindex.
  - [x] Product + Offer (COP, shipping details, return policy) JSON-LD; prices `COP 68,000` EN / `$68.000` ES; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /es/tienda --country CO && npx playwright test tests/e2e/shop.spec.ts`
- [x] **T2.5 For buyers + FAQ** `/for-buyers` · Owns: src/app/[lang]/for-buyers/**, src/components/buyers/**, dict key `buyersPage`
  - [x] 5 sourcing steps, trust levels, pricing (FOB, minimums, samples), export & logistics, FAQ (from ai-discoverability `faq` key), CTA.
  - [x] FAQPage JSON-LD; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en/for-buyers,/es/para-compradores`
- [x] **T2.6 Forms: samples, contact, sell with us** · Owns: src/app/[lang]/samples/**, src/app/[lang]/contact/**, src/app/[lang]/shop/sell/**, src/components/forms/**, src/lib/actions/**, dict key `forms`
  - [x] Server Actions with validation, honeypot, consent checkbox, success state, `// TODO(backend)` hand-off; `?lot=` prefill on samples.
  - [x] Accessible errors (`aria-describedby`, focus first error); WhatsApp + email on contact (placeholders).
  - [x] Standard checkpoints (JSON-LD: BreadcrumbList only).
  - Verify: `npm run build && npx playwright test tests/e2e/forms.spec.ts`
- [x] **T2.7 Regions + Urrao, Our story, Journal (3 articles), Legal, 404** · Owns: src/app/[lang]/regions/**, src/app/[lang]/our-story/**, src/app/[lang]/journal/**, src/app/[lang]/privacy/**, src/app/[lang]/terms/**, src/app/[lang]/not-found.tsx, dict keys `regionsPage`, `storyPage`, `journal`, `legal`, `notFound`
  - [x] Urrao page with facts table, harvest calendar, producers and lots from Urrao, map placeholder; Place JSON-LD.
  - [x] Journal: "What is Chiroso coffee?", "How to buy green coffee from Colombia", "Urrao, Antioquia: a coffee region guide" (EN + ES, 600–900 words each, Article JSON-LD, internal links to lots and producers; factual claims kept general or marked for owner review).
  - [x] Legal pages structured, marked "draft for legal review"; includes derecho de retracto and PQRS contact for the shop.
  - [x] Branded 404 with links to lots, shop and home; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en/regions/urrao,/en/journal,/en/our-story`
- [x] **T2.8 Home polish** · Owns: src/app/[lang]/page.tsx, src/components/home/** (except site-header), dict keys `hero`, `lines`, `farmers`, `lots`, `shop`, `producersBand`, `closing`
  - [x] Links from home cards go to the real lot, producer and product pages.
  - [x] Replace the interim `ink-soft` and `line-soft` tokens in home `sections.tsx` (none left there); the remaining uses in ui/, lots/ and lot/ moved to T1.9.
  - [x] Reconcile home-parity sizes with the Main board and DESIGN.md (LotCard radius 28px vs card 24px; SectionHeader xl 56px); the board wins, so DESIGN.md's `notch` row was updated by the planner.
  - [x] FAQ teaser (3 questions → For buyers) before the closing CTA; answer-first sentence in the hero subtitle.
  - [x] Matches the Main board at 1440 and 390; standard checkpoints.
  - Verify: `npm run build && node scripts/factory/check-seo-ai.mjs --only /en,/es`

## Phase 3 — Findability (content-seo and ai-discoverability in parallel)

- [x] **T3.1 SEO system** · Owner: content-seo · Owns: src/lib/seo/**, src/app/sitemap.ts, src/app/robots.ts, src/app/[lang]/opengraph-image.tsx, dict keys `meta`, `nav`, `footer`
  - [x] `buildMetadata` and JSON-LD builders used by every page (pages switched over via small tasks for their owners if needed).
  - [x] Titles 30–60 chars, descriptions 70–155 chars, unique per page and language; primary keyword placement per SPEC §5.
  - [x] Canonical + hreflang (`en`, `es`, `x-default`) on every page; `<html lang>` per locale.
  - [x] `sitemap.xml` lists every indexable URL in both languages with alternates; excludes filtered, success and `/md/` URLs.
  - [x] `robots.txt` allows search + AI crawlers (SPEC §7) and points to the sitemap.
  - [x] OG images 1200×630 (default + lot + product variants) with alt text.
  - [x] Internal links: lot ↔ producer ↔ region; descriptive anchor text; breadcrumbs on every sub-page.
  - [x] Organization + WebSite JSON-LD in the layout; sameAs placeholders listed in ASSETS.md.
  - [x] `nav` key gains a `forBuyers` item (EN/ES) and the header NAV_ITEMS shows it, so the For-buyers active pill works (NavKey already accepts it).
  - Verify: `npm run build && npm run check:seo && npm run lhci -- --collect.settings.onlyCategories=seo`
- [x] **T3.2 AI discoverability** · Owner: ai-discoverability · Owns: src/app/llms.txt/**, src/app/llms-full.txt/**, src/app/md/**, src/lib/ai/**, dict key `faq`, tests/e2e/facts.spec.ts
  - [x] `/llms.txt` in llmstxt.org format, generated from data, absolute links to Markdown pages.
  - [x] `/llms-full.txt` (< 200 KB) with source URL and updated date per section.
  - [x] `/md/{lang}/...` for home, for buyers, every lot, every producer, shop, Urrao; `rel="alternate" type="text/markdown"` + `rel="describedby"` links in those pages.
  - [x] Answer-first sentence + facts table on home, catalog, lots, producers, shop, Urrao.
  - [x] FAQ: 8–10 Q&A per language (+3 for home) feeding FAQPage JSON-LD.
  - [x] `src/lib/ai/facts.ts` canonical facts; `facts.spec.ts` asserts they match across `/llms.txt`, `/en`, `/es`.
  - [x] View-source contains lot names, prices and producer names (no client-only content for key facts).
  - Verify: `npm run build && npm run check:seo -- --ai && npx playwright test tests/e2e/facts.spec.ts`

## Phase 4 — Motion (motion agent)

- [x] **T4.1 Motion system + DESIGN.md rule update** · Owns: src/components/motion/**, the `/* motion */` block of globals.css
  - [x] Planner updates DESIGN.md motion rules (hero entrance, sub-page banner entrance, view transitions, restrained one-time section reveals, interaction states; all with reduced-motion fallback) and logs it in DECISIONS.md.
  - [x] Motion tokens (easings, 4 durations) in globals.css and DESIGN.md.
  - Verify: `npm run check:tokens && npm run build`
- [x] **T4.2 Opening effects and transitions**
  - [x] Home hero entrance sequence (title rise, giant word un-blur, slow photo scale) — H1 visible immediately (transform-only).
  - [x] Sub-page banner entrance on every sub-page.
  - [x] View transitions: lot card image → lot gallery; product bag → product page; crossfade elsewhere; feature-detected.
  - [x] `<Reveal>` on section headers and card grids only, once, 12px.
  - [x] Hover lift, press scale, chip crossfade, filter crossfade, cart drawer slide + focus trap, cart count bean pop, roast meter fill.
  - [x] `prefers-reduced-motion`: nothing moves (Playwright reduced-motion project passes).
  - [x] CLS < 0.05 and Performance ≥ 90 on home and a lot page after the change.
  - Verify: `npm run build && npx playwright test --project=reduced-motion && npm run lhci`

## Phase 5 — Quality gates (qa and reviewer, then fixes by owners)

- [x] **T5.1 Full QA pass** · Owner: qa · Owns: tests/e2e/**, artifacts/**
  - [x] Screenshots of every page in `pages.json` at 1440/390, EN/ES (and CO / non-CO for shop pages).
  - [x] axe: zero serious/critical; keyboard walk of header, filters, forms, cart.
  - [x] Cover what page specs skipped: shop cart flow on mobile (floating cart pill), axe on mobile and country-co projects for shop pages, first-hit 404 for unknown product slugs.
  - [x] All e2e specs green; report `artifacts/reports/qa-final.md` all PASS.
  - Verify: `npm run test:e2e`
- [x] **T5.3 Fix round** · Owner: planner (assigns fixes to owners)
  - [x] Every P0/P1 from T5.1 fixed and re-verified.
  - [x] Home mobile Performance ≥ 90 (now 0.94–0.96 after AVIF; was 85 /en, 86 /es): LCP is about 4.1 s on the hero photo with about 810 ms render delay; the top opportunity is unused JS (about 300 ms). Not caused by motion (A/B tested). Owner: page-builder (home) + foundation (image/fonts/JS).
  - [x] Regressions seen in the T4.2 full run (681 passed / 58 failed / 49 skipped), diagnosed by qa in T5.1: lot-card link `aria-label="Variety, CODE"` label-content-name-mismatch (lots, lot and producer axe tests); home JSON-LD missing FAQPage after the T3.1 switch; content.spec expects 2 table rows on Urrao but T3.2's facts table adds more; the unknown-lot 404 still emits JSON-LD; axe on /es/tienda/vender (one project) and the producers index (mobile).
  - [x] shop.spec.ts: the non-CO tests assert the `X-Robots-Tag: noindex, follow` header (the proxy sets it now) instead of a noindex meta tag (page-builder, shop files).
  - [x] Shop banner breadcrumbs pass axe color-contrast on the new CSS bean pattern (`.shop-banner-pattern`, from the owner's edit): raise the text contrast or add a scrim (foundation-builder, ui/subpage-banner + breadcrumbs).
  - [x] T3.1 audit items: the EN product title shows the Spanish name ("Café …") (data, foundation); producer profiles link to /regions/urrao (page-builder); the home hero alt text names the place (page-builder, home); footer links have real hrefs (content-seo audit).
  - [x] Lots catalog cards link the producer: in `src/app/[lang]/coffees/page.tsx` `toItem`, pass `producerHref={lot.producerSlug ? producerHref(lang, lot.producerSlug) : undefined}` (page-builder, T2.1 files).
  - [x] Shop product card: fix the `label-content-name-mismatch` (Add button accessible name must start with its visible text), then remove the axe exclusion in shop.spec.ts (page-builder, shop files).
  - [x] Forms show their result after a submit without JavaScript (with cacheComponents/PPR the POST to a static page returns no HTML): redirect-based fallback (e.g. `?sent=1` / `?error=` with a dynamic segment) in src/lib/actions + src/components/forms, owned by page-builder (T2.6 files).
  - [x] Lighthouse mobile LCP ≤ 3.2 s on photo-hero pages (owner 2026-12-11 relaxed from 2.5 s; performance score ≥ 90 still required) (2026-12-10 later: 3.0-3.1 s after font deferral, see DECISIONS; was 2026-12-10 verify: /es 3.6 s, /en 3.6–4.3 s, /en/coffees/urr-024 3.4 s, /en/producers/luz-mery-higuita 3.6 s; same numbers on 2026-11-17 20:07, so not from Phase 6). LCP is the hero/banner photo: check `priority`/`fetchPriority`, `sizes`, AVIF size, render-blocking CSS/fonts. Owner: page-builder (home, lot, producer) + foundation-builder (shared image/fonts).
  - [x] /en/coffees CLS < 0.05 (now 0.093, cause "Web font loaded": FiraSans Regular/SemiBold, Ubuntu Medium). Owner: foundation-builder (fonts, globals.css fallbacks).
  - Verify: `bash scripts/factory/is-done.sh`

## Phase 6 — Brand: Buena Taza (owner request, 2026-12-10)

Owner-provided facts (not placeholders anymore): name **Buena Taza** · domain **https://buenataza.co** · email **contacto@buenataza.co** · phone/WhatsApp **+573217837227** (display `+57 321 783 7227`). Logo source: `public/brand/logo-source.png` (1023×1023 RGBA, extracted from the owner's `Image Layer.svg`; cup with Andes mountains + steam).

- [x] **T6.1 Brand constants and logo** · Owner: foundation-builder · Owns: src/lib/site.ts, src/components/ui/**, src/components/home/site-header.tsx, src/components/home/sections.tsx (LogoMark only), public/brand/**, src/app/favicon.ico, src/app/icon.png, src/app/apple-icon.png, ASSETS.md (rows), DECISIONS.md (append)
  - [x] `site.name = "Buena Taza"`; `baseUrl` default `https://buenataza.co` (env still overrides; dev/test scripts keep localhost); `contact.email` and `pqrsEmail` = `contacto@buenataza.co`; `whatsappNumber` `+573217837227`, `whatsappDisplay` `+57 321 783 7227`; remove their PLACEHOLDER comments.
  - [x] Optimized logo files in `public/brand/` (trimmed transparent PNG/WebP at sizes the header and footer use; keep total small), one shared `Logo` component in `src/components/ui/` replacing both `LogoMark`s (header + footer) with alt/aria "Buena Taza".
  - [x] Favicon + `icon.png` + `apple-icon.png` generated from the logo (Next 16 file conventions; read node_modules/next/dist/docs).
  - [x] ASSETS.md: mark name, email, WhatsApp, domain, logo rows as provided.
  - Verify: `npm run check:tokens && npm run build && grep -q "Buena Taza" src/lib/site.ts && ! grep -rn "yourdomain\|3000000000" src/lib/site.ts`
- [x] **T6.2 Brand copy, SEO and AI facts** · Owner: content-seo (dict keys + src/lib/seo/** + OG images), then ai-discoverability (src/lib/ai/**, llms*.txt, md) · after T6.1
  - [x] Every hard-coded "Colombian Coffee Origins" in `src/**` (dictionaries, journal content, OG images, metadata, JSON-LD) reads "Buena Taza" or uses `site.name`; footer email shows `contacto@buenataza.co` from `site.contact` (no bracket placeholder).
  - [x] Organization JSON-LD: `logo` points to the new logo file, `url` = base URL, `contactPoint` has email and telephone `+573217837227`.
  - [x] SPEC.md brand line already updated by owner; llms.txt / llms-full.txt / facts use the new name and contact.
  - Verify: `npm run build && ! grep -rn "Colombian Coffee Origins\|yourdomain" src && npm run check:seo -- --ai && npx playwright test tests/e2e/facts.spec.ts`
- [x] **T6.3 Brand QA** · Owner: qa · after T6.2
  - [x] Screenshots of header, footer, contact page at 1440/390 EN/ES show the logo and new contact; axe clean; existing specs that assert the old name/placeholders are updated.
  - Verify: `npm run test:e2e`
