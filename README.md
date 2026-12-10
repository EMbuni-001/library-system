# Library Management System

A full-stack, mobile-first Library Management System built with **NestJS**, **Prisma**, **PostgreSQL**, **React**, **Vite** and **Tailwind CSS**. Designed around a Calm Sage & Warm Linen palette with light/dark mode persistence, role-based access control, study space conflict prevention and unique book reviews.

## UN Sustainable Development Goal (SDG) Alignment

- This application directly supports **UN SDG 4: Quality Education** (Target 4.3 & 4.7) by expanding equitable access to educational resources, organizing community catalog discovery, supporting learning facilities and educational opportunities, and enabling fair, conflict-free reservation of collaborative study spaces.
- The application also supports **SDG 9: Industry, Innovation and Infrastructure** by demonstrating digital transformation of traditional library operations through a secure, integrated information system.
- Further, **SDG 10: Reduced Inequalities** is achieved through Target 10.2, which seeks to empower and promote the social, economic and political inclusion of all, irrespective of disability, among other characteristics. The goal is realized when the application enables users with visual, motor and other accessibility needs to navigate and use its services without unnecessary barriers, for instance via ARIA (Accessible Rich Internet Applications). ARIA provides additional semantic information to assistive technologies, including screen readers, so that users can understand and interact with interface elements.

## Live Deployed URLs

- **Frontend (Netlify):** `https://eclectic-stroopwafel-c1b078.netlify.app/catalog`
- **Backend API (Render):** `https://library-system-l6t7.onrender.com`

## Core & Enhanced Features

- **Role-Based Access Control:** Public registration (assigns `PATRON` and 12 other users with passwordhash credentials), JWT authentication, user dropdown with quick stats and sign-out and librarian-protected management views (`/admin/*`)
- **Landing & Catalog Experience:** Split hero landing page, dynamic "Pick up where you left off" history, auto-scrolling "Trending This Week" top 5 carousel, "New Arrivals" grid, debounced live search, genre filtering, sorting and `1-30 of 100` pagination.
- **Book Reviews & Deduplication:** Star ratings (1–5), collapsible review lists (`Show all reviews` / `Show fewer reviews`), `"No reviews yet"` fallback, user review comment allowed upon login and server-side similarity filtering to prevent duplicate reviews.
- **Catalog, Reading List & Reviews:** Search and filter books by title, author or genre; view book details and star ratings/reviews; maintain a printable reading list; and submit borrow requests for a single book or selected available books in the reading list (with unavailable titles clearly disabled and explained).
- **Overdue Fine Calculation:** Tracks borrow lifecycle timestamps (`requestDate`, `dueDate`, `returnedAt`) and calculates overdue fines on return.
- **Study Space Reservations:** Controlled booking form with server-side overlap detection returning `409 Conflict` on double-booked slots.
- **Theme & Dark Mode Persistence:** Switch between **Linen**, **Mist**, **Sand** and **Nature** presets under `Themes` with dark/light mode persistence in `localStorage`.
- **Security & UX:** JWT authentication with automatic logout on expiry, `@Roles('LIBRARIAN')` backend guards, rate-limited auth endpoints, XSS sanitization, Error Boundary, skeleton loaders and accessible WCAG-compliant contrast.

## Seeded Demo Accounts

Ran database seeding before testing demo accounts:

| Role          | Email                   | Password         |
| :------------ | :---------------------- | :--------------- |
| **Librarian** | `librarian@library.org` | `Librarian@2026` |
| **Patron**    | `patron@library.org`    | `Patron@2026`    |

## Tech Stack

- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Passport JWT, Bcrypt, Class-Validator
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Heroicons SVGs
- **Testing & Hosting:** Jest, Supertest, Render (API + PostgreSQL), Netlify (Frontend)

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

Production deployment uses the existing Prisma migration history:

npx prisma generate
npx prisma migrate deploy

Do not use prisma migrate dev or prisma migrate reset against the production database.

## Screenshots

### Landing Page
![Hero](./images/screenshots/landing-page/hero.png)
![Pick up where you left off](./images/screenshots/landing-page/recent.png)
![Trending this week](./images/screenshots/landing-page/trending.png)
![New arrivals](./images/screenshots/landing-page/new-arrivals.png)
![Footer](./images/screenshots/landing-page/footer.png)

### Catalog
![Catalog - genre filter](./images/screenshots/catalog/genre-filter.png)
![Catalogue - pagination](./images/screenshots/catalog/pagination.png)
![Book details](./images/screenshots/catalog/book-details.png)
![Book details - reviews](./images/screenshots/catalog/book-details-reviews.png)
![Book review - Submit for logged in user](./images/screenshots/catalog/br-submit-user.png)

### Reading List
![Reading list](./images/screenshots/reading-list/reading-list.png)
![Reading list - print](./images/screenshots/reading-list/print.png)
![Submit borrow request](./images/screenshots/reading-list/submit-borrow-request.png)
![Submit borrow request - not available](./images/screenshots/reading-list/borrow-request-not-available.png)

### Study Space
![Study space - descriptive options](./images/screenshots/study-space/descriptive-options.png)
![Study space - booking details](./images/screenshots/study-space/booking-details.png)

### Roles & Logins
![Login](./images/screenshots/roles-logins/login.png)
![Register](./images/screenshots/roles-logins/register.png)
![Borrowed books summary](./images/screenshots/roles-logins/borrowed-books-summary.png)
![Study space bookings summary](./images/screenshots/roles-logins/study-space-summary.png)
![Scrollable patron user dropdown](./images/screenshots/roles-logins/scrollable-user-dropdown.png)
![Settings - accounts](./images/screenshots/roles-logins/settings-accounts.png)
![Settings - notifications](./images/screenshots/roles-logins/settings-notifications.png)

Admin
![Admin dashboard portal - manage books](./images/screenshots/roles-logins/admin/manage-books.png)
![Admin dashboard portal - borrow requests management](./images/screenshots/roles-logins/admin/borrow-request-mngt.png)
![Admin dashboard portal - space booking](./images/screenshots/roles-logins/admin/space-booking.png)

Librarian
![Librarian interface](./images/screenshots/roles-logins/librarian/librarian-interface.png)
![Librarian - borrowed books & spaces](./images/screenshots/roles-logins/librarian/borrowed-books-spaces.png)

Themes
![Linen light](./images/screenshots/roles-logins/themes/linen-light.png)
![Linen dark](./images/screenshots/roles-logins/themes/linen-dark.png)
![Mist light](./images/screenshots/roles-logins/themes/mist-light.png)
![Mist dark](./images/screenshots/roles-logins/themes/mist-dark.png)
![Sand light](./images/screenshots/roles-logins/themes/sand-light.png)
![Sand dark](./images/screenshots/roles-logins/themes/sand-dark.png)
![Nature light](./images/screenshots/roles-logins/themes/nature-light.png)
![Nature dark](./images/screenshots/roles-logins/themes/nature-dark.png)

```
