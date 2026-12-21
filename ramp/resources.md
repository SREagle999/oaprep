# Ramp ICA: Crash Course and Resources

This assumes you know **hashing** (Python `dict` and `set`) and nothing else from data structures and
algorithms. It teaches the small set of extra tools the CodeSignal Industry Coding Assessment (ICA)
actually uses, shows the recurring problem patterns, and lists where to practice.

**Tonight:** read Parts 1 to 4 (about 60 minutes, and run the snippets as you go), then do
[Mock 1](mock1_banking/PROBLEM.md). Leave Part 6's practice list for later.

Every `python` code block in this file runs on its own. Paste it into a file or a REPL and change
things to see what happens. The `assert` lines are the "expected output".

---

## Part 1: What the ICA tests, and what it doesn't

The ICA asks you to **build a small in-memory backend**: a class whose methods are like API endpoints
(`deposit`, `transfer`, `add_file`, ...). Each of the 4 levels adds methods and new rules.

| You will NOT need | You WILL need |
|---|---|
| Graphs, trees, recursion, dynamic programming | Dicts holding objects (you already know hashing) |
| Writing your own sort or search | Sorting with a **key** and tie-breaks |
| Clever O(n log n) tricks | Doing things **in time order** (timestamps) |
| Memorized LeetCode solutions | Reading a spec precisely and matching return values exactly |

You only need three "algorithm" tools, and Python provides all of them as built-ins or library
functions: **sorting with a key** (`sorted`), a **heap** (`heapq`) and **binary search** (`bisect`).
You never implement them yourself. You only need to know what they do and when to use them.

---

## Part 2: Toolkit from zero

### 2.1 Big-O in five minutes

Big-O roughly means "how does the work grow as the data grows". Here `n` is the number of items.

| Operation | Cost | Plain English |
|---|---|---|
| `d[key]`, `key in d`, `d[key] = v` (dict/set) | O(1) | instant, however big |
| `lst.append(x)`, `lst[i]`, `lst[-1]` | O(1) | instant |
| `x in lst`, looping over everything | O(n) | look at every item once |
| `sorted(lst)` | O(n log n) | a bit more than looking at everything |
| `heapq.heappush` / `heappop` | O(log n) | very fast |
| `bisect.bisect_right` | O(log n) | very fast |

**ICA rule of thumb:** the test inputs are small, usually hundreds of calls. Looping over every account
or file inside a method is **fine**. Write the simple, correct version first and only optimize if a test
times out, which is rare.

### 2.2 Lists: ordered sequences

```python
nums = [5, 3, 8]
nums.append(1)                     # add to the end
assert nums == [5, 3, 8, 1]
assert nums[0] == 5 and nums[-1] == 1   # first, last
assert nums[:2] == [5, 3]          # slicing: the first 2 items, perfect for "top n"
assert nums[:100] == [5, 3, 8, 1]  # slicing past the end is safe: no error

# List comprehension: build a list from a loop in one line, with an optional filter
big = [x * 10 for x in nums if x > 4]
assert big == [50, 80]
```

### 2.3 Dicts: the moves you'll use constantly

```python
from collections import defaultdict

accounts = {"a": 100}
assert accounts.get("zzz") is None          # .get returns None instead of crashing
assert accounts.get("zzz", 0) == 0          # ...or a default you choose
assert accounts.pop("a", None) == 100       # remove and return; None if missing
assert accounts.pop("a", None) is None

# Loop over keys and values together
sizes = {"x.txt": 5, "y.txt": 7}
total = sum(size for name, size in sizes.items())
assert total == 12

# defaultdict: a missing key starts at a default (0, [], ...) automatically
spend = defaultdict(int)
spend["a"] += 50                            # no KeyError, it started at 0
groups = defaultdict(list)
groups["u1"].append("file1")
assert spend["a"] == 50 and groups["u1"] == ["file1"]

# Never add or remove keys while looping over a dict. Loop over a copy of the keys instead.
d = {"a": 1, "b": 2, "c": 3}
for k in list(d):                           # list(d) = snapshot of the keys
    if d[k] % 2 == 1:
        del d[k]
assert d == {"b": 2}
```

