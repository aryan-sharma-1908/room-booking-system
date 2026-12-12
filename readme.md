# Room Booking System

A full-stack MERN application for booking meeting rooms and labs. Users sign up, pick a room, choose a time and book it. The system **prevents double bookings** at the database level, so two people can never hold the same room at overlapping times.

## Problem it solves

Shared rooms (labs, meeting rooms, seminar halls) are often booked over chat or spreadsheets, which leads to clashes. This app gives each room a single source of truth: a booking is either accepted or rejected with a clear message.

## Features

- Register and log in with email and password (JWT authentication)
- View available rooms and their capacity
- See which times are already booked for a room on a chosen date
- Book a room for a date and time range (30-minute steps, up to 4 hours)
- Overlapping bookings for the same room are rejected (HTTP 409)
- View "My bookings" and cancel upcoming bookings
- Cancelling a booking frees its time slot for others
- Input validation and clear error messages on both the API and the UI
- Protected routes: rooms and bookings need login, and users can only see and cancel their own bookings
- Security hardening: rate limiting on login and register, password length limits (8 to 72 characters), a minimum JWT secret length checked at startup, and JWT algorithm pinning
- A booking window: bookings can only be made up to 90 days ahead, so one account cannot reserve a room indefinitely
- Responsive interface built with Tailwind CSS and shadcn/ui, with clear success, error and empty states
- Automated tests (13) for the API and the double-booking logic

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React (Vite), React Router, Axios |
| UI | Tailwind CSS, shadcn/ui |
| Auth | JSON Web Tokens, bcryptjs |
| Security | express-rate-limit |
| Testing | Jest, Supertest |
| AI tool | Code0 (VS Code extension) |

## Application architecture

```
Booking System/
├── Server/
│   ├── src/
│   │   ├── config/db.js              MongoDB connection
│   │   ├── models/                   User, Room, Booking
│   │   ├── controllers/              authController, bookingController
│   │   ├── routes/                   auth, rooms, bookings
│   │   ├── middleware/               auth (JWT check), errorHandler
│   │   ├── utils/slots.js            validates times and builds 30-minute slots
│   │   ├── app.js
│   │   └── server.js
│   ├── __tests__/                    Jest tests
│   └── .env.example
├── Client/
│   └── src/
│       ├── api/client.js             Axios instance that attaches the token
│       ├── components/ui/            shadcn/ui components
│       ├── pages/                    AuthForm, Rooms, Bookings (My bookings)
│       ├── App.jsx                   routes, navbar, protected routes
│       └── main.jsx
├── docs/                             test results and screenshots
└── README.md
```

Request flow: React page → Axios (adds the JWT) → Express route → auth middleware → controller → Mongoose model → MongoDB.

### How double booking is prevented

1. Every booking is split into 30-minute slots. A 10:00–11:00 booking stores the slots `[10:00, 10:30]`.
2. The Booking collection has a **unique index on `room` + `slots`**, applied only to bookings with status `active`.
3. If a second booking tries to store a slot that is already taken in the same room, MongoDB rejects it, and the API returns **409 Conflict**.
4. Cancelled bookings are excluded from the index, so their slots become free again.

Because the database itself enforces the rule, it also holds when two users click "Book" at the same moment, which a "check, then save" approach in application code can miss.

## API endpoints

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No (rate limited) | Create an account |
| POST | `/api/auth/login` | No (rate limited) | Log in and receive a JWT |
| GET | `/api/rooms` | Yes | List rooms |
| GET | `/api/rooms/:id/bookings?date=YYYY-MM-DD` | Yes | Active bookings for a room on a date |
| POST | `/api/bookings` | Yes | Create a booking |
| GET | `/api/bookings/mine` | Yes | List my bookings |
| PATCH | `/api/bookings/:id/cancel` | Yes | Cancel my booking |
| GET | `/api/health` | No | Server health check |

Example booking request:

```json
{
  "room": "<room id>",
  "title": "Sprint Planning",
  "start": "2026-12-15T10:00:00+05:30",
  "end": "2026-12-15T11:00:00+05:30"
}
```

## Setup and installation

### Prerequisites

- Node.js 20.19+ or 22.12+ (LTS recommended)
- MongoDB: a local server (with Compass) or a MongoDB Atlas cluster
- Git

### 1. Clone the repository

```bash
git clone https://github.com/aryan-sharma-1908/room-booking-system
cd "room-booking-system"
```

### 2. Backend

```bash
cd Server
npm install
```

Create `Server/.env` (see `.env.example`):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/room-booking
MONGO_URI_TEST=mongodb://127.0.0.1:27017/room-booking-test
JWT_SECRET=replace_with_a_random_string_of_at_least_32_characters
```

`MONGO_URI_TEST` **must be a different database** from `MONGO_URI`, because the tests delete data. The server refuses to start if `JWT_SECRET` is shorter than 32 characters. Generate a suitable secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Frontend

```bash
cd ../Client
npm install
```

### 4. Add some rooms

Rooms are added directly in the database (for example with MongoDB Compass), in the `rooms` collection:

```json
{ "name": "Lab 1", "capacity": 20 }
{ "name": "Conference Room A", "capacity": 10 }
{ "name": "Seminar Hall", "capacity": 50 }
```

## Running the application

Open two terminals.

```bash
# Terminal 1: backend (http://localhost:5000)
cd Server
npm run dev

