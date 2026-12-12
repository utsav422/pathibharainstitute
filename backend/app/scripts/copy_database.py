"""Copy table data from a source database into the configured target database.

Typical use: move local SQLite development data into production PostgreSQL on Contabo.

    # 1. On the server (with dev.db copied there), create the schema first:
    alembic upgrade head

    # 2. Preview row counts:
    SOURCE_DATABASE_URL="sqlite:///./dev.db" \
    TARGET_DATABASE_URL="postgresql+psycopg2://user:pass@localhost:5432/pathibhara" \
    python -m app.scripts.copy_database --dry-run

    # 3. Copy (use --wipe to clear existing target rows first):
    SOURCE_DATABASE_URL="sqlite:///./dev.db" \
    TARGET_DATABASE_URL="postgresql+psycopg2://user:pass@localhost:5432/pathibhara" \
    python -m app.scripts.copy_database --wipe

The script copies rows only; the target schema must already exist and be migrated to the
same Alembic revision as the source. IDs, JSON columns, booleans and timestamps are kept.
Uploaded files in UPLOAD_DIR are NOT copied - sync them separately (e.g. rsync/scp).
"""
from __future__ import annotations

import argparse
import os

from sqlalchemy import create_engine, func, select, text
from sqlalchemy.engine import Engine

import app.models  # noqa: F401  (register every model on Base.metadata)
from app.core.config import settings
from app.core.database import Base


def _make_engine(url: str) -> Engine:
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, pool_pre_ping=True, future=True, connect_args=connect_args)


def _revision(engine: Engine) -> str | None:
    with engine.connect() as conn:
        try:
            row = conn.execute(text("SELECT version_num FROM alembic_version")).first()
            return row[0] if row else None
        except Exception:
            return None


def _row_count(conn, table) -> int:
    return conn.execute(select(func.count()).select_from(table)).scalar_one()


def main() -> None:
    parser = argparse.ArgumentParser(description="Copy rows from a source DB into the target DB.")
    parser.add_argument("--source", default=os.getenv("SOURCE_DATABASE_URL", "sqlite:///./dev.db"))
    parser.add_argument("--target", default=os.getenv("TARGET_DATABASE_URL", settings.DATABASE_URL))
    parser.add_argument("--wipe", action="store_true", help="Delete existing target rows before copying.")
    parser.add_argument("--dry-run", action="store_true", help="Show row counts only, change nothing.")
    args = parser.parse_args()

    if args.source == args.target:
        raise SystemExit("Source and target are identical; refusing to run.")

    src = _make_engine(args.source)
    dst = _make_engine(args.target)

    src_rev, dst_rev = _revision(src), _revision(dst)
    print(f"source: {args.source}  (alembic {src_rev})")
    print(f"target: {args.target}  (alembic {dst_rev})")
    if src_rev and dst_rev and src_rev != dst_rev:
        raise SystemExit(
            f"Alembic revision mismatch ({src_rev} != {dst_rev}). "
            "Run `alembic upgrade head` on the target first."
        )

    # sorted_tables returns a foreign-key-safe insert order; reverse it for deletes.
    tables = [t for t in Base.metadata.sorted_tables if t.name != "alembic_version"]

    if args.dry_run:
        with src.connect() as s:
            for t in tables:
                print(f"  {t.name}: {_row_count(s, t)} rows")
        return

    copied = 0
    with src.connect() as s, dst.begin() as d:
        if args.wipe:
            for t in reversed(tables):
                d.execute(t.delete())
        for t in tables:
            rows = s.execute(select(t)).all()
            if rows:
                d.execute(t.insert(), [dict(r._mapping) for r in rows])
                copied += len(rows)
            print(f"  {t.name}: {len(rows)} rows")
    print(f"Done. Copied {copied} rows into {args.target}")


if __name__ == "__main__":
    main()
