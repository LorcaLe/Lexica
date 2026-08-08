# Lexica

Lexica is a full-stack **MEVN** (MongoDB, Express, Vue, Node.js) vocabulary manager for **English, German, and Vietnamese**. Each user has a private, per-account word collection with search, filtering, sorting, pagination, favorites, a 10-question recall quiz, a statistics dashboard, and dark mode.

Built as coursework for **COMP1842 (Web Programming 2)** and **COMP1844 (Information Analysis and Visualisation)** at the University of Greenwich (FPT partnership).

---

## Features

- **Authentication** — register/login with JWT, passwords hashed with bcrypt, protected routes on both frontend (route guards) and backend (middleware)
- **Per-user vocabulary** — every word belongs to its owner; users can never see or edit each other's data
- **CRUD** — add, edit, delete vocabulary entries (English / German / Vietnamese translations, word type, difficulty level)
- **Search & filter** — live search across all three languages, filter by type/difficulty/favorite
- **Sorting & pagination** — newest/oldest/A–Z/Z–A, server-side pagination
- **Favorites** — star any word, filter to favorites only
- **Recall quiz** — 10-question quiz in 4 directions (EN↔DE, EN↔VI), scored at the end with a review of right/wrong answers
- **Statistics dashboard** — total words, favorite count, average word length, shortest/longest word, latest addition
- **Dark mode** — persisted in `localStorage`
- **System check page** (`/test`) — a one-click Frontend → Backend → Database connectivity check, useful for demos/debugging

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, Axios, Vite |
| Backend | Node.js, Express 4, Mongoose |
| Database | MongoDB (local or Atlas) |
| Auth | JWT (`jsonwebtoken`), `bcryptjs` for password hashing |
| Validation & security | `express-validator`, `helmet`, `express-rate-limit`, `cors` |
| Testing | Node's built-in `node --test` (backend), unit tests for quiz logic (frontend) |

## Project structure

```
Lexica/
├── backend/
│   ├── app.js                  # Express app factory (no side effects — used directly by tests)
│   ├── server.js                # Entry point: loads .env, connects DB, starts the server
│   ├── config/db.js             # Mongoose connection
│   ├── models/                  # User.js, Vocabulary.js (Mongoose schemas)
│   ├── controllers/             # authController.js, vocabularyController.js
│   ├── routes/                  # authRoutes.js, vocabularyRoutes.js
│   ├── middleware/               # auth (JWT), checkOwnership, validators, error handler
│   ├── scripts/migrateOwner.js  # One-off script to backfill "owner" on old data
│   └── test/                    # Backend test suite
└── frontend/
    ├── src/
    │   ├── views/                # LandingView, LoginView, RegisterView, DashboardView,
    │   │                         # VocabularyView, WordFormView, QuizView, StatisticsView,
    │   │                         # AboutView, TestView
    │   ├── components/common/   # ConfirmModal, PasswordField, ToastStack
    │   ├── stores/               # Pinia: auth.js, toast.js
    │   ├── services/api.js       # Axios instance + interceptors (auth header, 401 handling)
    │   ├── utils/                # quiz.js (scoring/shuffle logic), tokenStorage.js
    │   └── router/index.js       # Route guards (requiresAuth / requiresGuest)
    └── vite.config.js            # Dev proxy: /api → http://localhost:5000
```

## Architecture notes

- **Ownership model**: every `Vocabulary` document has an `owner` field (ref to `User`). `checkOwnership` middleware loads the item and verifies `owner === req.user._id` on every single-item route (`GET/PUT/DELETE /:id`, `PATCH /:id/favorite`) before the controller runs, returning `403` otherwise.
- **JWT flow**: `POST /api/auth/login` or `/register` returns a token. The frontend stores it (`tokenStorage.js`, backed by `localStorage`) and Axios attaches it as `Authorization: Bearer <token>` on every request via a request interceptor. A response interceptor catches `401`s (expired/invalid token), clears the token, and redirects to `/`.
- **Validation happens twice, on purpose**: `express-validator` chains validate and sanitize (`.escape()` against stored XSS) on the backend regardless of what the frontend sends; the frontend also validates for instant UX feedback. Never trust the client.
- **Backend app/server split**: `app.js` exports `createApp()` with no `app.listen()` or DB side effects, so `backend/test/*.test.js` can import it directly with `supertest` without spinning up a real server.

## Getting started

### Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongodb://127.0.0.1:27017`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Setup

1. **Environment variables** — copy the example file and fill in your own values:
   ```bash
   cp backend/.env.example backend/.env
   ```
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/lexica
   JWT_SECRET=replace-this-with-a-long-random-string
   ```

2. **Install dependencies** (installs root, backend, and frontend in one go):
   ```bash
   npm install
   npm run install:all
   ```

3. **Run both servers concurrently**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

   Or run them separately: `npm run server` (backend only) / `npm run client` (frontend only).

4. Open `http://localhost:5173`, register an account, and start adding vocabulary.

> **Tip**: use the **System check** page at `/test` to confirm the frontend can reach the backend, and the backend can reach MongoDB — handy for a live demo.

### Migrating old data (optional)

If you have `Vocabulary` documents from before the `owner` field existed, assign them all to one account:
```bash
cd backend
node scripts/migrateOwner.js your@email.com
```
(Run this only after that account has been registered.)

## API reference

All `/api/vocabulary/*` routes require `Authorization: Bearer <token>`.

### Auth

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account — `{ name, email, password }` |
| POST | `/api/auth/login` | Log in — `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Get the current logged-in user |

### Vocabulary

| Method | Route | Description |
|---|---|---|
| GET | `/api/vocabulary` | List (supports `q`, `type`, `difficulty`, `favorite`, `sort`, `page`, `limit`) |
| POST | `/api/vocabulary` | Create a new word |
| GET | `/api/vocabulary/:id` | Get one word |
| PUT | `/api/vocabulary/:id` | Update a word |
| DELETE | `/api/vocabulary/:id` | Delete a word |
| PATCH | `/api/vocabulary/:id/favorite` | Toggle favorite |
| GET | `/api/vocabulary/random` | Get one random word |
| GET | `/api/vocabulary/statistics` | Get collection statistics |

### System

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | API + database connectivity status |

## Testing

```bash
# Backend
cd backend
npm test

# Frontend (quiz scoring/shuffle logic)
cd frontend
npm test
```

## Scripts (root `package.json`)

| Script | Description |
|---|---|
| `npm run install:all` | Install backend + frontend dependencies |
| `npm run dev` | Run backend and frontend together (via `concurrently`) |
| `npm run server` | Run backend only |
| `npm run client` | Run frontend only |

## License

Coursework project — for academic use.
