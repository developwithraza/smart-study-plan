# Smart Study — Frontend

A free study planner for Indian students preparing for Board exams (Bihar Board, CBSE and others), JEE, NEET and UPSC. It generates a weekly study plan, tracks study sessions with a timer, and shows progress analytics.

Live site: **https://razasmartstudy.in**

## Features

- **Weekly plan generator**: builds a 7-day timetable from your subjects, priorities and daily study window, with Pomodoro-style breaks.
- **Live session tracking**: today's slots show as *upcoming*, *active*, *missed* or *completed*. A countdown in the navbar shows time to the next session or the end of the current one.
- **Study timer**: study and break timers, a self-assessment score and notes, with a celebration when a session is saved.
- **Analytics**: 7-day trend, hours per subject, performance radar, and strong and weak subjects.
- **Onboarding**: choose a board, class and stream, or a competitive exam, to pre-fill your subjects.
- **Dark mode**: follows the system setting, can be toggled, and is applied before first paint so the page doesn't flash.
- **SEO**: per-page meta tags, a sitemap and robots.txt.

## Tech stack

| Area | Library |
|---|---|
| UI | React 19, React Router 7 |
| Build | Vite 8 |
| Styling | Tailwind CSS 3 (`darkMode: 'class'`) |
| Animation | Framer Motion, canvas-confetti |
| Charts | Recharts |
| HTTP | Axios |
| Notifications | react-hot-toast |
| SEO | react-helmet-async |
| Lint | Oxlint |

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8)
- The backend API running (see [`../backend`](../backend)), by default at `http://localhost:3000`

### Setup

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
```

If `VITE_API_URL` is not set, the app uses `http://localhost:3000/api`.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server at http://localhost:5173 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |

## Project structure

```
src/
├── main.jsx              # Entry: StrictMode + HelmetProvider
├── App.jsx               # Providers, routes, lazy-loaded pages, layout
├── api/api.js            # Axios instance + one function per API endpoint
├── context/
│   ├── AuthContext.jsx   # Logged-in user, login/logout, JWT in localStorage
│   ├── PlanContext.jsx   # Active plan, today's slots with live status
│   └── ThemeContext.jsx  # Dark/light mode
├── components/           # Navbar, LandingNavbar, Footer, ProtectedRoute, SEO, SubjectBadge
├── hooks/
│   ├── useStudyTimer.js  # Study/break stopwatch
│   └── useNavCountdown.js# Countdown to next/current session
├── pages/                # One component per route
└── data/boards.json      # Boards → classes → subjects catalogue
public/                   # Logos, video, robots.txt, sitemap.xml, ads.txt
```

## Routes

| Path | Page | Login required |
|---|---|---|
| `/` | Landing page | – |
| `/login`, `/register` | Auth | – |
| `/dashboard` | Today's schedule, stats, missed sessions | ✅ |
| `/planner` | Weekly plan, mark slots complete, regenerate | ✅ |
| `/timer` | Study timer and session saving | ✅ |
| `/analytics` | Charts and session history | ✅ |
| `/settings` | Profile, subjects, study window, theme | ✅ |
| `/contact`, `/privacy-policy`, `/terms-and-conditions` | Info pages | – |
| `/guides`, `/guides/:slug` | Study guides | – |
| `/sitemap` | Human-readable list of every public page | – |

## How it works

- **Authentication**: on login or register, the JWT is stored in `localStorage`. An Axios interceptor adds it as `Authorization: Bearer <token>` to every request. A `401` on a protected endpoint clears storage and sends you to `/login`.
- **Plan state**: `PlanContext` fetches the active plan once and shares it between the Navbar, Dashboard, Planner and Timer. It recalculates slot statuses every 30 seconds. Pages that change the plan call `setPlan` / `refresh`, so every view stays in sync.
- **Performance**: every route except the landing page is loaded on demand with `React.lazy`, so recharts only downloads when you open Analytics. The 1-second timers sit in small isolated components so they don't re-render whole pages.

## Development notes

- Make all API calls through `src/api/api.js`. Don't use `axios` or `fetch` directly in components.
- Give every UI element both light and `dark:` Tailwind classes.
- Public pages should render `<SEO title description canonical />`. Add new public routes to `public/sitemap.xml`.
- Times are `"HH:mm"` strings, durations are in minutes, and days are full English names. These must match the backend.
- Security headers and the Content-Security-Policy for dev and preview are in `vite.config.js`. Update the CSP when you add a new external script, font, media file or API host.
- Never commit real values in `.env`.

## Deployment

```bash
npm run build
```

`npm run build` does three things:

1. Builds the client app with Vite.
2. Builds `src/entry-server.jsx` for the server.
3. Runs `scripts/prerender.mjs`, which writes static HTML for every public page. This means crawlers, including the AdSense reviewer, see real content and a per-page title, description and canonical URL instead of an empty `<div id="root">`.

| File in `dist/` | Purpose |
|---|---|
| `index.html` | Prerendered home page |
| `<route>/index.html` | Prerendered public pages and every study guide |
| `200.html` | Empty app shell, the fallback for logged-in app routes (`/dashboard`, …) |
| `404.html` | Prerendered "page not found" |
| `sitemap.xml` | Generated from the public routes and guides |

Set `VITE_API_URL` at build time to the production API URL. `npm run build:spa` builds without prerendering.

### nginx

The server must serve the prerendered file for each URL and fall back to the app shell for everything else:

```nginx
root /var/www/smart-study/dist;   # your dist path

location / {
    try_files $uri $uri/index.html /200.html;
}

error_page 404 /404.html;
```

Don't use `/index.html` as the fallback. It now contains the prerendered home page, so app routes would briefly show the landing page before loading.

### Adding a study guide

Add an entry to `src/data/guides.js`. The guide list, the article page, prerendering and the sitemap all pick it up automatically.
