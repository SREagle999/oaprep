# Ramp SWE (Backend) OA Prep

A strategy guide plus two timed mock exams in the CodeSignal Industry Coding Assessment format
(one problem, 4 progressive levels, 90 minutes). Python 3.10+, standard library only.

| Path | What it is |
|---|---|
| [`resources.md`](resources.md) | **Start here if data structures are new to you.** A crash course (sorting with keys, heaps, bisect, copying) and the 7 ICA patterns, with runnable examples, plus practice links |
| [`mock1_banking/`](mock1_banking/PROBLEM.md) | Mock 1 (90 min): accounts, top spenders, cashback payments, merge + balance history |
| [`mock2_file_storage/`](mock2_file_storage/PROBLEM.md) | Mock 2 (60 to 75 min): files, largest-N by prefix, users + capacity, backup / restore |

In each mock folder, read `PROBLEM.md` one level at a time, write your code in the starter file
(`bank.py` / `storage.py`) and run that level's tests:

```
cd mock1_banking
python run.py 1            # Level 1 against your code
python run.py              # every level
python run.py --solution   # check the reference solution.py
```

`solution.py` is the reference answer. Open it only after a timed attempt.

---


## 1. What you're walking into

Candidate reports from 2024 to 2026 consistently describe it like this:

- **Platform:** CodeSignal **Industry Coding Assessment** (sometimes called the "Industry Coding Framework").
- **Format:** **one** problem with **4 progressive levels**, **90 minutes** total.
- **Shape:** you implement a class, such as a bank, an in-memory DB or a file storage system. Each level adds methods, and later levels often change how earlier data has to be stored.
- **Testing:** each level has visible unit tests in the IDE, plus hidden ones. In most reports the next level unlocks only after you pass the current one.
- **Not LeetCode:** algorithms are rarely hard. The test is clean modeling, careful spec-reading and speed. Sorting with tie-breaks, dicts, heaps, `bisect` and timestamp handling cover about 95% of it.

Problem families people report (Ramp and other companies using the same format):

| Family | L1 | L2 | L3 | L4 |
|---|---|---|---|---|
| Banking | create / deposit / transfer | top spenders (sorted) | scheduled payments + cashback | merge accounts, balance at time T |
| File storage | add / get / delete | largest-N by prefix | users + capacity, merge users | backup / restore |
| In-memory DB | set / get / delete field | scan / scan-by-prefix | TTL on fields | look-back (get value at time T) |

## 2. Time budget (90 min)

| Level | Target finish | Notes |
|---|---|---|
| L1 | **~12 min** | Pure CRUD. Don't over-engineer, but **store objects, not raw ints** (see §3). |
| L2 | **~25 min** | Almost always "sort by X desc, tie-break by id asc, format as strings". |
| L3 | **~55 min** | Timestamps, TTL, scheduled events, or users/capacity. This is the hardest step up. |
| L4 | **~90 min** | Merge, backup/restore or history. Partial credit matters, so pass what you can. |

If you're stuck more than about 8 minutes on one failing test, re-read the spec for that method word by word. 80% of failures are spec misreads: wrong return type, `None` vs `False`, an inclusive vs exclusive boundary, or a missed tie-break.

## 3. The six rules that save the most time

1. **Make L1 extensible.** Use a small class or dataclass per entity (`Account`, `File`) even if L1 only needs one int. L3 and L4 will add `owner`, `created_at`, `history` and so on, and you don't want to rewrite.
2. **Time-driven systems: process pending events first.** Make every public method start with `self._process_until(timestamp)`. Cashbacks, TTL expiry and scheduled transfers then can't be forgotten.
3. **Events at the same timestamp:** the usual rule is that scheduled events at time `t` happen **before** the operation at `t`. Check the spec. `<=` vs `<` is the classic hidden-test failure.
4. **Return exactly what's asked.** `None` vs `""` vs `False` vs `[]`. String formats such as `"acc1(500)"` must match character for character.
5. **Sort with tuple keys:** `sorted(items, key=lambda x: (-x.size, x.name))`. Memorize this.
6. **Derive state rather than duplicating it when you can.** For example, compute "used capacity" by summing a user's files instead of keeping a counter that can drift. In OA-sized inputs the O(n) cost doesn't matter, and it avoids a whole class of bugs.

