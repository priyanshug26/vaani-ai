"""Simple in-memory TTL cache for Sarvam AI credit optimisation."""

import hashlib
import time
from typing import Any, Optional


class TTLCache:
    def __init__(self, ttl_seconds: int = 1800, max_items: int = 256):
        self._ttl = ttl_seconds
        self._max_items = max_items
        self._store: dict[str, tuple[float, Any]] = {}

    def make_key(self, namespace: str, *parts: str) -> str:
        joined = "|".join(p.strip().lower() for p in parts)
        digest = hashlib.sha256(joined.encode("utf-8")).hexdigest()[:20]
        return f"{namespace}:{digest}"

    def get(self, key: str) -> Optional[Any]:
        item = self._store.get(key)
        if not item:
            return None
        expires_at, value = item
        if time.time() > expires_at:
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: str, value: Any) -> None:
        if len(self._store) >= self._max_items:
            oldest_key = min(self._store, key=lambda k: self._store[k][0])
            self._store.pop(oldest_key, None)
        self._store[key] = (time.time() + self._ttl, value)
