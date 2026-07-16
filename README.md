# Lexica

Lexica is a polished MEVN vocabulary manager for English, German, and Vietnamese. It includes CRUD, real-time search, filtering, sorting, pagination, favorites, dashboard, statistics, dark mode, and a ten-question recall quiz.

## Run locally

1. Install and start MongoDB locally, or create a MongoDB Atlas connection string.
2. Copy `backend/.env.example` to `backend/.env`, then set `MONGODB_URI` if necessary.
3. From the project root run:

```powershell
npm install
npm run install:all
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

## API

`GET/POST /api/vocabulary` · `GET/PUT/DELETE /api/vocabulary/:id` · `PATCH /api/vocabulary/:id/favorite` · `GET /api/vocabulary/statistics` · `GET /api/vocabulary/random`

The list endpoint supports `q`, `type`, `difficulty`, `favorite`, `sort`, `page`, and `limit` parameters.