## 4. Python toolkit (have this in muscle memory)

```python
from dataclasses import dataclass, field
from collections import defaultdict
import heapq, bisect

@dataclass
class Account:
    balance: int = 0
    outgoing: int = 0
    history: list = field(default_factory=list)   # [(ts, balance)], never a bare [] default

# Top-N with tie-break, formatted
top = sorted(accts.items(), key=lambda kv: (-kv[1].outgoing, kv[0]))[:n]
return [f"{aid}({a.outgoing})" for aid, a in top]

# Scheduled events: min-heap keyed by due time (+ a seq number so ties never compare dicts)
heapq.heappush(self.events, (due_ts, self.seq, payload)); self.seq += 1
while self.events and self.events[0][0] <= ts:
    due, _, payload = heapq.heappop(self.events)

# Value at time T from an append-only history (timestamps increasing)
times = [t for t, _ in hist]
i = bisect.bisect_right(times, T) - 1      # last entry with t <= T
value = hist[i][1] if i >= 0 else None

# Prefix filter
[name for name in files if name.startswith(prefix)]

# Integer percentage (cashback etc.): use floor division, never floats
cashback = amount * 2 // 100

# Deep-ish snapshot for backups: copy the containers, don't alias them
snapshot = {k: (v.size,) for k, v in files.items() if v.owner == uid}
```

Gotchas:
- `dict` iteration during deletion raises an error. Iterate over `list(d.items())`.
- A mutable default argument (`def f(x=[])`) is shared between calls. Use `field(default_factory=list)` in dataclasses.
- Backups have to be **copies**. `self.backup[u] = self.files` aliases the live data and silently breaks restore.
- Merging two entities means moving **everything**: balance, outgoing totals, pending scheduled events, payment ownership and history lookups. List these out before coding.

## 5. Workflow inside CodeSignal

1. Read the **whole level spec** once quickly, then again slowly, marking return types and edge cases.
2. Read the visible tests. They show the exact formats and the edge cases they care about.
3. Code, run tests, fix. Use `print` debugging freely. Output shows in the console.
4. Before moving on, spend 60 seconds on hidden-test edge cases: nonexistent ids, duplicate creates, same source and target, zero or exact-boundary amounts, empty results.
5. At a level jump, decide in 1 to 2 minutes whether your data model needs changing. Refactor **now**, while everything is passing.

## 6. Tonight's plan

| When | What |
|---|---|
| Now (10 min) | Read this guide. Skim the toolkit in §4. |
| +10 to +70 min | Read [resources.md](resources.md) Parts 1 to 4 and run its snippets. Skip what you already know. |
| +70 to +160 min | **Mock 1 (Banking), timed 90 min.** Only reveal one level at a time in `PROBLEM.md`. |
| +160 to +180 min | Compare your code against `solution.py`. Note every bug you hit, since that's your personal pitfall list. |
| Optional | Mock 2 (File storage), timed 60 to 75 min. |
| 30 min before the OA | Re-read §3 and your pitfall list. Stop studying. Eat something. |

## 7. Day-of logistics
- Use the language you're fastest in. Python is the usual pick for this format.
- Quiet room, stable internet, laptop charging. CodeSignal may ask for webcam or screen-share proctoring, so check the invite email.
- The IDE has autocomplete but it's weaker than your editor's. Don't rely on it.
- Partial credit is real. A clean L1 to L3 with half of L4 is a solid result. Never leave a level with failing tests you could fix in 2 minutes just to start the next one.
