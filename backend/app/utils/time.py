from datetime import datetime, timezone


def utcnow() -> datetime:
    """Naive UTC timestamp for consistent DB comparisons across Postgres and SQLite."""
    return datetime.now(timezone.utc).replace(tzinfo=None)