### 2.4 Tuples, and how Python compares them

A tuple is a fixed group of values: `(size, name)`. Python compares tuples **left to right**: it compares
the first items, and only on a tie does it look at the second item, and so on. That one fact powers
almost all ICA sorting.

```python
assert (1, "z") < (2, "a")      # 1 < 2 decides it, so "z" vs "a" is never checked
assert (2, "a") < (2, "b")      # first items tie, so the second decides
assert (-20, "c") < (-5, "a")   # negative numbers: bigger originals come first
```

### 2.5 Sorting with a key (the most important skill)

`sorted(items, key=f)` sorts by whatever `f(item)` returns. Return a tuple to get tie-breaks.
**To sort a number descending, negate it.**

```python
files = [("b.txt", 5), ("a.txt", 5), ("c.txt", 20)]

# "Sort by size descending, then name ascending": the classic ICA requirement
ranked = sorted(files, key=lambda f: (-f[1], f[0]))
assert ranked == [("c.txt", 20), ("a.txt", 5), ("b.txt", 5)]

# Then take the top n and format: filter -> sort -> slice -> format
top2 = [f"{name}({size})" for name, size in ranked[:2]]
assert top2 == ["c.txt(20)", "a.txt(5)"]

# Sorting dict entries: sort .items(), which gives (key, value) pairs
outgoing = {"bob": 300, "amy": 300, "cal": 500}
order = sorted(outgoing.items(), key=lambda kv: (-kv[1], kv[0]))
assert [k for k, v in order] == ["cal", "amy", "bob"]
```

`lambda f: (-f[1], f[0])` is just a tiny unnamed function: "given `f`, return `(-f[1], f[0])`".

Two traps:

```python
# Trap 1: numbers stored as strings sort alphabetically, not numerically
ids = ["payment10", "payment9", "payment2"]
assert sorted(ids) == ["payment10", "payment2", "payment9"]                 # wrong order!
assert sorted(ids, key=lambda s: int(s.removeprefix("payment"))) == ["payment2", "payment9", "payment10"]

# Trap 2: you can't negate a string. For "age ascending, name DESCENDING", sort twice:
# secondary key first, primary key last. Python's sort is *stable* (it keeps the existing order on ties).
people = [("ann", 30), ("bob", 25), ("cat", 30)]
people.sort(key=lambda p: p[0], reverse=True)   # name descending
people.sort(key=lambda p: p[1])                 # age ascending; ties keep name-descending order
assert people == [("bob", 25), ("cat", 30), ("ann", 30)]
```

### 2.6 Modeling things with classes (dataclasses)

Store an **object** per entity, not a bare number. When Level 3 adds "owner" or "created_at", you add a
field instead of rewriting everything.

```python
from dataclasses import dataclass, field

@dataclass
class Account:
    created_at: int
    balance: int = 0
    outgoing: int = 0
    history: list = field(default_factory=list)   # each Account gets its OWN list

accounts = {}                                      # id -> Account   (hashing does the lookup)
accounts["a"] = Account(created_at=1)
accounts["a"].balance += 100
assert accounts["a"] == Account(created_at=1, balance=100)

# Why default_factory: a plain `= []` would make every account share ONE list.
b1, b2 = Account(1), Account(2)
b1.history.append("x")
assert b2.history == []
```

### 2.7 `None`, `0`, `False` and "truthiness"

`0`, `""`, `[]`, `None` and `False` all count as "false" in an `if`. That causes real ICA bugs:

```python
balance = 0
assert not balance                 # `if not balance:` treats a real balance of 0 like "missing"!

found = None
assert found is None               # use `is None` to check for "missing"
assert (balance is None) is False  # 0 is NOT None, so this is correct

# Return exactly what the spec says: None vs False vs [] vs "" are different answers to the tests
def create(exists): return False if exists else True     # spec: bool
def lookup(d, k):   return d.get(k)                       # spec: value or None
assert create(True) is False and lookup({}, "x") is None
```

