### 3. `DEPLOYMENT.md` (`library-management-system/DEPLOYMENT.md`)

```markdown
# Production Deployment Guide & Notes

## Architecture Overview

- **Database:** Managed PostgreSQL instance hosted on Render.
- **Backend (`api/`):** NestJS application deployed as a Render Web Service.
- **Frontend (`client/`):** React + Vite static build deployed on Netlify.

## Backend Deployment Steps (Render)

1. Provisioned a free PostgreSQL database (`library-system`) on Render and copied the Internal Database URL.
2. Created a Render Web Service connected to the GitHub repository with **Root Directory** set to `api`.
3. Configured build and start commands:
   - **Build Command:** `npm install --include=dev && npx prisma generate && npx tsc -p tsconfig.json`
   - **Start Command:** `npm run start:prod`
4. Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and `NODE_ENV`.
5. Seeded initial production data once via `DATABASE_URL="<EXTERNAL_URL>" npx prisma db seed`.

## Frontend Deployment Steps (Netlify)

1. Imported the GitHub repository into Vercel with **Root Directory** set to `client`.
2. Configured Vite build settings (`npm run build`, output directory `dist`).
3. Added `VITE_API_URL` pointing to the live Render backend URL.
4. Added `client/vercel.json` with SPA rewrite rules (`/(.*) -> /index.html`) so direct navigation and page refreshes on `/catalog` or `/books/:id` never trigger 404 errors. Any Vercel app browser link was blocked after successful deployment to Vercel, hence the deployed app on Vercel could not load.
5. Added `dist` file to Netlify as an alternative option and the app was deployed successfully.
6. Updated the `FRONTEND_URL` under Environment Variables on Render to match the new netlify app link.

## Issues Resolved During Deployment

- **Prisma Client Generation on Build:** Included `npx prisma generate` inside Render's Build Command because generated Prisma artifacts are excluded from Git.
- **Production Database Migrations:** Used `npx prisma migrate deploy` (non-interactive) in the Start Command instead of `migrate dev`.
- **Cross-Origin Resource Sharing (CORS):** Updated `FRONTEND_URL` on Render after obtaining the final Vercel domain so browser requests pass CORS checks cleanly.
- **Cross-Origin Resource Sharing (2):** Updated `FRONTEND_URL` on Render after obtaining the final Netlify domain and resolved display issues on the frontend.
- **Code files not updated after deployment:** Not updating files such as `client/.env.production` file with the actual app link instead of the placeholder information led to failed loading pages on the browser.
```
