# Frontend — Smart Study Plan

React 19 + Vite 8 SPA (plain JSX, ES modules, no TypeScript). Styled with Tailwind CSS 3 (`darkMode: 'class'`). Deployed at `https://razasmartstudy.in`.

## Commands

```bash
npm install
npm run dev       # Vite dev server (http://localhost:5173)
npm run build     # production build -> dist/
npm run preview   # serve the build
npm run lint      # oxlint (config: .oxlintrc.json)
```

There are no tests. Run `npm run lint` and `npm run build` to verify changes.

## Environment

- `VITE_API_URL` — backend base URL including `/api`. Falls back to `http://localhost:3000/api` (see `src/api/api.js`). Backend lives in `../backend`.

## Structure

```
src/main.jsx            Root render: StrictMode + HelmetProvider
src/App.jsx             Providers (Theme > Auth > Router > Plan), routes, Layout (Navbar/Footer)
src/api/api.js          Single axios instance + one exported function per endpoint
src/context/            AuthContext (user, token in localStorage), PlanContext (active plan, today's slots, 30s tick), ThemeContext (dark mode)
src/components/         Navbar, LandingNavbar, Footer, ProtectedRoute, SEO, SubjectBadge
src/pages/              One file per route (Home = landing page, Dashboard, Planner, Timer, Analytics, Settings, Login, Register, Contact, legal pages)
src/hooks/              useStudyTimer, useNavCountdown
src/data/boards.json    Boards -> classes -> subjects catalogue used in Register/Settings
public/                 Static assets, robots.txt, sitemap.xml, ads.txt
```

## Conventions

- **API calls only through `src/api/api.js`.** Add a named export there; don't use axios/fetch directly in components. The request interceptor attaches the JWT from `localStorage.token`; a 401 on non-public routes clears storage and redirects to `/login`.
- Auth state: `useAuth()` → `{ user, setUser, storeLogin, logout, loading }`. Protect app pages with `<ProtectedRoute><Layout>…</Layout></ProtectedRoute>` in `App.jsx`.
- Plan state: `usePlan()` from `PlanContext`; call its `refresh` after mutating plans/slots.
- Theme: `useTheme()`; every UI element needs both light and `dark:` Tailwind variants (base page bg `bg-gray-50 dark:bg-gray-950`, accent `indigo`).
- Notifications: `react-hot-toast` (`toast.success/error`). Charts: `recharts`. Animations: `framer-motion`. Celebrations: `canvas-confetti`.
- SEO: public pages render `<SEO title description canonical />` (react-helmet-async). Update `public/sitemap.xml` when adding a public route.
- Times are `"HH:mm"` strings, durations in minutes, days as full English names — must match the backend models.
- Components are function components with default exports; hooks/contexts use named exports. 2-space indent, single quotes, no semicolons.
- Security headers / CSP for dev & preview are in `vite.config.js` (allows Google AdSense/Tag Manager). If you add a new external script, font, or API host, update the CSP there.
- Don't commit real values in `.env`.
- **Public pages are prerendered at build time** (`src/entry-server.jsx` + `scripts/prerender.mjs`). A new public route must be added to the route list in `entry-server.jsx`. Public page components must not touch `window`/`document`/`localStorage` during render (effects are fine). Run `npm run build` to confirm prerendering still succeeds.
- **AdSense compliance:** keep the Privacy Policy's advertising/cookie section accurate. Don't add fabricated testimonials, made-up usage stats, or claims about features the app doesn't have. Login, register and 404 pages use `<SEO noindex />`. Study guide articles live in `src/data/guides.js`.