### 2.8 Strings

```python
name, size = "/dir/a.txt", 5
assert f"{name}({size})" == "/dir/a.txt(5)"        # f-strings: the format tests check
assert name.startswith("/dir/")                    # prefix match
assert "a,b,c".split(",") == ["a", "b", "c"]
assert ", ".join(["x", "y"]) == "x, y"
assert "acc10" < "acc9"                            # string order is character by character
```

### 2.9 Copies vs aliases

`b = a` does **not** copy a dict or list. Both names point at the *same* object. Backups need real copies.

```python
import copy

live = {"a.txt": 1}
alias = live                    # same object, two names
snap = dict(live)               # shallow copy: a new dict
live["b.txt"] = 2
assert alias == {"a.txt": 1, "b.txt": 2}   # the "backup" changed too: bug
assert snap == {"a.txt": 1}                # the real copy is unaffected

# If the values are themselves mutable (lists, objects), use deepcopy
nested = {"u1": ["f1"]}
deep = copy.deepcopy(nested)
nested["u1"].append("f2")
assert deep == {"u1": ["f1"]}
```

### 2.10 Heaps: "always give me the smallest, fast"

A **heap** is a list kept in a special order so that the **smallest item is always at index 0**.
Pushing and popping are cheap. Use it for **scheduled events**: push `(due_time, ...)`, and repeatedly
pop while the smallest due time is `<= now`.

```python
import heapq

events = []
heapq.heappush(events, (300, 1, "cashback for payment1"))
heapq.heappush(events, (100, 2, "cashback for payment2"))
heapq.heappush(events, (100, 3, "cashback for payment3"))
assert events[0] == (100, 2, "cashback for payment2")   # smallest is always at [0]

now, done = 150, []
while events and events[0][0] <= now:                    # process everything due by `now`
    due_time, _, what = heapq.heappop(events)
    done.append(what)
assert done == ["cashback for payment2", "cashback for payment3"]
assert events == [(300, 1, "cashback for payment1")]     # not due yet, still waiting
```

**Why the middle number (a counter)?** If two events have the same time, Python compares the *next*
tuple item. If that's a dict or an object, Python can't compare it and crashes:

```python
import heapq

h = []
heapq.heappush(h, (5, {"id": "a"}))
try:
    heapq.heappush(h, (5, {"id": "b"}))   # tie on 5, so it tries to compare the dicts
    raise AssertionError("expected a TypeError")
except TypeError:
    pass                                   # fix: (time, counter, payload) with counter = 1, 2, 3...
```

> **Heaps feel shaky?** At ICA scale, a plain list of pending events that you scan and sort on every
> call is also fine: `due = sorted(e for e in pending if e[0] <= now)`. A correct slow version beats
> a buggy fast one.

### 2.11 Binary search with `bisect`: "find my place in a sorted list"

Binary search finds a position in a **sorted** list by repeatedly halving it, like opening a phone book
in the middle. You use it for **"what was the value at time T?"** questions over a history list.

`bisect.bisect_right(sorted_list, x)` returns **how many items are `<= x`**. So `bisect_right(...) - 1`
is the index of the **last item at or before `x`**.

```python
import bisect

times    = [1, 10, 20]        # when the balance changed (always appended in order, so sorted)
balances = [0, 900, 950]      # the balance right after each change

def balance_at(t):
    i = bisect.bisect_right(times, t) - 1     # last change at or before t
    return balances[i] if i >= 0 else None    # i == -1 means "before anything existed"

assert balance_at(0) is None
assert balance_at(1) == 0       # exactly at a change: includes that change
assert balance_at(15) == 900
assert balance_at(20) == 950
assert balance_at(999) == 950
```

> **No-bisect fallback:** loop backwards and return the first entry with `time <= t`. It's O(n), and
> that's fine for the ICA.

---

## Part 3: The seven ICA patterns

