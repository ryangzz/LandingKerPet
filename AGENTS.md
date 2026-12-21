# Project Overview

Kerpet (https://kerpet.com) is a Spanish-language landing page for a platform that connects pet owners in Monterrey, Nuevo León, with veterinary clinics, pet shops, pet hotels, training centers and shelters. Pet owners use the app for free; establishments pay a monthly plan (Chihuahua, Beagle, Husky).

Not to be confused with `kerpet-web` (the Laravel app) or `kerpet-app-v2`.

## Published Site and Deploy
- Netlify publishes **only `public/`** (`netlify.toml`, no build step). Anything outside `public/` (this file, `contexto.md`, `SEO-INstrucciones.md`, the `index*.html` backups) is private. Never put internal docs inside `public/`.
- Pages: `public/index.html` (home), `public/privacidad/index.html` (privacy notice) and `public/404.html` (`noindex`). `/privacy.html` redirects (301) to `/privacidad/`.
- No SPA fallback: unknown URLs return a real 404 with `public/404.html`.
- Canonical domain is `https://kerpet.com` (no `www`, set in Netlify). Every absolute URL uses it: canonical, `og:url`, `og:image`, JSON-LD, `sitemap.xml`, `robots.txt`.
- Asset URLs are root-absolute (`/assets/...`), so they work from any page depth, including the 404.
- Assets under `/assets/css/`, `/assets/js/`, `/assets/images/` and `/assets/fonts/` are cached for one year (`immutable`). Every reference carries `?v=AAAAMMDD`. When a file changes, bump its `?v=` in **every** page that uses it, or returning visitors keep the old copy for a year.
- Security headers and the CSP live in `netlify.toml`. Adding an external script, font or endpoint means adding its domain to the CSP. The CSP already allows Web3Forms (contact form) and GA4.
- `sitemap.xml` lists only real, indexable URLs (no anchors, no `noindex` pages) with a real `lastmod`.

## Audience and Goals
- Audiences: pet owners in Monterrey (free app) and pet businesses (paid plans).
- Primary goal: get establishments to contact Kerpet (WhatsApp, phone, contact form).

## Key Links and Contact
- WhatsApp: `https://wa.me/528123686540` (international format). Phone: `tel:+528123686540`, shown as 812 368 6540.
- Email: contacto@kerpet.com. Privacy: privacidad@kerpet.com.
- Social: facebook.com/kerpetOficial, instagram.com/kerpet_oficial, tiktok.com/@kerpetoficial.
- Contact form: Web3Forms (`access_key` in `public/index.html`).

## Editing Guardrails
- Keep Spanish copy tone: warm, direct, benefit-driven.
- Do not change phone number, email, prices or CTA links unless requested.
- Do not publish figures, claims or promises the owner has not confirmed (counters, "#1", "24 horas", "garantizado").
- Preserve section IDs and nav anchors (`#home`, `#about`, `#features`, `#services`, `#pricing`, `#faq`, `#contact`).
