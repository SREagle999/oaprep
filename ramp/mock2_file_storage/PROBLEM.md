# Mock 2: Cloud File Storage (aim for 60 to 75 minutes, 4 levels)

Same rules: timer on, one level at a time, implement in `storage.py`, run `python run.py <level>`.
File names are non-empty strings such as `"/dir/a.txt"`. Sizes are positive integers.

---

## Level 1: Basic files

- `add_file(name, size) -> bool`: adds a file. `False` if a file with that name already exists.
- `get_file_size(name) -> int | None`: the file's size, or `None` if it doesn't exist.
- `delete_file(name) -> int | None`: deletes the file and returns its size, or `None` if it doesn't exist.

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.**

<br><br><br><br><br><br><br><br><br><br>

## Level 2: Largest files

- `get_n_largest(prefix, n) -> list[str]`
  Returns up to `n` files whose name **starts with** `prefix`, formatted `"<name>(<size>)"`.
  Sorted by size **descending**, ties broken by name **ascending**. Returns `[]` if none match.

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.**

<br><br><br><br><br><br><br><br><br><br>

## Level 3: Users and capacity

There is a built-in user `"admin"` with **unlimited** capacity. Files created with `add_file` belong to `"admin"`.

- `add_user(user_id, capacity) -> bool`: `False` if the user already exists.
- `add_file_by(user_id, name, size) -> int | None`
  Adds a file owned by `user_id` and returns the user's **remaining capacity** after adding it.
  Returns `None` if the user doesn't exist, the name is taken (by anyone), or the file would exceed the
  user's capacity. Filling the capacity exactly is allowed.
  - For `"admin"`, add the file and return `None`, because admin has no finite remaining capacity.
- `merge_user(user_id_1, user_id_2) -> int | None`
  Merges user 2 into user 1. User 1's capacity becomes the **sum** of both capacities, all of user 2's
  files now belong to user 1, and user 2 is deleted. Returns user 1's **remaining** capacity.
  Returns `None` if the ids are equal, either user doesn't exist, or either user is `"admin"`.
- `delete_file` (Level 1) works on any user's file and frees that user's capacity.

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.**

<br><br><br><br><br><br><br><br><br><br>

## Level 4: Backup and restore

- `backup_user(user_id) -> int | None`
  Saves a snapshot of the user's current files (names and sizes), replacing any previous backup.
  Returns the number of files backed up, or `None` if the user doesn't exist.
- `restore_user(user_id) -> int | None`
  Returns `None` if the user doesn't exist. Otherwise:
  1. Deletes **all** of the user's current files.
  2. If the user has no backup, stops and returns `0`.
  3. Otherwise re-creates each backed-up file **unless that name is now used by another user**, in which
     case it is skipped. Returns the number of files restored.
  - Capacity is not checked during restore.
  - When users merge, user 2's backup is discarded. User 1's backup is unchanged.