Almost every ICA level is one of these. Learn to spot them from the spec wording.

### P1 Registry (CRUD): "create / get / delete X"

A dict from **id to object**. Every method checks whether the id exists, then acts.

```python
from dataclasses import dataclass

@dataclass
class File:
    size: int
    owner: str = "admin"

class Storage:
    def __init__(self):
        self.files = {}                       # name -> File

    def add(self, name, size):
        if name in self.files:
            return False
        self.files[name] = File(size)
        return True

    def delete(self, name):
        f = self.files.pop(name, None)
        return None if f is None else f.size

s = Storage()
assert s.add("a", 5) is True and s.add("a", 9) is False
assert s.delete("a") == 5 and s.delete("a") is None
```

### P2 Ranked query: "top n ... sorted by ... ties broken by ..."

Always the same four steps: **filter, sort with a tuple key, slice `[:n]`, format.**

```python
files = {"/d/b": 5, "/d/a": 5, "/d/c": 20, "/x/z": 99}

def n_largest(prefix, n):
    matches = [(name, size) for name, size in files.items() if name.startswith(prefix)]  # filter
    matches.sort(key=lambda t: (-t[1], t[0]))                                              # sort
    return [f"{name}({size})" for name, size in matches[:n]]                               # slice + format

assert n_largest("/d/", 2) == ["/d/c(20)", "/d/a(5)"]
assert n_largest("/nope", 3) == []
```

### P3 Time-driven events: "after 24 hours ...", "scheduled ..."

**Every public method first processes everything that has come due.** Then nothing gets forgotten,
and "the event at time t happens before the operation at t" is handled automatically by `<=`.

```python
import heapq

class Bank:
    DELAY = 1000

    def __init__(self):
        self.balance = {}
        self.pending = []          # heap of (due_time, counter, account, amount)
        self.counter = 0

    def _process(self, now):                       # call FIRST in every public method
        while self.pending and self.pending[0][0] <= now:
            _, _, acc, amount = heapq.heappop(self.pending)
            self.balance[acc] += amount

    def deposit(self, now, acc, amount):
        self._process(now)
        self.balance[acc] = self.balance.get(acc, 0) + amount
        return self.balance[acc]

    def pay(self, now, acc, amount):
        self._process(now)
        self.balance[acc] -= amount
        self.counter += 1
        heapq.heappush(self.pending, (now + self.DELAY, self.counter, acc, amount * 2 // 100))
        return self.balance[acc]

b = Bank()
b.deposit(0, "a", 1000)
assert b.pay(10, "a", 500) == 500
assert b.deposit(1009, "a", 0) == 500      # cashback due at 1010, not yet
assert b.deposit(1010, "a", 0) == 510      # due exactly now: applied BEFORE this deposit
```

### P4 Expiry (TTL): "set with a time-to-live", "expires after ..."

Store an **expiry time** next to the value and check it **when reading**. Don't try to delete things
on a timer. This is called *lazy expiry*. Pay attention to whether the spec's window is
`[start, start + ttl)` (expired *at* `start + ttl`), which is the most common, or inclusive.

```python
class TTLStore:
    def __init__(self):
        self.data = {}                              # key -> (value, expires_at or None)

    def set(self, now, key, value, ttl=None):
        self.data[key] = (value, None if ttl is None else now + ttl)

    def _alive(self, now, key):
        item = self.data.get(key)
        return item is not None and (item[1] is None or now < item[1])

    def get(self, now, key):
        return self.data[key][0] if self._alive(now, key) else None

    def keys(self, now):                            # scans must skip expired entries too
        return sorted(k for k in self.data if self._alive(now, k))

s = TTLStore()
s.set(10, "k", "v", ttl=5)
s.set(10, "forever", "x")
assert s.get(14, "k") == "v"
assert s.get(15, "k") is None                       # expired exactly at 10 + 5
assert s.keys(20) == ["forever"]
```

### P5 History and look-back: "value at timestamp T", "balance as of"

