# Event Ticket Booking System

A full-stack event ticket booking app (FastAPI + PostgreSQL backend, React + Tailwind frontend),
built test-first as part of the Incubyte TDD kata.

> **Status:** Parts 1 and 2 (auth, events, bookings, cancellation, seats) are complete — the
> backend is feature-complete. The React frontend (Part 3) is next. Screenshots, the final test report and the
> "My AI Usage" section will be completed before submission.

## Tech stack
- **Backend:** Python 3.11, FastAPI, SQLAlchemy 2, Alembic, PyJWT, bcrypt
- **Database:** PostgreSQL (SQLite is used only for the fast default test run)
- **Tests:** pytest, pytest-cov, FastAPI TestClient
- **Frontend (Part 3):** React, Vite, TypeScript, Tailwind CSS

## Run the backend locally

```bash
# 1. Have a PostgreSQL database ready (install it locally) and create an empty DB, e.g.:
#    createdb ticketing

# 2. Install dependencies
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 3. Configure
cp .env.example .env               # then set DATABASE_URL, JWT_SECRET etc.

# 4. Create tables and seed data
alembic upgrade head
python -m app.seed                 # admin account + 8 demo events (safe to re-run)

# 5. Start the API
uvicorn app.main:app --reload      # docs at http://localhost:8000/docs
```

**Seeded admin login:** the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
(defaults `admin@example.com` / `Admin@12345`). Public registration always creates a regular
user, so the seed script is the only way an admin account comes into existence.

## API

| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | public | always creates role `user` |
| POST | `/api/auth/login` | public | returns a JWT bearer token |
| GET | `/api/auth/me` | login | current user |
| POST | `/api/events` | admin | unique event code, future date |
| GET | `/api/events` | login | upcoming events, soonest first |
| GET | `/api/events/search` | login | `name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price` (combinable) |
| PUT | `/api/events/{id}` | admin | partial update |
| DELETE | `/api/events/{id}` | admin | blocked (409) if the event has bookings |
| POST | `/api/events/{id}/book` | login | body `{"tickets": 2}`; returns the booking |
| POST | `/api/events/{id}/add-seats` | admin | body `{"seats": 50}` |
| GET | `/api/bookings/me` | login | own bookings, newest first, each with its event and `can_cancel` |
| POST | `/api/bookings/{id}/cancel` | owner | only before the event starts; seats go back |

Errors are always JSON `{"detail": "<message>"}` (a single readable string, also for
validation problems) with 401 (not logged in), 403 (not allowed), 404, 409 (state conflict) or
422 (invalid input).

### Booking rules and how each is reported
| Rule | Result |
|---|---|
| Tickets must be a whole number >= 1 (`0`, `-1`, `2.5`, `"2"`, `true` rejected) | 422, seats unchanged |
| Tickets must not exceed seats available / event sold out | 422 with the seats left, seats unchanged |
| Event already started (at or after its start time) | 409 on book and on cancel |
| Booking stores user, event, tickets, **total = price at booking time x tickets**, booked-at time, status | `confirmed` / `cancelled` |
| Only the booking's owner can cancel (even admins cannot cancel others') | 403 |
| Cancelling twice | 409, seats returned exactly once |

### Preventing overselling
Seats are taken with one conditional `UPDATE ... WHERE seats_available >= n AND starts_at > now`
inside the same transaction that inserts the booking, so two simultaneous requests can never
both take the last seat. Cancelling flips `confirmed -> cancelled` with a conditional update, so
simultaneous cancels return seats only once. `tests/test_concurrency.py` proves both on
PostgreSQL (it forces all threads to read before any writes, and fails if the conditions are
removed).

### Design decisions
- Event codes are trimmed and upper-cased, so `abc-1` and `ABC-1` collide.
- Categories are stored lower-case; search by name/venue is a case-insensitive substring match
  (LIKE wildcards in the input are escaped).
- Seats are changed only through booking, cancelling and the add-seats endpoint, never via `PUT`, so
  seat counts cannot drift out of sync with bookings.
- Datetimes must carry a timezone and are stored in UTC. "Now" comes from `app/clock.py`
  so time-based rules are testable.
- Layers: routers (HTTP) -> services (rules) -> repositories (queries).

## Tests

```bash
cd backend
pytest                              # fast run on a throwaway SQLite file
TEST_DATABASE_URL=postgresql+psycopg2://user:pass@localhost:5432/ticketing_test pytest
pytest --cov=app --cov-report=term-missing
```

Current result: **97 passed, 96% coverage on PostgreSQL 17** (95 passed + 2 concurrency tests
skipped on the default SQLite run, since SQLite cannot take parallel writers). The tests drop and recreate tables, so
`TEST_DATABASE_URL` must point at a disposable database, never your development one.

## My AI Usage
_To be completed before submission._ AI-assisted commits carry a `Co-Authored-By` trailer and
raw chat exports go in `prompts/`.
