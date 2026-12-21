"""Level tests for Mock 1. Run via `python run.py [level] [--solution]`."""
import importlib
import os
import unittest

Bank = importlib.import_module(os.environ.get("OA_IMPL", "bank")).Bank
DAY = 86_400_000


class TestLevel1(unittest.TestCase):
    def setUp(self):
        self.b = Bank()

    def test_create_and_duplicate(self):
        self.assertTrue(self.b.create_account(1, "acc1"))
        self.assertFalse(self.b.create_account(2, "acc1"))
        self.assertTrue(self.b.create_account(3, "acc2"))

    def test_deposit(self):
        self.b.create_account(1, "acc1")
        self.assertEqual(self.b.deposit(2, "acc1", 100), 100)
        self.assertEqual(self.b.deposit(3, "acc1", 50), 150)
        self.assertIsNone(self.b.deposit(4, "nope", 10))

    def test_transfer_happy(self):
        self.b.create_account(1, "a")
        self.b.create_account(2, "b")
        self.b.deposit(3, "a", 500)
        self.assertEqual(self.b.transfer(4, "a", "b", 200), 300)
        self.assertEqual(self.b.deposit(5, "b", 0 + 1), 201)

    def test_transfer_failures(self):
        self.b.create_account(1, "a")
        self.b.create_account(2, "b")
        self.b.deposit(3, "a", 100)
        self.assertIsNone(self.b.transfer(4, "a", "a", 10))      # same account
        self.assertIsNone(self.b.transfer(5, "a", "zzz", 10))    # missing target
        self.assertIsNone(self.b.transfer(6, "zzz", "a", 10))    # missing source
        self.assertIsNone(self.b.transfer(7, "a", "b", 101))     # insufficient
        self.assertEqual(self.b.transfer(8, "a", "b", 100), 0)   # exact balance is OK


class TestLevel2(unittest.TestCase):
    def setUp(self):
        self.b = Bank()
        for i, acc in enumerate(["c", "a", "b", "d"]):
            self.b.create_account(i + 1, acc)
            self.b.deposit(i + 10, acc, 1000)

    def test_sort_and_ties(self):
        self.b.transfer(20, "a", "b", 300)
        self.b.transfer(21, "c", "a", 300)
        self.b.transfer(22, "d", "a", 500)
        self.assertEqual(self.b.top_spenders(30, 3), ["d(500)", "a(300)", "c(300)"])

    def test_zero_outgoing_included_and_n_larger(self):
        self.b.transfer(20, "b", "a", 1)
        self.assertEqual(self.b.top_spenders(30, 10), ["b(1)", "a(0)", "c(0)", "d(0)"])

    def test_incoming_and_deposits_dont_count(self):
        self.b.deposit(20, "a", 9999)
        self.b.transfer(21, "b", "a", 5)
        self.assertEqual(self.b.top_spenders(30, 2), ["b(5)", "a(0)"])

    def test_failed_transfer_not_counted(self):
        self.b.transfer(20, "a", "b", 5000)
        self.assertEqual(self.b.top_spenders(30, 1), ["a(0)"])


class TestLevel3(unittest.TestCase):
    def setUp(self):
        self.b = Bank()
        self.b.create_account(1, "a")
        self.b.create_account(2, "b")
        self.b.deposit(3, "a", 1000)
        self.b.deposit(4, "b", 1000)

    def test_pay_ids_and_failures(self):
        self.assertEqual(self.b.pay(10, "a", 100), "payment1")
        self.assertIsNone(self.b.pay(11, "a", 10_000))  # insufficient -> no id consumed
        self.assertIsNone(self.b.pay(12, "zzz", 1))
        self.assertEqual(self.b.pay(13, "b", 100), "payment2")

    def test_pay_counts_as_outgoing(self):
        self.b.pay(10, "b", 250)
        self.b.transfer(11, "a", "b", 100)
        self.assertEqual(self.b.top_spenders(12, 2), ["b(250)", "a(100)"])

    def test_cashback_timing_boundary(self):
        pid = self.b.pay(10, "a", 199)  # cashback = 199*2//100 = 3
        self.assertEqual(self.b.get_payment_status(11, "a", pid), "IN_PROGRESS")
        self.assertEqual(self.b.deposit(10 + DAY - 1, "a", 0 + 1), 802)  # not yet
        # At exactly 10 + DAY the cashback applies BEFORE this deposit.
        self.assertEqual(self.b.deposit(10 + DAY, "a", 1), 806)
        self.assertEqual(self.b.get_payment_status(10 + DAY + 1, "a", pid), "CASHBACK_RECEIVED")

    def test_cashback_enables_transfer_at_due_time(self):
        self.b.pay(10, "a", 1000)  # balance 0, cashback 20 due at 10 + DAY
        self.assertEqual(self.b.transfer(10 + DAY, "a", "b", 20), 0)

    def test_cashback_not_outgoing(self):
        self.b.pay(10, "a", 500)
        self.b.top_spenders(10 + DAY, 1)  # triggers processing
        self.assertEqual(self.b.top_spenders(10 + DAY + 1, 1), ["a(500)"])

    def test_status_wrong_owner_or_missing(self):
        pid = self.b.pay(10, "a", 100)
        self.assertIsNone(self.b.get_payment_status(11, "b", pid))
        self.assertIsNone(self.b.get_payment_status(12, "a", "payment999"))
        self.assertIsNone(self.b.get_payment_status(13, "zzz", pid))

    def test_zero_cashback_still_received(self):
        pid = self.b.pay(10, "a", 10)  # 10*2//100 = 0
        self.assertEqual(self.b.get_payment_status(10 + DAY, "a", pid), "CASHBACK_RECEIVED")