Keep an **append-only list of `(time, value)`** each time the value changes, then use `bisect` (2.11).
Since ICA timestamps only increase, the list is sorted for free.

```python
import bisect

class History:
    def __init__(self):
        self.times, self.values = [], []

    def record(self, t, v):
        if self.times and self.times[-1] == t:      # several changes at one timestamp: keep the last
            self.values[-1] = v
        else:
            self.times.append(t)
            self.values.append(v)

    def at(self, t):
        i = bisect.bisect_right(self.times, t) - 1
        return self.values[i] if i >= 0 else None

h = History()
h.record(5, 100); h.record(9, 70); h.record(9, 60)
assert (h.at(4), h.at(5), h.at(8), h.at(9), h.at(50)) == (None, 100, 100, 60, 60)
```

### P6 Merge: "merge account/user B into A"

No new tool here, just a **checklist**. Write it out before coding: everything B owns or is
referenced by must move to A.

```text
[ ] Validate: ids differ, both exist, neither is special (e.g. "admin")?
[ ] Numbers: balance, capacity, outgoing totals...  A += B
[ ] Owned items: files, payments...  owner B -> A
[ ] Pending future events for B (cashback, scheduled transfers) -> now go to A
[ ] Lookups: queries via A must find B's old items; queries via B must return None
[ ] B's extra data: backups, history -> keep, move or discard (read the spec!)
[ ] Delete B, so the id can be created again later as a fresh entity
```

**Design tip that makes merges easy:** have pending events and records point at an **id you can
re-point** (`payment.owner = "A"`), instead of copying data around.

### P7 Snapshot / backup / restore

Store a **copy** (2.9) of the relevant state. On restore, clear the current state, then rebuild from the
copy, following the spec's conflict rules (for example, "skip names now owned by someone else").

```python
files = {"a": ("u1", 10), "b": ("u2", 5)}            # name -> (owner, size)
backups = {}

def backup(user):
    backups[user] = [(n, size) for n, (o, size) in files.items() if o == user]   # copied tuples
    return len(backups[user])

def restore(user):
    for n in [n for n, (o, _) in files.items() if o == user]:   # snapshot the keys, then delete
        del files[n]
    restored = 0
    for n, size in backups.get(user, []):
        if n not in files:                                      # conflict rule: skip taken names
            files[n] = (user, size)
            restored += 1
    return restored

assert backup("u1") == 1
files["c"] = ("u1", 3)          # created after the backup
del files["a"]
files["a"] = ("u2", 1)          # someone else grabbed the name
assert restore("u1") == 0       # "a" is taken, so skipped; "c" was wiped
assert "c" not in files
```

---

## Part 4: How to attack a level (the procedure)

1. **Read the spec twice.** First for the gist. The second time, write down for each method: its
   **return type**, its **failure cases**, and the **exact output format**.
2. **Read the visible tests.** They reveal formats and the edge cases the graders care about.
3. **Name the pattern(s)** from Part 3. "Top n sorted by" is P2. "After X ms" is P3. "Expires" is P4.
   "At time T" is P5. "Merge" is P6. "Backup" is P7.
4. **Decide the data model** before coding. What's the dict key? What fields does the object need?
   At a level jump: does the old model still fit? Refactor **now**, while all tests pass.
5. **Write the failure checks first** (`if missing: return None`), then the happy path.
6. **Run the tests.** Fix the first failure only, then rerun.
7. **Hidden-test sweep (60 seconds):** nonexistent ids? Duplicate create? Same source and target?
   Exactly-at-the-boundary amount or time? Empty result? Ties in sorting? Zero values?

Use about 12 minutes for L1, 13 for L2, 30 for L3 and 35 for L4. Partial credit counts, so a fully
passing level is worth more than a half-built next one.

## Part 5: Debugging under time pressure

- **Read the failing test's expected vs actual output** before touching code. The difference usually
  names the bug: order, format, an off-by-one in time, or `None` vs `0`.
