"""Reference solution for Mock 1. Don't open until you've done a timed attempt.

Design notes (the patterns that matter for the real OA):
  * Account is an object from Level 1, so later levels only ADD fields.
  * Every public method calls _process(timestamp) first, so scheduled cashbacks
    can never be forgotten, and "due at t happens before the op at t" is automatic.
  * Payments are records with an `owner` field. Merging just re-points owner, and
    the cashback heap stores payment ids, never account ids, so it never needs rewriting.
  * Balance history is an append-only list of (ts, balance), queried with bisect.
"""
import bisect
import heapq
from dataclasses import dataclass, field

CASHBACK_DELAY = 86_400_000
CASHBACK_PERCENT = 2


@dataclass
class Account:
    created_at: int
    balance: int = 0
    outgoing: int = 0
    hist_ts: list = field(default_factory=list)
    hist_bal: list = field(default_factory=list)

    def __post_init__(self):
        self.hist_ts.append(self.created_at)
        self.hist_bal.append(0)

    def set_balance(self, ts: int, new_balance: int) -> None:
        self.balance = new_balance
        if self.hist_ts[-1] == ts:          # several changes at one timestamp: keep the last
            self.hist_bal[-1] = new_balance
        else:
            self.hist_ts.append(ts)
            self.hist_bal.append(new_balance)


@dataclass
class Payment:
    owner: str
    cashback: int
    received: bool = False


class Bank:
    def __init__(self):
        self.accounts: dict[str, Account] = {}
        self.payments: dict[str, Payment] = {}
        self.pending: list[tuple[int, int, str]] = []   # (due_ts, seq, payment_id) min-heap
        self.payment_counter = 0

    # ---------- internal ----------
    def _process(self, ts: int) -> None:
        while self.pending and self.pending[0][0] <= ts:
            due_ts, _, pid = heapq.heappop(self.pending)
            p = self.payments[pid]
            acc = self.accounts[p.owner]
            acc.set_balance(due_ts, acc.balance + p.cashback)   # record at DUE time, not now
            p.received = True

    # ---------- Level 1 ----------
    def create_account(self, timestamp, account_id):
        self._process(timestamp)
        if account_id in self.accounts:
            return False
        self.accounts[account_id] = Account(created_at=timestamp)
        return True

    def deposit(self, timestamp, account_id, amount):
        self._process(timestamp)
        acc = self.accounts.get(account_id)
        if acc is None:
            return None
        acc.set_balance(timestamp, acc.balance + amount)
        return acc.balance

    def transfer(self, timestamp, source_id, target_id, amount):
        self._process(timestamp)
        src, tgt = self.accounts.get(source_id), self.accounts.get(target_id)
        if src is None or tgt is None or source_id == target_id or src.balance < amount:
            return None
        src.set_balance(timestamp, src.balance - amount)
        tgt.set_balance(timestamp, tgt.balance + amount)
        src.outgoing += amount
        return src.balance

    # ---------- Level 2 ----------
    def top_spenders(self, timestamp, n):
        self._process(timestamp)
        ranked = sorted(self.accounts.items(), key=lambda kv: (-kv[1].outgoing, kv[0]))
        return [f"{aid}({acc.outgoing})" for aid, acc in ranked[:n]]

    # ---------- Level 3 ----------
    def pay(self, timestamp, account_id, amount):
        self._process(timestamp)
        acc = self.accounts.get(account_id)
        if acc is None or acc.balance < amount:
            return None
        acc.set_balance(timestamp, acc.balance - amount)
        acc.outgoing += amount
        self.payment_counter += 1
        pid = f"payment{self.payment_counter}"
        self.payments[pid] = Payment(owner=account_id, cashback=amount * CASHBACK_PERCENT // 100)
        heapq.heappush(self.pending, (timestamp + CASHBACK_DELAY, self.payment_counter, pid))
        return pid

    def get_payment_status(self, timestamp, account_id, payment_id):
        self._process(timestamp)
        p = self.payments.get(payment_id)
        if account_id not in self.accounts or p is None or p.owner != account_id:
            return None
        return "CASHBACK_RECEIVED" if p.received else "IN_PROGRESS"

    # ---------- Level 4 ----------
    def merge_accounts(self, timestamp, account_id_1, account_id_2):
        self._process(timestamp)
        if account_id_1 == account_id_2:
            return False
        a1, a2 = self.accounts.get(account_id_1), self.accounts.get(account_id_2)
        if a1 is None or a2 is None:
            return False
        a1.set_balance(timestamp, a1.balance + a2.balance)
        a1.outgoing += a2.outgoing
        for p in self.payments.values():   # re-point ownership; heap entries stay valid
            if p.owner == account_id_2:
                p.owner = account_id_1
        del self.accounts[account_id_2]
        return True

    def get_balance(self, timestamp, account_id, time_at):
        self._process(timestamp)
        acc = self.accounts.get(account_id)
        if acc is None or time_at < acc.created_at:
            return None
        i = bisect.bisect_right(acc.hist_ts, time_at) - 1
        return acc.hist_bal[i]