class TestLevel4(unittest.TestCase):
    def setUp(self):
        self.b = Bank()
        self.b.create_account(1, "a")
        self.b.create_account(2, "b")
        self.b.deposit(3, "a", 1000)
        self.b.deposit(4, "b", 500)

    def test_merge_failures(self):
        self.assertFalse(self.b.merge_accounts(10, "a", "a"))
        self.assertFalse(self.b.merge_accounts(11, "a", "zzz"))
        self.assertFalse(self.b.merge_accounts(12, "zzz", "a"))

    def test_merge_balances_outgoing_and_deletion(self):
        self.b.transfer(5, "b", "a", 100)  # a=1100, b=400, b out 100
        self.b.transfer(6, "a", "b", 50)   # a=1050, b=450, a out 50
        self.assertTrue(self.b.merge_accounts(10, "a", "b"))
        self.assertEqual(self.b.deposit(11, "a", 0 + 1), 1501)
        self.assertIsNone(self.b.deposit(12, "b", 1))
        self.assertEqual(self.b.top_spenders(13, 5), ["a(150)"])
        self.assertTrue(self.b.create_account(14, "b"))  # fresh account
        self.assertEqual(self.b.top_spenders(15, 5), ["a(150)", "b(0)"])

    def test_merge_redirects_pending_cashback_and_payments(self):
        pid = self.b.pay(10, "b", 100)  # b=400, cashback 2 due 10+DAY
        self.b.merge_accounts(20, "a", "b")  # a=1400
        self.assertEqual(self.b.get_payment_status(21, "a", pid), "IN_PROGRESS")
        self.assertIsNone(self.b.get_payment_status(22, "b", pid))
        self.assertEqual(self.b.deposit(10 + DAY, "a", 1), 1403)
        self.assertEqual(self.b.get_payment_status(10 + DAY + 1, "a", pid), "CASHBACK_RECEIVED")

    def test_get_balance_history(self):
        self.b.transfer(10, "a", "b", 100)  # a=900
        self.b.deposit(20, "a", 50)         # a=950
        self.assertEqual(self.b.get_balance(30, "a", 3), 1000)
        self.assertEqual(self.b.get_balance(31, "a", 9), 1000)
        self.assertEqual(self.b.get_balance(32, "a", 10), 900)
        self.assertEqual(self.b.get_balance(33, "a", 25), 950)
        self.assertEqual(self.b.get_balance(34, "a", 34), 950)
        self.assertEqual(self.b.get_balance(35, "a", 1), 0)      # created at 1, balance 0
        self.assertIsNone(self.b.get_balance(36, "b", 1))       # b created at 2
        self.assertIsNone(self.b.get_balance(37, "zzz", 5))

    def test_get_balance_includes_cashback_at_due_time(self):
        self.b.pay(10, "a", 100)  # a=900, cashback 2 at 10+DAY
        t = 10 + DAY
        self.assertEqual(self.b.get_balance(t + 5, "a", t - 1), 900)
        self.assertEqual(self.b.get_balance(t + 6, "a", t), 902)

    def test_get_balance_after_merge(self):
        self.b.merge_accounts(10, "a", "b")  # a=1500
        self.assertEqual(self.b.get_balance(20, "a", 5), 1000)
        self.assertEqual(self.b.get_balance(21, "a", 10), 1500)
        self.assertIsNone(self.b.get_balance(22, "b", 5))