- **Print state** at the top of the failing method: `print(timestamp, self.accounts)`.
- **The usual suspects, in order:** a misread spec line, `<` vs `<=` at a time boundary, a missing tie-break,
  forgetting to process due events in one method, aliasing instead of copying, and `if x:` where you
  meant `if x is not None:`.
- **Stuck for 8+ minutes?** Re-read the spec for that one method, word by word. If it's still stuck, move to
  the next method in the level and come back.

---

## Part 6: Resources

### Official (CodeSignal)
- **CodeSignal practice area:** [app.codesignal.com/assessments/practice](https://app.codesignal.com/assessments/practice).
  Log in and try the IDE so its editor and test runner aren't new tomorrow. See
  [How do I practice coding questions on CodeSignal?](https://support.codesignal.com/hc/en-us/articles/21025134150423-How-do-I-practice-coding-questions-on-CodeSignal).
  There's no official ICA-specific practice test, so the mocks in this folder fill that gap.
- **What's being graded:** CodeSignal's [Industry Coding Framework datasheet (PDF)](https://discover.codesignal.com/rs/659-AFH-023/images/CodeSignal-Industry-Coding-Framework-Datasheet.pdf)
  describes the 4-level progressive format.

### Unofficial practice and write-ups
- [PaulLockett/CodeSignal_Practice_Industry_Coding_Framework](https://github.com/PaulLockett/CodeSignal_Practice_Industry_Coding_Framework):
  a community mock in the same style (an in-memory database). A good third mock after the two here.
- [Advice/Preparation for CodeSignal Industry Coding Framework Test](https://joshnroy.github.io/blog/codesignal-industry-coding-framework-test-advice):
  a candidate's reflections on pacing and preparation.

### LeetCode problems that train the same patterns
These are "design a class" problems, the closest LeetCode gets to the ICA. **Tonight, do at most 2**
(the ones marked ★). The mocks here are a better use of your time.

| Problem | Pattern | Level |
|---|---|---|
| ★ [Simple Bank System](https://leetcode.com/problems/simple-bank-system/) | P1 registry | Medium (easy in practice) |
| ★ [Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) | P5 history + bisect | Medium |
| [Design Authentication Manager](https://leetcode.com/problems/design-authentication-manager/) | P4 TTL | Medium |
| [Design Underground System](https://leetcode.com/problems/design-underground-system/) | P1 registry, aggregates | Medium |
| [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) | P2 ranked query | Medium |
| [Kth Largest Element in a Stream](https://leetcode.com/problems/kth-largest-element-in-a-stream/) | heap practice | Easy |
| [Snapshot Array](https://leetcode.com/problems/snapshot-array/) | P5 / P7 history and snapshots | Medium |
| [Design a Food Rating System](https://leetcode.com/problems/design-a-food-rating-system/) | P2 sort with tie-breaks, updates | Medium |
| [Stock Price Fluctuation](https://leetcode.com/problems/stock-price-fluctuation/) | heap + "lazy" stale entries | Medium |

### Python references (bookmark, skim the examples)
- [Sorting HOWTO](https://docs.python.org/3/howto/sorting.html): key functions, stability, multi-key sorts.
- [Tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html): lists, dicts, sets, comprehensions.
- [`dataclasses`](https://docs.python.org/3/library/dataclasses.html), [`collections`](https://docs.python.org/3/library/collections.html) (`defaultdict`, `Counter`),
  [`heapq`](https://docs.python.org/3/library/heapq.html), [`bisect`](https://docs.python.org/3/library/bisect.html), [`copy`](https://docs.python.org/3/library/copy.html).
- [Python TimeComplexity wiki](https://wiki.python.org/moin/TimeComplexity): the Big-O of every built-in operation.

### After the OA (for Ramp's later live rounds)
Later rounds are reported to be practical coding too, rather than puzzle-heavy. Keep practicing
"design a class" problems. If you want broader algorithm fundamentals, learn in this order:
arrays and strings, then two pointers, stacks and queues, binary search, heaps, BFS and DFS.
