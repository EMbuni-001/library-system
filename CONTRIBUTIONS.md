# Individual Contribution Log (Solo Developer Submission)

## Developer

- **Role:** Full-Stack Solo Developer (Architecture, Backend API, Frontend UI/UX, Testing, and Production Deployment)

## Summary of Contributions

1. **Database Modeling & Seeding (`api/prisma/`):**
   - Designed normalized PostgreSQL schema with `Role`, `BorrowStatus`, and `BookingStatus` enums and relational models (`User`, `Genre`, `Book`, `BorrowRequest`, `Space`, `Booking`, `Review`).
   - Built an idempotent seed script using `skipDuplicates: true` populating genres, 100 catalog books, study spaces, patron/librarian accounts, and unique book reviews.
2. **Backend REST API & Security (`api/src/`):**
   - Implemented full CRUD for Books and Genres with DTO validation (`ValidationPipe` with `whitelist: true`), search, filtering, and pagination.
   - Built JWT authentication, password hashing with `bcrypt`, `@Roles('LIBRARIAN')` guards, rate limiting, and XSS input sanitization.
   - Implemented server-side study space overlap detection (`409 Conflict`), authoritative overdue fine calculation in KSh, and review similarity deduplication.
3. **Frontend Application & Design System (`client/src/`):**
   - Designed and implemented the Calm Sage & Warm Linen UI with persistent light/dark mode, background presets, mobile hamburger menu, and 5-section User Dropdown with live Quick Stats.
   - Built the isolated Landing Page, Catalog with debounced search and `"1-50 of 100"` pagination, Book Detail with collapsible reviews, Reading List with print support, Study Space booking UI, and Librarian Admin portals.
4. **Testing & Deployment (`api/test/`, Render, Vercel):**
   - Authored Jest unit tests and Supertest e2e tests covering fine calculation, booking conflicts, review deduplication, and role guards.
   - Deployed full-stack application to Render and Vercel with verified production CORS and SPA routing.
