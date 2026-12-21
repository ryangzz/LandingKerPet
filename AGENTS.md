# Project Overview

Kerpet (https://kerpet.com) is a Spanish-language landing page for a platform that connects pet owners in Monterrey, Nuevo León, with veterinary clinics, pet shops, pet hotels, training centers and shelters. Pet owners use the app for free; establishments pay a monthly plan (Chihuahua, Beagle, Husky).

Not to be confused with `kerpet-web` (the Laravel app) or `kerpet-app-v2`.

## Published Site and Deploy
- Netlify publishes **only `public/`** (`netlify.toml`, no build step). Anything outside `public/` (this file, `contexto.md`, `SEO-INstrucciones.md`, the `index*.html` backups) is private. Never put internal docs inside `public/`.
- Pages: `public/index.html` (home), `public/privacidad/index.html` (privacy notice), `public/gracias/index.html` (thank-you page after the contact form, `noindex`, not in the sitemap) and `public/404.html` (`noindex`). `/privacy.html` redirects (301) to `/privacidad/`.
- No SPA fallback: unknown URLs return a real 404 with `public/404.html`.
- Canonical domain is `https://kerpet.com` (no `www`, set in Netlify). Every absolute URL uses it: canonical, `og:url`, `og:image`, JSON-LD, `sitemap.xml`, `robots.txt`.
- Asset URLs are root-absolute (`/assets/...`), so they work from any page depth, including the 404.
- Assets under `/assets/css/`, `/assets/js/`, `/assets/images/` and `/assets/fonts/` are cached for one year (`immutable`). Every reference carries `?v=AAAAMMDD`. When a file changes, bump its `?v=` in **every** page that uses it, or returning visitors keep the old copy for a year. If the same file changes twice on the same day (or in two PRs that may deploy separately), add a suffix: `?v=AAAAMMDD-2`.
- Security headers and the CSP live in `netlify.toml`. Adding an external script, font or endpoint means adding its domain to the CSP. The CSP already allows Web3Forms (contact form) and GA4.
- `sitemap.xml` lists only real, indexable URLs (no anchors, no `noindex` pages) with a real `lastmod`.
- JSON-LD in the home: `ProfessionalService` (the business), `WebSite` and `FAQPage`. The `FAQPage` must match the visible FAQ word for word: when a question changes, change both. Do not add an address, figures or reviews that are not real.
- `llms.txt` summarizes the site for AI assistants. Keep it in sync with prices, contact data and the list of pages.

## CSS, JS, Fonts and Images
- No jQuery and no template plugins. CSS is one file, `public/assets/css/site.css` (Bootstrap 5 and the Evencare template purged with PurgeCSS to the rules the pages use), plus the inline `<style>` in `index.html`. Edit `site.css` directly; a Bootstrap or template class that was not in use may be missing.
- JS lives in `public/assets/js/main.js` (analytics apart, see below; loaded with `defer` from the `<head>`): mobile menu, sticky header, tabs, FAQ accordion, entrance animations, modals and the contact form. A one-line inline script in the `<head>` adds the `kerpet-js` class to `<html>`; CSS only hides animated (`.wow`) elements and closed FAQ answers when that class is present.
- Entrance animations: add `wow` plus one of `fadeInUp`, `fadeInDown`, `fadeInLeft`, `zoomIn`, `fadeIn` (optional `data-wow-delay="0.2s"`). Never on content above the fold (it delays LCP).
- Fonts are self-hosted: Poppins 300/400/500/600/700 (latin) and a Font Awesome 6.2.1 subset (solid, regular, brands) with only the icons in use. New icons: see `tools/README.md`.
- The hero is a single `<img>` (`hero-480.webp`/`hero-910.webp` with `srcset`), preloaded in the `<head>`. Keep the preload and the `<img>` URLs identical, `?v=` included.
- Images are WebP with `width`/`height` attributes in the real aspect ratio (prevents layout shift). Below-the-fold images use `loading="lazy"`; the hero does not.
- Open Graph image: `assets/images/kerpet-og-image.jpg` (1200×630), absolute URL.

## Analytics (GA4)
- `public/assets/js/analytics.js` is loaded with `defer` before `</head>` on every page (home, privacidad, gracias, 404). Any new page must load it too.
- **Not active yet:** `ID` is empty, so the script returns on its first line and loads nothing. To activate: set `ID` to the `G-XXXXXXXXXX` measurement ID and bump `analytics.js?v=` in every page. In the GA4 console: data retention at 14 months (the privacy notice says so) and mark `generate_lead` as a key event.
- It only measures on `kerpet.com` (Netlify deploy previews and local tests do not send data) and downloads `gtag.js` on the first interaction or 5 s after `load`, so it does not compete with LCP. On `/gracias/` with a pending lead it loads right after `load`.
- Events: `generate_lead` (`form_name`, on `/gracias/`, from the `kp_lead` marker), `whatsapp_click`, `phone_click`, `email_click` and `contact_form_click` (links to `#contact`), each with `link_text` only. Never send personal data (name, email, phone, message) in an event.

## Audience and Goals
- Audiences: pet owners in Monterrey (free app) and pet businesses (paid plans).
- Primary goal: get establishments to contact Kerpet (WhatsApp, phone, contact form).

## Key Links and Contact
- WhatsApp: `https://wa.me/528123686540` (international format). Phone: `tel:+528123686540`, shown as 812 368 6540.
- Email: contacto@kerpet.com. Privacy: privacidad@kerpet.com.
- Social: facebook.com/kerpetOficial, instagram.com/kerpet_oficial, tiktok.com/@kerpetoficial.
- Contact form: Web3Forms (`access_key` in `public/index.html`), sent with `fetch` from `main.js`. The hidden `subject` is the email subject; the visible field is `asunto` (never name a visible field `subject`). Empty optional fields are not sent. On success it sets `sessionStorage.kp_lead` and redirects to `/gracias/` (`data-thanks`), where `generate_lead` is measured. Web3Forms rejects automated browsers: test with a mocked response, and send real test messages only from a normal browser window.

## Editing Guardrails
- Keep Spanish copy tone: warm, direct, benefit-driven.
- Do not change phone number, email, prices or CTA links unless requested.
- Do not publish figures, claims or promises the owner has not confirmed (counters, "#1", "24 horas", "garantizado").
- The privacy notice (`/privacidad/`) names every service that receives visitor data: Web3Forms (form) and Google Analytics 4 (`_ga` cookie, 14 months). Adding a provider (chat, pixel, CRM) or a form field means updating sections 1, 4 and 9 of the notice, its "Última actualización" date and its `lastmod` in `sitemap.xml`. The footer links to `/privacidad/`; there is no privacy modal.
- Preserve section IDs and nav anchors (`#home`, `#about`, `#features`, `#services`, `#pricing`, `#faq`, `#contact`).
