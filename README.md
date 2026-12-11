# Event Ticket Booking System

A full-stack event ticket booking app (FastAPI + PostgreSQL backend, React + Tailwind frontend),
built test-first as part of the Incubyte TDD kata.

> **Status:** Part 1 (foundation, auth, events API) is complete. Bookings (Part 2) and the
> React frontend (Part 3) are next. Screenshots, the final test report and the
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

## API (Part 1)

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

Errors are JSON: `{"detail": "..."}` with 401 (not logged in), 403 (not allowed),
404, 409 (conflict, e.g. duplicate code) or 422 (validation).

### Design decisions
- Event codes are trimmed and upper-cased, so `abc-1` and `ABC-1` collide.
- Categories are stored lower-case; search by name/venue is a case-insensitive substring match
  (LIKE wildcards in the input are escaped).
- Seats are changed only through the add-seats endpoint (Part 2), never via `PUT`, so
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

Current result: **50 passed, 95% coverage** (run on both SQLite and PostgreSQL 17). The tests drop and recreate tables, so
`TEST_DATABASE_URL` must point at a disposable database, never your development one.

## My AI Usage
_To be completed before submission._ AI-assisted commits carry a `Co-Authored-By` trailer and
raw chat exports go in `prompts/`.
