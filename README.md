# Stagepass — Event Ticket Booking System

A full-stack app for discovering events and booking tickets: a FastAPI + PostgreSQL REST API
and a React + Tailwind single-page app, built test-first for the Incubyte TDD kata.

- **Users** register, log in, browse and search upcoming events, book tickets, and view or
  cancel their bookings.
- **Admins** add, edit and delete events and add seats.

## Screenshots

| Log in | Events |
|---|---|
| ![Log in](docs/screenshots/01-login.png) | ![Events](docs/screenshots/02-dashboard.png) |
| **Search by category** | **Booking with live total** |
| ![Search](docs/screenshots/03-search.png) | ![Booking](docs/screenshots/04-booking.png) |
| **My bookings** | **Admin: manage events** |
| ![My bookings](docs/screenshots/05-my-bookings.png) | ![Admin](docs/screenshots/06-admin.png) |
| **Admin: add event** | **Mobile** |
| ![Add event](docs/screenshots/07-admin-add-event.png) | <img src="docs/screenshots/08-mobile.png" alt="Mobile" width="260"> |

## Tech stack
- **Backend:** Python 3.11, FastAPI, SQLAlchemy 2, Alembic, PyJWT, bcrypt
- **Database:** PostgreSQL (SQLite only for the quick default test run)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router
- **Tests:** pytest; Vitest + React Testing Library

## Run it locally

Requirements: Python 3.11+, Node 22+, PostgreSQL.

### 1. Backend

```bash
createdb ticketing                 # or: CREATE DATABASE ticketing;
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # set DATABASE_URL and JWT_SECRET
alembic upgrade head               # create tables
python -m app.seed                 # admin account + 8 demo events (safe to re-run)
uvicorn app.main:app --reload      # API on http://localhost:8000, docs at /docs
```

### 2. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

The dev server proxies `/api` to `http://localhost:8000`, so no extra configuration is needed.

**Admin login:** `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
(defaults `admin@example.com` / `Admin@12345`). Public registration always creates a regular
user; the seed script is the only way an admin account comes into existence.

## API

| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | public | always creates role `user` |
| POST | `/api/auth/login` | public | returns a JWT bearer token |
| GET | `/api/auth/me` | login | current user |
| POST | `/api/events` | admin | unique event code, future date |
| GET | `/api/events` | login | upcoming events, soonest first |
| GET | `/api/events/search` | login | `name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price` |
| PUT | `/api/events/{id}` | admin | partial update |
| DELETE | `/api/events/{id}` | admin | blocked (409) if the event has bookings |
| POST | `/api/events/{id}/book` | login | body `{"tickets": 2}` |
| POST | `/api/events/{id}/add-seats` | admin | body `{"seats": 50}` |
| GET | `/api/bookings/me` | login | own bookings, newest first, with event and `can_cancel` |
| POST | `/api/bookings/{id}/cancel` | owner | only before the event starts |

Errors are always `{"detail": "<readable message>"}` with 401, 403, 404, 409 or 422.

## Business rules

| Rule | How it is enforced |
|---|---|
| Event codes are unique (create and update), ignoring case | 409 |
| Tickets are a whole number >= 1 (`0`, `-1`, `2.5`, `"2"`, `true` rejected) | 422, seats unchanged |
| Tickets cannot exceed seats available | 422 with the seats left, seats unchanged |
| Started events cannot be booked or cancelled | 409 |
| A booking stores user, event, tickets, total (price at booking time x tickets), time, status | `confirmed` / `cancelled` |
| Only the owner can cancel (not even an admin) | 403 |
| No double cancel; seats return exactly once | 409 |

**No overselling:** seats are taken with a conditional `UPDATE ... WHERE seats_available >= n`
in the same transaction as the booking insert. Cancellation flips `confirmed -> cancelled` the
same way. `backend/tests/test_concurrency.py` forces simultaneous requests on PostgreSQL and
fails if either condition is removed.

## Design notes
- Backend layers: routers (HTTP) -> services (rules) -> repositories (queries).
- "Now" comes from `app/clock.py`, so time-based rules are tested deterministically.
- Datetimes must carry a timezone and are stored in UTC; the UI shows the viewer's local time.
- Seats change only through booking, cancelling and add-seats, never through `PUT`.
- The admin table lists upcoming events only (the API has no "all events" endpoint).
- The JWT is kept in `localStorage`: simple, but readable by injected scripts. An httpOnly
  cookie with CSRF protection would be the next hardening step.

## Tests

```bash
cd backend
pytest                             # quick run on a throwaway SQLite file
TEST_DATABASE_URL=postgresql+psycopg2://user:pass@localhost:5432/ticketing_test pytest --cov=app

cd ../frontend
npm test                           # or: npm run coverage
```

Tests drop and recreate tables, so `TEST_DATABASE_URL` must point at a disposable database.

| Suite | Result | Line coverage |
|---|---|---|
| Backend on PostgreSQL 17 | 98 passed | 96% |
| Frontend | 47 passed | 99% |

Full output: [docs/test-report.md](docs/test-report.md). On SQLite the 2 concurrency tests are
skipped.

## My AI Usage

**Tool:** Claude Code (Claude Sonnet 5.5), an AI coding agent working in the terminal.

**How it was used**
- Reading the assessment and breaking it into a three-part plan.
- Generating most of the backend and frontend code, the tests and this documentation, working
  red-green: failing tests committed first, then the implementation.
- Running the test suites, migrations and an end-to-end browser check, and taking the
  screenshots.

**What I decided:** the stack (FastAPI, PostgreSQL), how admins are created (seed script),
dropping Docker, the local database setup, and the order of work.

**Reflection:** AI helped me move fast. It turned the assessment into a clear plan and wrote most of the code and tests much quicker than I could have alone. I chose FastAPI and PostgreSQL, decided to create the admin with a seed script, and dropped Docker to keep the setup simple. I tested the app's features myself and asked for a cleaner UI because the first design looked childish. Since the AI wrote most of the code, next time I would review each step more closely as it is built, and I still want to understand the booking logic better, especially how it stops two people taking the last seat.

AI-assisted commits carry a `Co-Authored-By` trailer. Chat history is in [`prompts/`](prompts/).
