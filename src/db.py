"""Postgres connection pool + query helpers."""

import os
import logging
from typing import Optional
from contextlib import contextmanager
from pathlib import Path

logger = logging.getLogger(__name__)

_pool = None


def _load_env_local():
    """Load POSTGRES_URL from .env.local if not already in environment."""
    if os.environ.get("POSTGRES_URL"):
        return
    env_file = Path(__file__).resolve().parent.parent / ".env.local"
    if not env_file.exists():
        return
    for line in env_file.read_text().splitlines():
        line = line.strip()
        if line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        if key.strip() == "POSTGRES_URL":
            os.environ["POSTGRES_URL"] = val.strip()
            break


def _get_pool():
    """Lazy-initialize connection pool."""
    global _pool
    if _pool is not None:
        return _pool

    _load_env_local()
    database_url = os.environ.get("POSTGRES_URL")
    if not database_url:
        logger.warning("POSTGRES_URL not set — database disabled")
        return None

    try:
        import psycopg2
        from psycopg2 import pool as pg_pool
    except ImportError:
        logger.warning("psycopg2 not installed — database disabled")
        return None

    # Neon requires sslmode
    if "sslmode" not in database_url:
        database_url += "?sslmode=require"

    _pool = pg_pool.SimpleConnectionPool(1, 5, database_url)
    return _pool


@contextmanager
def get_conn():
    """Get a connection from the pool."""
    pool = _get_pool()
    if pool is None:
        yield None
        return

    conn = pool.getconn()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        pool.putconn(conn)


def init_db():
    """Create tables if they don't exist."""
    with get_conn() as conn:
        if conn is None:
            return
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS items (
                    id         SERIAL PRIMARY KEY,
                    created_at TIMESTAMPTZ DEFAULT NOW(),
                    name       TEXT NOT NULL,
                    status     TEXT NOT NULL DEFAULT 'pending'
                );
            """)


def insert_item(name: str, status: str = "pending") -> int:
    """Insert an item and return its ID."""
    with get_conn() as conn:
        if conn is None:
            raise RuntimeError("Database not configured")
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO items (name, status) VALUES (%s, %s) RETURNING id",
                (name, status),
            )
            return cur.fetchone()[0]


def list_items(limit: int = 50, offset: int = 0) -> list[dict]:
    """List items ordered by creation date."""
    with get_conn() as conn:
        if conn is None:
            return []
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, created_at, name, status
                FROM items
                ORDER BY created_at DESC
                LIMIT %s OFFSET %s
                """,
                (limit, offset),
            )
            columns = [desc[0] for desc in cur.description]
            rows = []
            for row in cur.fetchall():
                d = dict(zip(columns, row))
                if d.get("created_at"):
                    d["created_at"] = d["created_at"].isoformat()
                rows.append(d)
            return rows


def delete_item_by_id(item_id: int) -> bool:
    """Hard delete an item by ID."""
    with get_conn() as conn:
        if conn is None:
            return False
        with conn.cursor() as cur:
            cur.execute("DELETE FROM items WHERE id = %s", (item_id,))
            return cur.rowcount > 0
