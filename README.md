# GrowStackUp Website

Single-page, mobile-first landing page for GrowStackUp's WhatsApp AI Lead-to-Booking systems.

## Repository contents

- `index.html` — complete self-contained website. The brand mark is embedded in the HTML, so no separate logo asset is required.

## Stack

- HTML5, CSS3 and vanilla JavaScript
- Tailwind CSS CDN is loaded; the page's bespoke visual styling is in the inline stylesheet
- Google Fonts: Plus Jakarta Sans and Inter
- Inline SVG illustrations and CSS animations
- No framework or build step required for the static site

## Deploy to Vercel

Import `razahussain077/growstackup.com` in Vercel and use:

- Framework preset: **Other**
- Root directory: **.**
- Build command: leave empty
- Output directory: leave empty / use the project root
- Install command: leave empty

Vercel should serve `index.html` as the site's root page. Pushes to `main` can then trigger production deployments.

## Current configuration

- WhatsApp CTA number is set to `923265935507` (international format).
- The Cal.com CTA is still a placeholder: replace `YOUR_CAL_USERNAME`.
- The lead form webhook constant is currently empty: `WEBHOOK_URL = ""`.
- Meta Pixel is a placeholder and must be configured before tracking is enabled.

## Backend status

There is no WhatsApp Cloud API integration, AI conversation engine, database, CRM connection, calendar API integration, or `/api/webhook` route in this static frontend yet. Keep provider tokens and AI credentials server-side when adding the backend.
