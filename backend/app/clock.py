"""Single source of 'now', so time-dependent rules can be tested deterministically."""
from datetime import UTC, datetime


def now() -> datetime:
    return datetime.now(UTC)
