# Mock 1: Banking System (90 minutes, 4 levels)

**Rules for realism:** set a 90-minute timer. Read **only the level you're on**. Scroll past the
spoiler break only after `python run.py <level>` passes. Implement everything in `bank.py`.

General rules for all levels:
- Every method takes `timestamp` (an int, in milliseconds) as its first argument.
  Timestamps across all calls are **strictly increasing**.
- All amounts are positive integers.
- Account ids are non-empty strings.

---

## Level 1: Basic operations

- `create_account(timestamp, account_id) -> bool`
  Creates a new account with balance 0. Returns `True` on success. Returns `False` if the account already exists.

- `deposit(timestamp, account_id, amount) -> int | None`
  Adds `amount` to the account. Returns the **new balance**, or `None` if the account doesn't exist.

- `transfer(timestamp, source_id, target_id, amount) -> int | None`
  Moves `amount` from source to target. Returns the **source's new balance**.
  Returns `None` if either account doesn't exist, if `source_id == target_id`, or if the source has
  insufficient funds.

Run: `python run.py 1`

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.** Don't scroll until Level 1 passes.

<br><br><br><br><br><br><br><br><br><br>

## Level 2: Top spenders

- `top_spenders(timestamp, n) -> list[str]`
  Returns the top `n` accounts by **total outgoing money**, formatted as `"<account_id>(<total_outgoing>)"`.
  Sort by outgoing total **descending**. Break ties by `account_id` **ascending** (lexicographic).
  Accounts with 0 outgoing are still included. If fewer than `n` accounts exist, return all of them.
  - "Outgoing" counts money **sent via `transfer`** (and, from Level 3, money spent via `pay`).
  - Deposits and incoming transfers do **not** count.

Run: `python run.py 2`

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.** Don't scroll until Level 2 passes.

<br><br><br><br><br><br><br><br><br><br>

## Level 3: Payments with cashback

- `pay(timestamp, account_id, amount) -> str | None`
  Withdraws `amount` from the account. Returns a payment id `"payment<k>"`, where `k` is a global
  counter starting at 1 and incremented on **every successful** `pay`, across all accounts.
  Returns `None` if the account doesn't exist or has insufficient funds.
  - The amount counts toward the account's **outgoing** total (Level 2).
  - **Cashback:** exactly `86400000` ms (24h) after the payment, the account receives a cashback of
    **2% of the amount, rounded down**: `amount * 2 // 100`.
  - Cashback scheduled for time `t` must be applied **before** any other operation at time `t`.
  - Cashback does **not** count as outgoing. A cashback of 0 is still "received".

- `get_payment_status(timestamp, account_id, payment_id) -> str | None`
  Returns `"IN_PROGRESS"` if the cashback hasn't been applied yet, `"CASHBACK_RECEIVED"` if it has.
  Returns `None` if the account doesn't exist, the payment doesn't exist, or the payment doesn't belong
  to this account.

Run: `python run.py 3`

<br><br><br><br><br><br><br><br><br><br>

> ⛔ **Spoiler break.** Don't scroll until Level 3 passes.

<br><br><br><br><br><br><br><br><br><br>

## Level 4: Merging and balance history

- `merge_accounts(timestamp, account_id_1, account_id_2) -> bool`
  Merges account 2 **into** account 1 and returns `True`. Returns `False` if the ids are equal or either
  account doesn't exist.
  - Account 1's balance increases by account 2's balance.
  - Account 1's outgoing total increases by account 2's outgoing total.
  - Any **pending cashback** of account 2 is paid to account 1 when it comes due.
  - Payments made by account 2 now belong to account 1: `get_payment_status(ts, account_id_1, pid)` works
    for them, and querying them via account 2 returns `None`.
  - Account 2 is deleted. A later `create_account` with the same id creates a fresh account.

- `get_balance(timestamp, account_id, time_at) -> int | None`
  Returns the account's balance **as of `time_at`** (`time_at <= timestamp`), meaning after all operations
  and cashbacks at or before `time_at`.
  Returns `None` if the account doesn't currently exist, or didn't exist yet at `time_at`.
  - For a merged-into account (account 1), its history before the merge is **its own**. Account 2's
    balance only shows from the merge time onward.

Run: `python run.py 4`, then `python run.py` to run every level.
