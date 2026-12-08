# CyberMind AI — Frontend (MVP)

The frontend for **CyberMind AI**, an academic prototype for a college AIML
mini-project. It now calls the real FastAPI backend in `../backend` as its
primary path, and automatically falls back to mock data if that backend
isn't running — so the UI keeps working during frontend-only development.

## Tech stack

- React 18 + Vite
- React Router (client-side routing between pages)
- Tailwind CSS (utility styling, custom design tokens in `tailwind.config.js`)
- lucide-react (icon set)

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`).

To build a production bundle:

```bash
npm run build
npm run preview   # serves the built files locally to sanity-check
```

## Project structure

```
src/
├── api/
│   └── analysisService.js   ← the ONLY place that calls the backend (real backend primary, mock fallback)
├── data/
│   └── mockData.js          ← sample messages + mock analysis results/history
├── components/               ← reusable UI pieces (Navbar, RiskMeter, IndicatorCard, ...)
├── pages/                    ← one file per route (Landing, Analyze, Result, History, About)
├── styles/
│   └── index.css             ← Tailwind entry point + small global rules
├── App.jsx                   ← routes + layout shell
└── main.jsx                  ← React entry point
```

## Pages

| Route       | Purpose                                                        |
|-------------|------------------------------------------------------------------|
| `/`         | Landing page — hero, feature cards, how-it-works, CTA           |
| `/analyze`  | Paste a message and analyze it (Message tab is functional; Screenshot/URL are marked "Coming Soon") |
| `/result`   | Risk meter, warning indicators, explanation, attack flow, safety recommendation |
| `/history`  | Past analyses with search, risk filter, and sort                |
| `/about`    | What the project is, how it works, architecture diagram         |

## Where mock data lives

`src/data/mockData.js` exports:
- `SAMPLE_MESSAGES` — the three "try this" chips on the Analyze page
- `MOCK_RESULTS.scam` / `MOCK_RESULTS.safe` — full analysis results, shaped exactly
  like the backend's future JSON response
- `MOCK_HISTORY` — rows for the History table

## Connecting the real FastAPI backend

Everything funnels through **`src/api/analysisService.js`**. No other file
calls `fetch()` or touches mock data directly, and this now works out of
the box:

1. Copy `.env.example` to `.env` — it already points `VITE_API_BASE_URL` at
   `http://localhost:8000`, matching the backend's default port.
2. Start the backend (see `../backend/README.md`): create its virtual
   environment, install its requirements, run `python -m ml.train` once,
   then `uvicorn app.main:app --reload --port 8000`.
3. `analyzeMessage()` in `analysisService.js` calls
   `POST /api/v1/analyze/text` on that backend as its primary path. If the
   backend is unreachable, it automatically falls back to the same mock
   data used before, and the result gets `_source: "mock"` so `Analyze.jsx`
   can show a "Backend unavailable — showing a demo result instead" toast
   instead of silently pretending it's real.
4. Nothing in `src/pages` or `src/components` needed to change — they
   already consume the response fields (`verdict`, `category`,
   `category_label`, `risk_score`, `risk_level`, `confidence`, `indicators`,
   `explanation`, `recommended_actions`, `attack_flow`, `disclaimer`,
   `model_version`) exactly as the backend contract defines them.

Note: `fetchHistory()` still returns mock data — the backend doesn't
implement a `/history` endpoint yet. When it does, add that `fetch()` call
to `fetchHistory()` the same way; no other file needs to change.

## Adding Screenshot / URL analysis later

`AnalyzeInput.jsx` already renders "Screenshot" and "URL" tabs marked
**Coming Soon**, and `analysisService.js` already exports stub
`analyzeScreenshot()` / `analyzeUrl()` functions that throw a clear "not
available yet" error. When those modules are ready:
1. Implement the real logic inside those two functions (mirroring
   `analyzeMessage()`).
2. In `AnalyzeInput.jsx`, set `enabled: true` for that tab in the `TABS`
   array and build out its input UI (file upload for Screenshot, a URL field
   for URL).

No other files need to change — the routing, Result page, and mock/real
backend seam were built to accommodate this from the start.

## Design notes

- **Palette:** deep navy/charcoal surfaces (`void`, `hull`, `panel`) with a
  signal-blue accent (`#3D7FFF`) for AI/intelligence elements, and red
  (`alarm`, `#E5484D`) reserved strictly for high-risk states — never used as
  a general brand color.
- **Type:** Space Grotesk for headings, Inter for body text, IBM Plex Mono
  available for data labels if needed.
- **Risk is never color-only:** the risk meter, badges, and indicator cards
  all pair color with a text label (e.g. "HIGH RISK", "critical") for
  accessibility.
- **Reduced motion** is respected globally via a `prefers-reduced-motion`
  media query in `src/styles/index.css`.

## What's intentionally NOT built yet

- No `/history` backend endpoint — the History page still reads mock data
- No screenshot/OCR or URL analysis logic (frontend or backend)
- No persistent storage / real database
- The backend's ML model is trained on a small synthetic demo dataset until
  the team's real dataset is ready — see `../backend/README.md` and
  `../backend/data/demo/README.md`
