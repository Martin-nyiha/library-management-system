# Library Management System

> A full-stack web app that helps readers find books, manage a reading list, borrow books and book study spaces, with a librarian admin area and a book review and star rating feature.

**Live app (frontend):** https://YOUR-FRONTEND-URL
**Live API (backend):** https://YOUR-BACKEND-URL
**Repository:** https://github.com/YOUR-USERNAME/library-management-system

---

## 1. Why This Project Matters (UN SDG Alignment)

This project supports **SDG 4: Quality Education** (and optionally **SDG 10: Reduced Inequalities**).

- **Access to learning:** anyone can search a catalog, save a reading list and request books online.
- **Shared study spaces:** patrons can book study spaces fairly, with no double-booking.
- **Better choices:** book reviews and star ratings help readers find quality books.
- **Fair service:** role-based access keeps librarian tools separate from patron tools.

*(Edit these points so they match what your app really does.)*

---

## 2. Features

| Area | What users can do |
|---|---|
| Authentication | Register, log in, JWT-protected routes, patron and librarian roles |
| Catalog | Browse, search and filter books by genre |
| Reading list | Add and remove books from a personal reading list |
| Borrow requests | Request a book and track status (requested, approved, returned) |
| Overdue fines | Fine calculated on the backend for late returns |
| Space booking | Book a study space for a date and time, with overlap prevention |
| Admin tools | Manage books, approve borrow requests, manage bookings |
| **Advanced feature: Reviews and star ratings** | Rate books 1–5 stars, write a comment, see average rating on each book |

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT, Guards, role decorator |
| Validation | class-validator, ValidationPipe |
| Testing | Jest, Supertest |
| Hosting | Render (API), Vercel (client), YOUR-DB-HOST (database) |

---

## 4. Screenshots

| Page | Screenshot |
|---|---|
| Home / catalog | ![Catalog](docs/screenshots/catalog.png) |
| Book detail with reviews | ![Book detail](docs/screenshots/book-detail.png) |
| Star rating on book cards | ![Ratings](docs/screenshots/ratings.png) |
| Reading list | ![Reading list](docs/screenshots/reading-list.png) |
| Space booking | ![Booking](docs/screenshots/booking.png) |
| Admin dashboard | ![Admin](docs/screenshots/admin.png) |

---

## 5. Project Structure

```
library-management-system/
├── api/        NestJS backend (Prisma, auth, books, reviews, bookings...)
├── client/     React frontend
├── docs/       Postman collection and screenshots
├── README.md
└── DEPLOYMENT.md
```

---

## 6. Setup Instructions (Run Locally)

### Requirements
- Node.js 18 or newer
- PostgreSQL (local or hosted)
- Git

### Steps

**1. Clone the repo**
```bash
git clone https://github.com/YOUR-USERNAME/library-management-system.git
cd library-management-system
```

**2. Set up the backend**
```bash
cd api
npm install
cp .env.example .env
```
Edit `api/.env`:
```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/library"
JWT_SECRET="choose-a-long-random-string"
FRONTEND_URL="http://localhost:5173"
```
Then run:
```bash
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```
The API runs at `http://localhost:3000`.

**3. Set up the frontend** (in a new terminal)
```bash
cd client
npm install
```
Create `client/.env`:
```
VITE_API_URL=http://localhost:3000
```
Then run:
```bash
npm run dev
```
The app runs at `http://localhost:5173`.

### Demo accounts (from seed data)

| Role | Email | Password |
|---|---|---|
| Librarian | librarian@example.com | CHANGE-ME |
| Patron | patron@example.com | CHANGE-ME |

---

## 7. Running the Tests

```bash
cd api
npm run test        # unit tests (mocked Prisma)
npm run test:e2e    # end-to-end tests (Supertest)
```

**What is tested:**
- Role checks: a patron cannot use librarian-only routes (returns 403)
- Booking conflicts: overlapping bookings are rejected
- Fine calculation: correct amount for late returns
- Reviews: duplicate review rejected, rating limited to 1–5, average rating correct

---

## 8. API Overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Create account |
| POST | /auth/login | Public | Log in, get JWT |
| GET | /books | Public | List and search books |
| POST | /books | Librarian | Add a book |
| POST | /books/:id/reviews | Patron | Add a star rating and comment |
| GET | /books/:id/reviews | Public | List reviews for a book |
| ... | ... | ... | *(add the rest of your routes)* |

A full Postman collection is in `docs/postman_collection.json`.

---

## 9. Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the steps taken and problems solved.

---

## 10. Author

**Your Name**: solo project, built end to end (backend, frontend, tests, deployment, documentation).

