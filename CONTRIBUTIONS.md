# Individual Contribution Log (Solo Developer Submission)

## Developer

- **Role:** Full-Stack Solo Developer (Architecture, Backend API, Frontend UI/UX, Testing and Production Deployment)

## Summary of Contributions

1. **Database Modeling & Seeding (`api/prisma/`):**
   - Designed normalized PostgreSQL schema with `Role`, `BorrowStatus`, and `BookingStatus` enums and relational models (`User`, `Genre`, `Book`, `BorrowRequest`, `Space`, `Booking`, `Review`).
   - Built an idempotent seed script using `skipDuplicates: true` populating genres, 100 catalog books, study spaces, patron/librarian accounts and unique book reviews.
2. **Backend REST API & Security (`api/src/`):**
   - Implemented full CRUD for Books and Genres with DTO validation (`ValidationPipe` with `whitelist: true`), search, filtering and pagination.
   - Built JWT authentication, password hashing with `bcrypt`, `@Roles('LIBRARIAN')` guards, rate limiting and XSS input sanitization.
   - Implemented server-side study space overlap detection (`409 Conflict`), authoritative overdue fine calculation in KSh and review similarity deduplication.
3. **Frontend Application & Design System (`client/src/`):**
   - Designed and implemented the Calm Sage & Warm Linen UI with persistent light/dark mode, background presets, mobile hamburger menu and 5-section User Dropdown with live Quick Stats.
   - Built the isolated Landing Page, Catalog with debounced search and `"1-50 of 100"` pagination, Book Detail with collapsible reviews, Reading List with print support, Study Space booking UI and Librarian Admin portals.
4. **Testing & Deployment (`api/test/`, Render, Vercel):**
   - Authored Jest unit tests and Supertest e2e tests covering fine calculation, booking conflicts, review deduplication and role guards.
   - Deployed full-stack application to Render and Netlify with verified production CORS and SPA routing.

## Unique Feature(s) (Beyond week 1-5 build)

- **Extensive Submit Borrow Request:** This is not just available in the book detail of every book but can also be accessed on the Reading List page. It allows a user to bulk select books to borrow and see those unavailable, which are already deselected.
- **Footer & Back to Top Button:** This enhances UX and improves page navigation. The footer also has a `Quick Navigation` section with links to `Home/Catalog`, `Reading List`, `Study Spaces` and `My Activity`. The footer also indicates the working hours.
- **Descriptive Study Spaces:** This is available on the Space Bookings page as a separate section and interlinked to the dropdown list selection.
- **Scrollable User Dropdown:** This includes a settings function with accounts and notifications as well as four new themes (`Linen`, `Mist`, `Sand` and `Nature`).
