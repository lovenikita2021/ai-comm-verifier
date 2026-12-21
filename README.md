# ai-comm-verifier (REIYA)

Next.js App Router app with Tailwind via PostCSS.

## Run
    npm install
    cp .env.example .env.local   # add your keys
    npm run dev

## Environment variables (set in Vercel project settings too)
- ANTHROPIC_API_KEY: required for message analysis
- ANTHROPIC_MODEL: optional
- RESERVATION_WEBHOOK_URL: required for reservations; receives JSON {plan, name, email, business, createdAt}

## Layout
- app/page.jsx, app/layout.jsx, app/globals.css
- app/App.jsx (page and the four tabs), app/Sections.jsx (About, Buy, reservation modal)
- app/api/analyze/route.ts, app/api/reserve/route.ts
- lib/analysis.ts, lib/rateLimit.ts, lib/translations.js, lib/siteCopy.js

## Not included
- Payments, RP2040 firmware, and the app-to-LED connection
