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
- View "My Bookings" and cancel upcoming bookings
- Cancelling a booking frees its time slot for others
- Input validation and clear error messages on both the API and the UI
- Protected routes: booking pages need login, and users can only see and cancel their own bookings
- Automated tests for the API and the double-booking logic

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React (Vite), React Router, Axios |
| Auth | JSON Web Tokens, bcryptjs |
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
│       ├── pages/                    AuthForm, Rooms, MyBookings
│       ├── App.jsx                   routes, navbar, protected routes
│       └── main.jsx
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
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/rooms` | No | List rooms |
| GET | `/api/rooms/:id/bookings?date=YYYY-MM-DD` | No | Active bookings for a room on a date |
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
cd "Booking System"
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
JWT_SECRET=replace_with_a_long_random_string
```

`MONGO_URI_TEST` **must be a different database** from `MONGO_URI`, because the tests delete data. Generate a secret with:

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

Tests use Jest and Supertest and run against a separate test database.

```bash
cd Server
npm test
```

What the tests cover:

- **Database layer:** overlapping bookings in the same room are rejected, back-to-back bookings are allowed, different rooms can share a time, and cancelled bookings do not block new ones
- **API layer:** booking requires login, successful booking returns 201, duplicate and overlapping requests return 409, an end time before the start is rejected with 400, and cancelling frees the slot

Test result: 
 PASS  __tests__/booking.test.js
  √ rejects booking without login (23 ms)
  √ creates a booking (50 ms)
  √ rejects the same time slot (48 ms)
  √ rejects an overlapping booking (40 ms)
  √ allows a back-to-back booking (43 ms)
  √ rejects end time before start time (20 ms)
  √ cancelling frees the slot (113 ms)

 PASS  __tests__/bookingIndex.test.js
  Booking Overlap Prevention
    √ should reject overlapping bookings for same room (34 ms)
    √ should allow non-overlapping bookings for same room (16 ms)
    √ should allow different rooms to overlap (18 ms)
    √ should reject cancelled bookings from blocking new ones (14 ms)

Test Suites: 2 passed, 2 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        6.938 s, estimated 12 s
Ran all test suites.

The full output is saved in `docs/test-results.txt`. 

### Manual testing

I also tested these workflows by hand: registering a duplicate email, logging in with a wrong password, a short password, accessing protected pages when logged out, and checking that one user cannot see another user's bookings.

## Screenshots

| Screen | Image |
|---|---|
| Login | `docs/screenshots/login.png` |
| Rooms and booking form | `docs/screenshots/rooms.png` |
| Overlap rejected (409) | `docs/screenshots/conflict.png` |
| My Bookings | `docs/screenshots/my-bookings.png` |
| Passing tests | `docs/screenshots/tests.png` |

## AI development experience (Code0)

I used the Code0 VS Code extension during development. Each activity below lists what I asked, what it produced, what I checked myself and the outcome.

Entry 1: Repository walkthrough

Asked: to explain the repository structure.
How it helped: gave a summary of the client, server, models, routes, auth and slot-based overlap logic.
What I verified: (write only what you did) for example: opened each file it named, followed a booking from Rooms.jsx through client.js, the route, auth.js, bookingController.js and the Booking model, and confirmed the unique index matched its description.
Outcome: the summary matched the code, and it's the basis of the README architecture section.

Entry 2: Writing and running tests

Asked: to write tests for the booking overlap logic.
How it helped: produced four model-level tests (overlap rejected, adjacent allowed, different rooms allowed, cancelled doesn't block) plus the Jest setup.
What I verified and corrected:
Its setup used a fallback connection string and cleared data with deleteMany, which could have wiped my real database. I moved the tests to a separate MONGO_URI_TEST database, made the setup refuse to run without it, and removed the fallback from db.js.
Its report had the wrong date and was written before I'd run anything myself, so I reran npm test and used my own output.
I removed the unique index and checked that the overlap test failed. (Only write this after you've done it.)
Outcome: 4 model tests plus 7 API tests, 11 passing.


### 3. <!-- TODO -->

- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Outcome:**

## Known limitations

- Bookings must start and end on the hour or half hour, and last at most 4 hours.
- The "already booked" day view and the time pickers assume India Standard Time (IST) and show 08:00–20:00.
- Login tokens expire after 1 hour, and there is no token refresh.
- There are no admin roles. Rooms are added directly in the database.
- Users cannot edit a booking, only cancel it and book again.
- Passwords are checked for length only (minimum 6 characters).

## Possible improvements

- Admin screens to manage rooms
- Editing and rescheduling bookings
- Recurring bookings
- Refresh tokens and rate limiting on login
- Deployment (for example Render for the API and Vercel for the client)

## Author

Name: Aryan Sharma
email: aryansharma81828@gmail.com
