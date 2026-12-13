Library Management System
A full-stack web app that helps readers find books, manage a reading list, borrow books and book study spaces, with librarian tools in the API and a book review and star rating feature.
	Link
Live app (frontend)	https://library-management-system-nine-phi-19.vercel.app
Live API (backend)	https://library-management-system-gg28.onrender.com
Repository	https://github.com/Martin-nyiha/library-management-system
The backend runs on a free Render instance that sleeps when idle, so the first request can take up to 50 seconds to respond. Demo logins for the librarian and patron accounts are provided in the submission document.
________________________________________
1. Why This Project Matters (UN SDG Alignment)
This project supports SDG 4: Quality Education.
•	Access to learning: anyone can search a catalog, save a reading list and request books online.
•	Shared study spaces: patrons can book study spaces fairly, with no double-booking.
•	Better choices: book reviews and star ratings help readers find quality books.
•	Fair service: role-based access keeps librarian tools separate from patron tools.
________________________________________
2. Features
Area	What users can do
Authentication	Register, log in, JWT-protected routes, patron and librarian roles
Catalog	Browse, search, filter by genre, sort and page through books
Reading list	Add and remove books from a personal reading list
Borrow requests	Request a book and track its status (requested, approved, returned) through the API
Overdue fines	Fine calculated on the backend for late returns
Space booking	Book a study space for a date and time, with overlap prevention
Librarian tools (API)	Add and manage books, approve borrow requests and manage bookings through role-protected API routes, demonstrated with the Postman collection
Advanced feature: Reviews and star ratings	Rate books 1 to 5 stars, write a comment, and edit or delete your own review
The client has no librarian admin screens yet. Librarian actions are available through the API only.
________________________________________
3. Tech Stack
Layer	Technology
Frontend	React 19, Vite, React Router, axios, Context API
Backend	NestJS, TypeScript
Database	PostgreSQL
ORM	Prisma
Auth	JWT, Passport, Guards, role decorator
Validation	class-validator, ValidationPipe
Testing	Jest, Supertest
Package manager	pnpm
Hosting	Render (API, Frankfurt), Vercel (client), Neon (database, Frankfurt)
________________________________________
4. Screenshots
Page	Screenshot
Book detail with reviews	Book detail with reviews

Star rating on book cards	Star rating on book cards

________________________________________
5. Project Structure
library-management-system/
├── api/            NestJS backend (Prisma, auth, books, reviews, bookings...)
├── client/         React frontend (Vite)
├── docs/           Postman collection and screenshots
├── postman/        Postman workspace files
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
________________________________________
6. Setup Instructions (Run Locally)
Requirements
•	Node.js 22
•	pnpm (npm install -g pnpm)
•	PostgreSQL (local, or hosted such as Neon)
•	Git
Step 1: Clone the repo
git clone https://github.com/Martin-nyiha/library-management-system.git
cd library-management-system
Step 2: Set up the backend
cd api
pnpm install
cp .env.example .env
Edit api/.env:
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/library"
JWT_SECRET="choose-a-long-random-string"
LIBRARIAN_EMAIL="librarian@example.com"
LIBRARIAN_PASSWORD="choose-a-strong-password"
FRONTEND_URL="http://localhost:5173"
To generate a strong JWT_SECRET:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
Never commit .env files. Then run:
pnpm prisma migrate dev
pnpm prisma db seed
pnpm start:dev
The API runs at http://localhost:3000. The seed creates the librarian from LIBRARIAN_EMAIL and LIBRARIAN_PASSWORD. Running it again resets that password.
Step 3: Set up the frontend (in a new terminal)
cd client
pnpm install
Create client/.env:
VITE_API_URL=http://localhost:3000
Then run:
pnpm dev
The app runs at http://localhost:5173.
Demo accounts
Role	How the account is created	Login
Librarian	Seed script, from LIBRARIAN_EMAIL and LIBRARIAN_PASSWORD in api/.env	Provided in the submission document
Patron	Register on the app's Register page (public registration always creates a patron)	Provided in the submission document
________________________________________
7. Running the Tests
cd api
pnpm test
These are unit tests with a mocked database. They cover authentication, borrow requests, bookings (overlapping bookings are rejected) and reviews (duplicate review rejected, average rating correct).
________________________________________
8. API Overview
Method	Endpoint	Access	Purpose
POST	/auth/register	Public	Create a patron account
POST	/auth/login	Public	Log in, get a JWT
GET	/books	Public	List, search, filter and page books
POST	/books	Librarian	Add a book
GET	/books/:bookId/reviews	Public	List reviews for a book
POST	/books/:bookId/reviews	Logged in	Add a star rating and comment
PATCH	/reviews/:id	Logged in (owner)	Edit a review
DELETE	/reviews/:id	Logged in (owner or librarian)	Delete a review
Genres, borrow requests and bookings: see the Postman collection. A full Postman collection is in docs/postman_collection.json. Set its baseUrl variable to http://localhost:3000 locally, or to the live API URL above, and fill in token and patronPassword yourself. No credentials are stored in the collection.
________________________________________
9. Deployment
See DEPLOYMENT.md for the steps taken and problems solved.
________________________________________
10. Author
Martin Mwangi Nyiha. Solo project, built end to end (backend, frontend, tests, deployment, documentation). See CONTRIBUTIONS.md.

