"""
auth.py — Lightweight token-based authentication for the ANITS admin API.

Tokens are SHA-256(username + secret_key) stored in a module-level dict.
For production use JWT or a proper session store.
"""

import hashlib
import os
from functools import wraps
from flask import request, jsonify

SECRET_KEY  = os.getenv('SECRET_KEY', 'change-me-please')

# In-memory token store: { token: username }
_active_tokens: dict[str, str] = {}


def generate_token(username: str) -> str:
    raw   = f"{username}:{SECRET_KEY}:{os.urandom(16).hex()}"
    token = hashlib.sha256(raw.encode()).hexdigest()
    _active_tokens[token] = username
    return token


def revoke_token(token: str) -> None:
    _active_tokens.pop(token, None)


def get_username(token: str) -> str | None:
    return _active_tokens.get(token)


def require_auth(f):
    """
    Decorator: checks Authorization: Bearer <token> header.
    Injects `current_user` kwarg into the wrapped function.
    """
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid Authorization header'}), 401
        token    = auth_header.split(' ', 1)[1]
        username = get_username(token)
        if not username:
            return jsonify({'error': 'Invalid or expired token'}), 401
        return f(*args, current_user=username, **kwargs)
    return wrapper
