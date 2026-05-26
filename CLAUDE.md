# HearSense Website

Solo-built bilingual (Polish default, English) marketing/showcase site for
HearSense — a wearable assistive device translating environmental sound into
captions, alerts, and haptics for deaf/hard-of-hearing users. For a science
competition (Explory/ISEF) and as a public portfolio.

## Stack (do not change)
- Astro 5 + Tailwind CSS. Static output. Deploy target: Cloudflare Pages.
- i18n: defaultLocale 'pl', locales ['pl','en'], prefixDefaultLocale: true.
  Routes are /pl/ and /en/.
- 3D via Google <model-viewer> web component, lazy-loaded.
- Zero unnecessary JS. NO React/Vue/Svelte. Vanilla + web components only.

## Conventions
- ALL UI copy lives in src/i18n/pl.json and src/i18n/en.json (flat dot keys).
  NEVER inline literal Polish or English strings in components — use t('key').
- hreflang tags are emitted ONLY by BaseLayout.astro, derived from
  src/i18n/routes.ts. Reciprocal + self-referential, x-default → pl.
- 3D models live in public/models/ (pre-optimized, ≤4MB). Never load raw files.
- public/experience/index.html is a verbatim external cinematic build — DO NOT
  edit or refactor it; only embed it via iframe.
- New routes need entries in routes.ts AND both pl.json and en.json.
- Reference docs for accurate copy are in ./reference/ — read them; synthesize,
  don't copy verbatim.

## Design
- Dark theme, teal/mint accent #2DD4BF, Inter font. Accessibility-first:
  focus-visible, WCAG AA contrast, prefers-reduced-motion support.

## Don't
- Don't add React/Vue/Svelte. Don't fetch third-party CDNs at runtime except
  the model-viewer and fonts. Don't touch public/experience/.

## Commands
- npm run dev      → dev server
- npm run build    → production build to dist/
- npm run preview  → preview the build
