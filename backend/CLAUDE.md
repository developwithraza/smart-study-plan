# Backend — Smart Study Plan API

Express 5 + Mongoose 9 REST API for the Smart Study planner (CommonJS, plain JavaScript, no TypeScript, no build step).

## Commands

```bash
npm install
npm run dev     # nodemon index.js
npm start       # node index.js
```

There are no tests and no linter configured.

## Environment

Loaded via `dotenv` in `index.js`. See `.env.example`.

| Var          | Purpose                                         |
|--------------|-------------------------------------------------|
| `PORT`       | Defaults to `3000`                              |
| `MONGO_URI`  | MongoDB connection string (process exits if it fails) |
| `JWT_SECRET` | Signs/verifies JWTs — **missing from `.env.example`**, required |
| `CLIENT_URL` | Declared but currently unused (CORS uses `origin: true`) |

Never print or commit real values from `.env`.

## Structure

```
index.js              App setup, middleware, route mounting, 404 + error handler
middleware/auth.js    Bearer-JWT check; sets req.user (password excluded)
models/               Mongoose schemas: User, StudyPlan (embedded slots), StudySession, Suggestion, Contact (contact.models.js)
routes/               One router per resource, mounted under /api/*
utils/planGenerator.js  Pure function generateWeeklyPlan(user) -> { slots, totalHours }
views/*.ejs           Legacy contact-app templates — NOT wired up (no view engine set, ejs not a dependency)
```

## API surface

All mounted in `index.js`. `auth` = requires `Authorization: Bearer <token>`.

| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | – (returns `{ success, token, user }`, token expires in 7d) |
| GET/PUT | `/api/user/profile` | auth |
| GET | `/api/plans`, `/api/plans/active` | auth |
| POST | `/api/plans/generate` | auth — deactivates old plans, creates a new active one |
| PATCH | `/api/plans/:planId/slots/:slotId` | auth — marking complete requires a completed StudySession for that subject today |
| GET/POST | `/api/sessions`, DELETE `/api/sessions/:id` | auth |
| GET | `/api/analytics/summary` | auth |
| POST/GET | `/api/contact`, `/api/suggestion` | public (note: GET is also public) |

The frontend client for these endpoints lives in `../frontend/src/api/api.js` — keep the two in sync when changing paths or payloads.

## Conventions

- Route style: `const router = require('express').Router()`, handlers are `async`, `module.exports = router`.
- Response shape: prefer `{ success: boolean, message?, ...data }` with proper status codes (400 validation, 401 auth, 404, 409 conflict, 500). Some older routes (plans, sessions) return bare documents or `{ message }` — match the surrounding file's style and don't break what the frontend expects.
- Always scope user data queries by `user: req.user._id`.
- Passwords: hash with `User.hashPassword(plain)` (static, called manually — there is no pre-save hook); compare with `user.matchPassword(plain)`. Never return the `password` field.
- Times are `"HH:mm"` strings; durations are minutes; days are full English names (`'Monday'`…`'Sunday'`).
- Plan generation logic belongs in `utils/planGenerator.js` (priority weights High=3/Medium=2/Low=1, 50-min chunks with 10-min breaks). Keep it a pure function.
- User defaults target Indian school boards (default board `Bihar Board`, class `12`).
- Formatting: 2-space indent, single quotes, no semicolons, aligned `=`/`:` in blocks.
