# WattWise AI — Architecture

## Overview

WattWise AI is a home electricity analytics web app with an AI-powered bill OCR service. The system is split into a static frontend and a FastAPI backend, deployed together via Docker Compose.

```
┌─────────────────────────────────────────────────────────────┐
│  Browser                                                     │
│  ┌────────────┐   ES Modules   ┌────────────────────────┐   │
│  │ index.html │ ─────────────► │ public/src/pages/home.js      │   │
│  │ dashboard  │                │ public/src/pages/dashboard.js │   │
│  └────────────┘                └───────────┬────────────┘   │
│                                            │ imports         │
│                        ┌───────────────────┼──────────────┐  │
│                        │  components/      │  services/   │  │
│                        │  DonutChart.js    │  api.js      │  │
│                        │  BarChart.js      └──────┬───────┘  │
│                        │  Heatmap.js              │ fetch    │
│                        └───────────────────────────┘         │
└──────────────────────────────────────────────────────────────┘
                                      │ HTTP /api/*
                        ┌─────────────▼──────────────────┐
                        │  Nginx (port 8080)              │
│  → serves /public/*             │
                        │  → proxies /api/* → FastAPI     │
                        └─────────────┬──────────────────┘
                                      │
                        ┌─────────────▼──────────────────┐
│  FastAPI (src, port 8000)       │
                        │  POST /api/bills/ocr            │
                        │  GET  /api/health               │
                        └────────────────────────────────┘
```

## Frontend Structure

```
public/
├── src/
│   ├── pages/          # Page-level entry points (one per HTML page)
│   │   ├── home.js
│   │   └── dashboard.js
│   ├── components/     # Reusable UI rendering functions
│   │   ├── DonutChart.js
│   │   ├── BarChart.js
│   │   ├── Heatmap.js
│   │   └── Toast.js
│   ├── services/       # All HTTP calls (backend-agnostic interface)
│   │   └── api.js
│   ├── store/          # Shared mutable state
│   │   └── state.js
│   └── utils/          # Pure helper functions (no DOM side-effects)
│       ├── format.js
│       └── seed.js
├── styles/
│   ├── base.css        # Design tokens, reset, typography
│   ├── layout.css      # Shell, topbar, nav, grids
│   ├── components.css  # Shared UI components
│   └── pages/
│       ├── home.css
│       └── dashboard.css
├── index.html
├── dashboard.html
└── config.js           # Runtime env config (API base URL)
```

## Backend Structure

```
src/
├── config/             # Settings (pydantic-settings)
├── core/               # Cross-cutting application concerns
├── modules/            # Feature modules: bills, health, future users
│   └── bills/          # router, schema and service live together
├── utils/              # Framework-independent helpers
└── main.py             # App factory + router registration
```

## Key Design Decisions

| Decision | Rationale |
|---|---|
| Vanilla ES Modules (no bundler) | Zero build-step for quick iteration; swap to Vite when team grows |
| One CSS file per concern | Easy to find, change, and review in PRs without merge conflicts |
| `services/api.js` as sole HTTP layer | Mock-able; backend URL changes in one place only |
| `store/state.js` for shared data | Single source of truth for appliance list; avoids prop-drilling |
| Seeded PRNG for mock data | Deterministic UI screenshots in tests and demos |
