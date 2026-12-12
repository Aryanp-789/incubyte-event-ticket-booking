# Evently — Incubyte Event Ticket Booking Kata

A full-stack event ticket booking SPA built with React, Tailwind CSS, Node.js, Express and MongoDB.

## Features

- User registration and JWT login; passwords are hashed with bcrypt.
- Admin-only event creation, update, deletion and seat additions.
- Upcoming events list and search/filter by name, venue, category, date and price.
- Ticket booking with whole-number validation and atomic seat decrement.
- Booking history and owner-only cancellation before event start.
- Booking stores ticket price at purchase time and total price.
- Responsive React interface with event discovery, booking history and admin create-event form.

## Technology

- Frontend: React 18, Vite, Tailwind CSS, Lucide React
- Backend: Node.js, Express, Mongoose
- Database: MongoDB (local or Atlas)
- Authentication: JWT + bcrypt
- Tests: Jest + Supertest

## Requirements

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas database

## Run locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `MONGODB_URI`, a long random `JWT_SECRET`, and `ADMIN_EMAIL`.
The account registered with the configured `ADMIN_EMAIL` receives the admin role. Keep this email private and do not expose admin registration in a public production deployment without an invitation/seed workflow.

```bash
npm run dev
```

API runs at `http://localhost:5000`. Check `GET /api/health`.

### 2. Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`).

Optionally create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## API overview

### Authentication
- `POST /api/auth/register` — `{ "name": "A", "email": "a@example.com", "password": "password123" }`
- `POST /api/auth/login` — `{ "email": "a@example.com", "password": "password123" }`

### Events
- `GET /api/events` — upcoming events
- `GET /api/events/search?name=music&venue=pune&category=concert&from=2026-12-01&to=2027-01-01&minPrice=100&maxPrice=1000`
- `POST /api/events` — admin; create event
- `PUT /api/events/:id` — admin; update event
- `DELETE /api/events/:id` — admin; delete event
- `POST /api/events/:id/add-seats` — admin; `{ "seats": 50 }`

Event payload:

```json
{
  "eventCode": "EVT001",
  "name": "Indie Music Night",
  "venue": "Pune Arena",
  "category": "concert",
  "startsAt": "2027-01-15T18:30:00.000Z",
  "ticketPrice": 500,
  "availableSeats": 100
}
```

### Bookings (Bearer token required)
- `POST /api/events/:id/book` — `{ "tickets": 2 }`
- `GET /api/bookings/me`
- `POST /api/bookings/:id/cancel`

## Important implementation notes

- Event code uniqueness is enforced by a MongoDB unique index. Duplicate-key errors return HTTP 409.
- Booking uses a conditional atomic event update and a MongoDB transaction so seats and booking records succeed or roll back together. Transactions require MongoDB running as a replica set; MongoDB Atlas supports this. A standalone local MongoDB server does not support transactions. For local transaction testing, run MongoDB as a single-node replica set.
- Booking only succeeds when the event is in the future and enough seats remain.
- Cancellation checks ownership, confirmed status and event start time; it restores seats in the same transaction.
- The UI is a starter application. Admin update/delete and add-seats controls are available through the API but should be added to the admin UI as a follow-up.

## Tests

```bash
cd backend
npm test
```

The included health endpoint test is a smoke test, not a complete business-logic suite. Extend it with integration tests for authentication, admin authorization, duplicate event codes, seat contention, booking, ownership and cancellation. Use a replica-set test database for transaction tests. Do not claim full coverage until these tests are implemented and run.

## Git workflow and TDD

Start a new repository for this kata. Create tests before the corresponding implementation, then commit the failing test, passing implementation and refactor separately where practical. Example:

```bash
git init
git add .
git commit -m "chore: initialize event booking project"
```

Continue with small, descriptive commits. Do not fabricate earlier commit dates or claim a Red-Green-Refactor history that did not happen.

## My AI Usage

This project was prepared with assistance from ChatGPT (OpenAI). AI assistance was used to:
- break down the kata requirements into backend, frontend, data-model and validation tasks;
- draft an initial project structure and implementation scaffolding;
- suggest API routes, validation rules, database models and README documentation;
- help identify important edge cases such as duplicate event codes, concurrent booking, ownership checks and cancellation timing.

The developer must review, run, test, debug and understand every part of the code before submission. Update this section to accurately describe any additional tools used and the actual changes made. Be prepared to explain the design decisions and limitations in an interview.

## AI prompt history

The `prompts/` directory is reserved for complete, unedited exports/copies of every AI conversation used for this assessment, as required by the assessment. Add the original exported conversation files there. Do not treat a summary or this README as a substitute for the complete history.

## Screenshots

Add genuine screenshots of your running application to `screenshots/` and embed them here before submission.

## Security checklist before deployment

- Use a strong, private JWT secret and never commit `.env`.
- Restrict admin account provisioning; do not rely on a publicly guessable email-based role rule in production.
- Add request validation/schema validation and pagination.
- Add complete automated tests, including transaction and concurrency tests.
- Review event deletion behavior when bookings already exist.
- Configure production CORS, HTTPS, logging and rate limits.
