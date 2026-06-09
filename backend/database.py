"""
database.py — SQLite setup and helpers for ANITS backend.

Tables:
  chat_logs   — every conversation turn with metadata
  pdf_docs    — uploaded PDF records + extracted text
  users       — admin users (hashed passwords)
"""

import sqlite3
import hashlib
import os
from datetime import datetime

DB_PATH = os.getenv('DATABASE_URL', 'instance/anits.db')


def get_db():
    """Return a new SQLite connection with row_factory set."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")   # better concurrent reads
    return conn


def init_db():
    """Create all tables if they don't exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS chat_logs (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                user_message TEXT    NOT NULL,
                bot_reply    TEXT    NOT NULL,
                language     TEXT    NOT NULL DEFAULT 'en',
                provider     TEXT    NOT NULL DEFAULT 'gemini',
                session_id   TEXT,
                created_at   TEXT    NOT NULL
            );

            CREATE TABLE IF NOT EXISTS pdf_docs (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                filename     TEXT    NOT NULL,
                original_name TEXT   NOT NULL,
                extracted_text TEXT  NOT NULL,
                page_count   INTEGER NOT NULL DEFAULT 0,
                uploaded_by  TEXT,
                created_at   TEXT    NOT NULL
            );

            CREATE TABLE IF NOT EXISTS users (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                username     TEXT    UNIQUE NOT NULL,
                password_hash TEXT   NOT NULL,
                role         TEXT    NOT NULL DEFAULT 'admin',
                created_at   TEXT    NOT NULL
            );
        """)
        # Seed default admin from .env if no users exist
        cur = conn.execute("SELECT COUNT(*) as c FROM users")
        if cur.fetchone()['c'] == 0:
            uname = os.getenv('ADMIN_USERNAME', 'admin')
            pwd   = os.getenv('ADMIN_PASSWORD', 'anits2025')
            phash = hashlib.sha256(pwd.encode()).hexdigest()
            conn.execute(
                "INSERT INTO users (username, password_hash, role, created_at) VALUES (?,?,?,?)",
                (uname, phash, 'admin', datetime.utcnow().isoformat())
            )
            conn.commit()


# ── Chat logs ─────────────────────────────────────────────────────────────────

def save_chat_log(user_message, bot_reply, language='en', provider='gemini', session_id=None):
    with get_db() as conn:
        conn.execute(
            """INSERT INTO chat_logs
               (user_message, bot_reply, language, provider, session_id, created_at)
               VALUES (?,?,?,?,?,?)""",
            (user_message, bot_reply, language, provider, session_id,
             datetime.utcnow().isoformat())
        )
        conn.commit()


def get_chat_logs(limit=200, offset=0):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM chat_logs ORDER BY id DESC LIMIT ? OFFSET ?",
            (limit, offset)
        ).fetchall()
        return [dict(r) for r in rows]


def get_chat_stats():
    with get_db() as conn:
        total     = conn.execute("SELECT COUNT(*) as c FROM chat_logs").fetchone()['c']
        by_lang   = conn.execute(
            "SELECT language, COUNT(*) as count FROM chat_logs GROUP BY language"
        ).fetchall()
        by_prov   = conn.execute(
            "SELECT provider, COUNT(*) as count FROM chat_logs GROUP BY provider"
        ).fetchall()
        return {
            'total': total,
            'by_language': {r['language']: r['count'] for r in by_lang},
            'by_provider': {r['provider']: r['count'] for r in by_prov},
        }


# ── PDF docs ──────────────────────────────────────────────────────────────────

def save_pdf_doc(filename, original_name, extracted_text, page_count, uploaded_by=None):
    with get_db() as conn:
        conn.execute(
            """INSERT INTO pdf_docs
               (filename, original_name, extracted_text, page_count, uploaded_by, created_at)
               VALUES (?,?,?,?,?,?)""",
            (filename, original_name, extracted_text, page_count, uploaded_by,
             datetime.utcnow().isoformat())
        )
        conn.commit()


def get_pdf_docs():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, filename, original_name, page_count, uploaded_by, created_at FROM pdf_docs ORDER BY id DESC"
        ).fetchall()
        return [dict(r) for r in rows]


def get_all_pdf_texts():
    """Return concatenated text from all PDFs — used for AI context injection."""
    with get_db() as conn:
        rows = conn.execute("SELECT original_name, extracted_text FROM pdf_docs").fetchall()
        return "\n\n".join(
            f"[Document: {r['original_name']}]\n{r['extracted_text'][:3000]}"
            for r in rows
        )


def delete_pdf_doc(doc_id):
    with get_db() as conn:
        row = conn.execute(
            "SELECT filename FROM pdf_docs WHERE id=?", (doc_id,)
        ).fetchone()
        if row:
            conn.execute("DELETE FROM pdf_docs WHERE id=?", (doc_id,))
            conn.commit()
            return row['filename']
        return None


# ── Auth ──────────────────────────────────────────────────────────────────────

def verify_user(username, password):
    phash = hashlib.sha256(password.encode()).hexdigest()
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE username=? AND password_hash=?",
            (username, phash)
        ).fetchone()
        return dict(row) if row else None
