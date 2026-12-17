# Architecture

## Design goals

1. **Convert** — every screenful offers a one-tap WhatsApp/call/directions path.
2. **Fast by construction** — zero runtime dependencies, static HTML, lazy media.
3. **Truthful** — only verified listing facts; everything else routes to WhatsApp.
4. **Maintainable by one person** — typed config, pure logic, gated CI, no framework churn.

## System overview

```mermaid
flowchart TD
    subgraph Build["Build time (Vite)"]
        HTML[index.html<br/>static content + SEO + JSON-LD]
        TS[src/main.ts<br/>enhancement modules]
        CSS[src/styles<br/>@layer CSS architecture]
        PUB[public/<br/>favicon · manifest · 404 · sitemap]
        VAL[scripts/validate.mjs<br/>fact / meta / asset gate]
        HTML --> DIST[dist/]
        TS --> DIST
        CSS --> DIST
        PUB --> DIST
        DIST --> VAL
    end

    subgraph Runtime["Browser (progressive enhancement)"]
        PAGE[Rendered page<br/>complete without JS]
        LOGIC[src/lib<br/>open-now · WhatsApp · validation]
        CFG[src/config/gym.ts<br/>verified facts]
        CFG --> LOGIC --> PAGE
    end

    subgraph External["External services (links/embeds only)"]
        WA[wa.me deep links]
        MAPS[Google Maps embed + listing]
        PEX[Pexels CDN images]
        FONT[Google Fonts]
    end

    DIST -->|GitHub Actions<br/>deploy-pages| PAGES[GitHub Pages]
    PAGES --> PAGE
    PAGE --> WA
    PAGE --> MAPS
    PAGE -.-> PEX
    PAGE -.-> FONT
```

## Key decisions

| Decision          | Choice                                           | Why                                                                                                                                                                  |
| ----------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | None (vanilla TS)                                | One marketing page; a framework adds payload + churn, not capability. Logic layer is framework-portable if that changes.                                             |
| Content rendering | Static HTML, JS enhances                         | SEO, instant first paint, full no-JS function. Reveal animations only hide content _after_ JS boots.                                                                 |
| Fact storage      | `src/config/gym.ts` + mirrored copy in HTML      | Logic needs typed facts; crawlers/no-JS need HTML. `scripts/validate.mjs` fails the build if they drift.                                                             |
| Timezone handling | `Intl.DateTimeFormat` with `Asia/Kolkata`        | Open-now must reflect gym-local time for any visitor, with zero date-library weight. Boundary semantics unit-tested (open inclusive, close exclusive, Sunday 10 AM). |
| Asset base        | Relative `./` (env-overridable)                  | Same artifact works on Pages project sub-path, custom domain and local preview.                                                                                      |
| Images            | Pexels CDN, responsive `srcset`, lazy below fold | No binary assets in git; honest "illustrative" labelling + link to real listing photos.                                                                              |
| Forms             | Client validation → WhatsApp deep link           | No backend, no stored PII, no spam surface; the gym's existing channel is the CRM.                                                                                   |
| CSP               | Meta policy: self + fonts/Pexels/Maps            | GitHub Pages can't set headers; meta CSP still blocks injected scripts/styles. No inline styles/scripts used, so no `unsafe-inline`.                                 |

## Module boundaries

- `src/config/` — facts only, no behaviour.
- `src/lib/` — pure functions, no DOM. 100% of business rules live here and are unit-tested.
- `src/ui/` — DOM enhancement; each `init*` no-ops if its markup is absent, so modules
  fail independently and never blank the page.
- `src/styles/` — cascade layers in dependency order:
  `tokens → base → layout → components → animations → utilities`.
- `src/main.ts` — composition root; the only file that knows all modules.

## Performance budget

- JS: single small bundle, no dependencies (check `dist/assets` after build).
- CSS: one file, no framework.
- Fonts: 2 families, `display=swap`, preconnected.
- Images: hero `fetchpriority=high` + responsive sizes; everything else lazy.
- Targets: Lighthouse performance 95+, accessibility/best-practices/SEO 100 on the
  deployed URL (verify after deploy; scores are never claimed without a run).
  JS budget < 15 kB gzip; hero video only on wide, non-reduced-motion,
  non-data-saver clients with poster fallback.

## Failure modes

| Failure                | Behaviour                                                                         |
| ---------------------- | --------------------------------------------------------------------------------- |
| JS disabled/blocked    | Full content, working call/WhatsApp/directions links, FAQ via native `<details>`. |
| Fonts blocked          | System font fallbacks in the stack.                                               |
| Pexels down            | Alt text + dark gradient backgrounds keep layout/readability.                     |
| Maps embed blocked     | Address, plus code and "Open in Google Maps" link remain.                         |
| Wrong visitor timezone | Open-now still computed in IST.                                                   |

## Migration path

If bookings, member accounts or a CMS arrive: keep `src/config` + `src/lib`, move
sections into components (React/Next or Astro), and keep the validator as the content
contract. Nothing in the logic layer depends on the DOM or Vite.

## User journey & conversion flow

```mermaid
flowchart TD
    A[Discover: Google Maps / search / WhatsApp share] --> B[Landing: hero, 5.0 rating, open-now]
    B --> C{Visitor intent}
    C -->|Ready to join| D[Membership cards / comparison]
    C -->|Wants to see first| E[Gallery + real photos on Maps]
    C -->|Unsure / beginner| F[Trainer guidance + reviews]
    C -->|Wants numbers| G[BMI + calorie calculators]
    D --> H[WhatsApp enquiry - prefilled]
    E --> I[Book a visit - hours-validated]
    F --> I
    G --> J[Send result to gym on WhatsApp]
    I --> H
    J --> H
    H --> K[Gym replies: fees, confirmation, joining]
    K --> L[Visit gym - 3rd Floor, Chanti Raju Plaza]
    L --> M[Member]
```

Every path ends at the gym's existing channel (WhatsApp/call) — no accounts,
no stored personal data, no backend to secure or pay for. Owner-content slots
(`src/config/gym.ts`) let pricing/photos/trainers drop into this journey
without changing its shape.

## v2 module additions

- `src/lib/calculators.ts` — BMI/TDEE pure logic (Mifflin–St Jeor).
- `src/lib/booking.ts` — visit validation against verified hours.
- `src/lib/trainingFilter.ts` — goal matching for training cards.
- `src/ui/interactions.ts` — hero video gating, filters, lightbox,
  review carousel, card tilt. Each init no-ops without its markup.
- `src/ui/tools.ts` — calculator + visit form wiring.
