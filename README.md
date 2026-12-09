# Library Management System

A full-stack, mobile-first Library Management System built with **NestJS**, **Prisma**, **PostgreSQL**, **React**, **Vite**, and **Tailwind CSS**. Designed around a Calm Sage & Warm Linen palette with light/dark mode persistence, role-based access control, study space conflict prevention, and unique book reviews.

## UN Sustainable Development Goal (SDG) Alignment

This application directly supports **UN SDG 4: Quality Education** (Target 4.3 & 4.7) by expanding equitable access to educational resources, organizing community catalog discovery, and enabling fair, conflict-free reservation of collaborative study spaces.

## Live Deployed URLs

- **Frontend (Vercel):** `https://your-app-name.vercel.app`
- **Backend API (Render):** `https://your-api-name.onrender.com`

## Core & Enhanced Features

- **Role-Based Access Control:** Public registration (assigns `PATRON`), JWT authentication, user dropdown with quick stats and sign-out, and librarian-protected management views (`/admin/*`)
- **Landing & Catalog Experience:** Split hero landing page, dynamic "Pick up where you left off" history, auto-scrolling "Trending This Week" top 5 carousel, "New Arrivals" grid, debounced live search, genre filtering, sorting, and `1-50 of 100` pagination.
- **Book Reviews & Deduplication:** Star ratings (1–5), collapsible review lists (`Show all reviews` / `Show fewer reviews`), `"No reviews yet"` fallback, and server-side similarity filtering to prevent duplicate reviews.
- **Catalog, Reading List & Reviews:** Search and filter books by title, author, or genre; view book details and star ratings/reviews; maintain a printable reading list; and submit borrow requests for a single book or selected available books in the reading list (with unavailable titles clearly disabled and explained).
- **Overdue Fine Calculation:** Tracks borrow lifecycle timestamps (`requestDate`, `dueDate`, `returnedAt`) and calculates overdue fines on return.
- **Study Space Reservations:** Controlled booking form with server-side overlap detection returning `409 Conflict` on double-booked slots.
- **Theme & Dark Mode Persistence:** Switch between **Linen**, **Mist**, **Sand**, and **Nature** presets with dark/light mode persistence in `localStorage`.
- **Security & UX:** JWT authentication with automatic logout on expiry, `@Roles('LIBRARIAN')` backend guards, rate-limited auth endpoints, XSS sanitization, Error Boundary, skeleton loaders, and accessible WCAG-compliant contrast.

## Seeded Demo Accounts

Run database seeding before testing demo accounts:

| Role          | Email                   | Password         |
| :------------ | :---------------------- | :--------------- |
| **Librarian** | `librarian@library.org` | `Librarian@2026` |
| **Patron**    | `patron@library.org`    | `Patron@2026`    |

## Tech Stack

- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Passport JWT, Bcrypt, Class-Validator
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Heroicons SVGs
- **Testing & Hosting:** Jest, Supertest, Render (API + PostgreSQL), Vercel (Frontend)

## Schema Decisions

- **Relational `Book` to `Genre` Foreign Key (`genreId`):** Instead of embedding genre strings inside each `Book` record, `Genre` is modeled as a separate table referenced via `genreId`. This prevents inconsistent spelling (e.g., `"Sci-Fi"` vs. `"Science Fiction"`), makes renaming a genre instantaneous across hundreds of books, and enables fast indexed filtering.
- **Historical Snapshots on `BorrowRequest`:** `bookTitle` and `bookAuthor` are snapshotted onto `BorrowRequest` at request time so historical borrow records remain accurate even if catalog metadata is later updated.
- **Prisma vs. Document Databases:** Unlike a schema-less document store where missing or mistyped fields can silently enter records, Prisma paired with PostgreSQL enforces strict column types, enums (`Role`, `BorrowStatus`, `BookingStatus`), and foreign-key integrity at both compile time and database runtime.

## Local Setup Instructions

### 1. Backend (`api/`)

```bash
cd api
npm install
cp .env.example .env
# Update DATABASE_URL and JWT_SECRET in api/.env
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```
