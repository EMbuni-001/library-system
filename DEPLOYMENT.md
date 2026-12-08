### 3. `DEPLOYMENT.md` (`library-management-system/DEPLOYMENT.md`)

```markdown
# Production Deployment Guide & Notes

## Architecture Overview

- **Database:** Managed PostgreSQL instance hosted on Render.
- **Backend (`api/`):** NestJS application deployed as a Render Web Service.
- **Frontend (`client/`):** React + Vite static build deployed on Vercel.

## Backend Deployment Steps (Render)

1. Provisioned a free PostgreSQL database (`library-db`) on Render and copied the Internal Database URL.
2. Created a Render Web Service connected to the GitHub repository with **Root Directory** set to `api`.
3. Configured build and start commands:
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npx prisma migrate deploy && node dist/main.js`
4. Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and `PORT=3000`.
5. Seeded initial production data once via `DATABASE_URL="<EXTERNAL_URL>" npx prisma db seed`.

## Frontend Deployment Steps (Vercel)

1. Imported the GitHub repository into Vercel with **Root Directory** set to `client`.
2. Configured Vite build settings (`npm run build`, output directory `dist`).
3. Added `VITE_API_URL` pointing to the live Render backend URL.
4. Added `client/vercel.json` with SPA rewrite rules (`/(.*) -> /index.html`) so direct navigation and page refreshes on `/catalog` or `/books/:id` never trigger 404 errors.

## Issues Resolved During Deployment

- **Prisma Client Generation on Build:** Included `npx prisma generate` inside Render's Build Command because generated Prisma artifacts are excluded from Git.
- **Production Database Migrations:** Used `npx prisma migrate deploy` (non-interactive) in the Start Command instead of `migrate dev`.
- **Cross-Origin Resource Sharing (CORS):** Updated `FRONTEND_URL` on Render after obtaining the final Vercel domain so browser requests pass CORS checks cleanly.
```