# Terminal 2: frontend (URL is shown in the terminal, usually http://localhost:5173)
cd Client
npm run dev
```

Check the backend at `http://localhost:5000/api/health`, which should return `{"status":"ok"}`. Then open the frontend, register an account and book a room.

## Testing

Tests use Jest and Supertest and run against a **separate test database** (`MONGO_URI_TEST`), so real data is never touched.

```bash
cd Server
npm test
```

**Latest result: 2 test suites passed, 13 tests passed.**

| Suite | Tests | What it checks |
|---|---|---|
| `__tests__/bookingIndex.test.js` | 4 | Database layer: overlapping bookings in the same room are rejected, back-to-back bookings are allowed, different rooms can share a time, and cancelled bookings do not block new ones |
| `__tests__/booking.test.js` | 9 | API layer: rooms require login, a 100-character password is rejected, booking requires login, a valid booking returns 201, the same slot and an overlapping slot return 409, a back-to-back booking is accepted, an end time before the start returns 400, and cancelling frees the slot |

To check the tests are meaningful, I removed the unique index from the Booking model, confirmed the overlap tests failed, and then restored it.

The full output is saved in [`docs/test-results.txt`](docs/test-results.txt).

![Passing tests](docs/screenshots/tests.png)

### Manual testing

I also tested these workflows by hand: registering a duplicate email, logging in with a wrong password, a short password, accessing protected pages when logged out, and checking that one user cannot see another user's bookings.

## Screenshots

### Login

![Login page](docs/screenshots/login.png)

### Rooms and booking form

![Rooms and booking form](docs/screenshots/rooms.png)

### Overlapping booking rejected (409)

![Conflict message](docs/screenshots/conflict.png)

### My bookings

![My bookings](docs/screenshots/my-bookings.png)

## AI development experience (Code0)

I used the Code0 VS Code extension during development. Each activity below lists what I asked, what it produced, what I checked myself and the outcome. I treated its output as a draft to verify, not as something to accept.

### 1. Understanding the repository structure

- **What I asked Code0:** to explain the repository structure.
- **How it helped:** it summarised the client, server, models, routes, authentication and the slot-based overlap logic.
- **What I verified independently:** I checked its explanation against the actual files, and the structure it described was correct.
- **Outcome:** the summary matched the code and helped me write the architecture section of this README.

### 2. Generating tests for the booking model

- **What I asked Code0:** to write and run tests for the booking overlap logic.
- **How it helped:** it produced four database-level tests and a Jest setup.
- **What I verified and corrected:**
  - Its setup used a fallback connection string and cleared collections, which could have deleted my real data. I moved the tests to a separate `MONGO_URI_TEST` database, made the setup refuse to run without it, and removed the fallback from `db.js`.
  - Its results report was written before I had run anything and had the wrong date, so I re-ran `npm test` and used my own output.
  - Its tests built slot arrays by hand and did not call my `getSlots` helper, so I added Supertest API tests that exercise the real endpoints.
- **Outcome:** 4 database tests plus 9 API tests, all passing.

### 3. Tracing a booking request end to end

- **What I asked Code0:** to trace a `POST /api/bookings` request from the React form to the database.
- **How it helped:** it walked through the form, the Axios interceptor, the auth middleware, slot generation, validation and the unique index, and listed the status codes returned at each step.
- **What I verified independently:** I followed each file in the trace myself and tested each status code (401, 400, 404, 409, 201) in Postman.
- **Outcome:** the trace was accurate and confirmed that the booking owner comes from the verified token, not the request body.

### 4. Security review of the controllers

- **What I asked Code0:** to review the auth and booking controllers for bugs and security gaps.
- **How it helped:** it returned a prioritised list of findings, including missing rate limiting, public room schedules and booking titles, weak password limits, no JWT secret check, and unlimited booking length into the future.
- **What I verified and decided:** I confirmed that the issues it listed were present in my code, and I judged the overall risk to be medium for a project of this size. I fixed the findings that were quick and meaningful:
  - rate limiting on login and register
  - authentication on the room routes
  - password length limits (8 to 72 characters)
  - a JWT secret length check and algorithm pinning
  - a 90-day booking window
- **What went wrong along the way:** my first attempt added the auth middleware to the wrong router, which blocked registration. My new tests failed (8 of 13), which is how I found and fixed it.
- **Outcome:** the fixes are covered by tests, and all 13 tests pass. The remaining findings were rated lower risk and are listed under known limitations.

## Known limitations

- Bookings must start and end on the hour or half hour, last at most 4 hours, and start within the next 90 days.
- The "already booked" day view and the time pickers assume India Standard Time (IST) and show 08:00 to 20:00.
- Login tokens expire after 1 hour, and there is no token refresh.
- There are no admin roles. Rooms are added directly in the database.
- Users cannot edit a booking, only cancel it and book again.
- Email addresses are not format-checked beyond the browser's own validation, and name and title lengths are not capped.
- Login response time can reveal whether an email is registered, and the duplicate-email message on register confirms that an account exists.
- Room capacity is displayed but not enforced, because bookings do not record a party size.
- The day view only lists bookings that start on the selected date, so a booking that runs past midnight is not shown on the next day.
- CORS is open to all origins, which is fine for local development but should be restricted in production.

## Possible improvements

- Admin screens to manage rooms
- Editing and rescheduling bookings
- Recurring bookings
- Refresh tokens and per-account login lockout
- Email format validation and field length limits
- Deployment (for example Render for the API and Vercel for the client)

## Author

Aryan Sharma