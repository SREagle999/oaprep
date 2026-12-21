"""Reference solution for Mock 2. Don't open until you've done a timed attempt.

Design notes:
  * One flat dict name -> File(size, owner). Names are globally unique, so the
    "is this name taken?" check is a single lookup at every level.
  * Used capacity is DERIVED (sum over the user's files), not a counter. delete_file,
    merge and restore then can't leave a stale counter behind.
  * Backups store plain (name, size) tuples, i.e. copies, never references to live File objects.
"""
from dataclasses import dataclass

ADMIN = "admin"


@dataclass
class File:
    size: int
    owner: str


class FileStorage:
    def __init__(self):
        self.files: dict[str, File] = {}
        self.capacity: dict[str, int | None] = {ADMIN: None}   # None = unlimited
        self.backups: dict[str, list[tuple[str, int]]] = {}

    # ---------- helpers ----------
    def _used(self, user_id: str) -> int:
        return sum(f.size for f in self.files.values() if f.owner == user_id)

    def _remaining(self, user_id: str) -> int | None:
        cap = self.capacity[user_id]
        return None if cap is None else cap - self._used(user_id)

    # ---------- Level 1 ----------
    def add_file(self, name, size):
        if name in self.files:
            return False
        self.files[name] = File(size, ADMIN)
        return True

    def get_file_size(self, name):
        f = self.files.get(name)
        return f.size if f else None

    def delete_file(self, name):
        f = self.files.pop(name, None)
        return f.size if f else None

    # ---------- Level 2 ----------
    def get_n_largest(self, prefix, n):
        matches = [(name, f.size) for name, f in self.files.items() if name.startswith(prefix)]
        matches.sort(key=lambda t: (-t[1], t[0]))
        return [f"{name}({size})" for name, size in matches[:n]]

    # ---------- Level 3 ----------
    def add_user(self, user_id, capacity):
        if user_id in self.capacity:
            return False
        self.capacity[user_id] = capacity
        return True

    def add_file_by(self, user_id, name, size):
        if user_id not in self.capacity or name in self.files:
            return None
        remaining = self._remaining(user_id)
        if remaining is not None and size > remaining:
            return None
        self.files[name] = File(size, user_id)
        return self._remaining(user_id)

    def merge_user(self, user_id_1, user_id_2):
        if (user_id_1 == user_id_2 or ADMIN in (user_id_1, user_id_2)
                or user_id_1 not in self.capacity or user_id_2 not in self.capacity):
            return None
        self.capacity[user_id_1] += self.capacity.pop(user_id_2)
        for f in self.files.values():
            if f.owner == user_id_2:
                f.owner = user_id_1
        self.backups.pop(user_id_2, None)
        return self._remaining(user_id_1)

    # ---------- Level 4 ----------
    def backup_user(self, user_id):
        if user_id not in self.capacity:
            return None
        snap = [(name, f.size) for name, f in self.files.items() if f.owner == user_id]
        self.backups[user_id] = snap
        return len(snap)

    def restore_user(self, user_id):
        if user_id not in self.capacity:
            return None
        for name in [n for n, f in self.files.items() if f.owner == user_id]:  # copy keys before deleting
            del self.files[name]
        restored = 0
        for name, size in self.backups.get(user_id, []):
            if name not in self.files:
                self.files[name] = File(size, user_id)
                restored += 1
        return restored
