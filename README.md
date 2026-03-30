# ERP — Engineering Assessment

A multi-page enterprise-style ERP front-end: dashboard, project portfolio, project details, company-wide tasks and team directory, and payments with expandable invoices. Data is static (single JSON module); routing uses React Router v6; styling is plain CSS with shared design tokens.

## Tech stack

- **React 18** (function components and hooks only)
- **React Router v6** (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `useParams`, `useNavigate`)
- **State:** `useState` / `useEffect` / local UI state only (no Redux)
- **Data:** `src/data/data.js` (default export); no HTTP client
- **Styling:** CSS variables in `src/styles/global.css` plus per-area stylesheets; no Tailwind, CSS-in-JS, or component libraries
- **Charts:** CSS-only bars and layouts (no chart libraries)
- **Fonts:** Sora + DM Sans via Google Fonts in `public/index.html`

## Setup

```bash
git clone <your-repo-url>
cd Project
npm install
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
```

## Route map

| Path | Page |
|------|------|
| `/` | Dashboard — company KPIs, budget utilization, milestones, recent payments |
| `/projects` | Project list — filters, cards, link to details |
| `/projects/:id` | Project details — budget, tasks, teams, milestones, risks, payments |
| `/tasks` | Tasks & Team — kanban-style pipeline, priority filter, team directory |
| `/payments` | Payments & Approvals — KPIs, filters, table / mobile cards, invoice expansion |

## Design decisions

The UI is built around **readability for non-technical operators**: strong typographic hierarchy (Sora for headings, DM Sans for body), a fixed dark sidebar for wayfinding, and consistent use of badges and progress bars driven by shared helpers (`formatBDT`, `formatDate`, `budgetUtilizationPercent`). KPIs and tables are **derived from the same JSON** as the detail pages so numbers stay coherent; responsive behavior uses a **drawer sidebar and stacked layouts under 768px**, with payments switching from a wide table to cards. Progress bar colors follow the specified **70% / 90% spend thresholds** to surface budget risk without extra charting dependencies.

## Screenshots

Add at least three images to your repo (for example under `docs/screenshots/`) and reference them here:

1. Dashboard (`/`)
2. Project list (`/projects`)
3. Project details (`/projects/PRJ-101`)

## Live deployment

If you deploy (e.g. Vercel or Netlify), paste the public URL here after `npm run build`.

---

_Submission note: use meaningful commits and complete the assessment by the stated deadline._
