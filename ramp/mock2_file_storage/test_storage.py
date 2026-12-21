"""Level tests for Mock 2. Run via `python run.py [level] [--solution]`."""
import importlib
import os
import unittest

FileStorage = importlib.import_module(os.environ.get("OA_IMPL", "storage")).FileStorage


class TestLevel1(unittest.TestCase):
    def setUp(self):
        self.s = FileStorage()

    def test_add_get(self):
        self.assertTrue(self.s.add_file("/a.txt", 10))
        self.assertFalse(self.s.add_file("/a.txt", 99))
        self.assertEqual(self.s.get_file_size("/a.txt"), 10)
        self.assertIsNone(self.s.get_file_size("/nope"))

    def test_delete(self):
        self.s.add_file("/a.txt", 10)
        self.assertEqual(self.s.delete_file("/a.txt"), 10)
        self.assertIsNone(self.s.delete_file("/a.txt"))
        self.assertIsNone(self.s.get_file_size("/a.txt"))
        self.assertTrue(self.s.add_file("/a.txt", 7))


class TestLevel2(unittest.TestCase):
    def setUp(self):
        self.s = FileStorage()
        for name, size in [("/dir/b", 5), ("/dir/a", 5), ("/dir/c", 20), ("/other/x", 100), ("/dirx", 1)]:
            self.s.add_file(name, size)

    def test_prefix_sort_ties(self):
        self.assertEqual(self.s.get_n_largest("/dir/", 10), ["/dir/c(20)", "/dir/a(5)", "/dir/b(5)"])

    def test_limit_and_prefix_is_plain_string(self):
        self.assertEqual(self.s.get_n_largest("/dir", 2), ["/dir/c(20)", "/dir/a(5)"])
        self.assertEqual(self.s.get_n_largest("/dir", 10)[-1], "/dirx(1)")

    def test_empty(self):
        self.assertEqual(self.s.get_n_largest("/zzz", 3), [])
        self.s.delete_file("/other/x")
        self.assertEqual(self.s.get_n_largest("/other", 3), [])


class TestLevel3(unittest.TestCase):
    def setUp(self):
        self.s = FileStorage()

    def test_users_and_capacity(self):
        self.assertTrue(self.s.add_user("u1", 100))
        self.assertFalse(self.s.add_user("u1", 5))
        self.assertEqual(self.s.add_file_by("u1", "/f1", 60), 40)
        self.assertIsNone(self.s.add_file_by("u1", "/f2", 41))   # over capacity
        self.assertEqual(self.s.add_file_by("u1", "/f2", 40), 0)  # exact fit
        self.assertIsNone(self.s.add_file_by("ghost", "/f3", 1))

    def test_name_taken_across_users(self):
        self.s.add_user("u1", 100)
        self.s.add_file("/shared", 5)                              # admin owns it
        self.assertIsNone(self.s.add_file_by("u1", "/shared", 1))

    def test_delete_frees_capacity(self):
        self.s.add_user("u1", 50)
        self.s.add_file_by("u1", "/f1", 50)
        self.assertEqual(self.s.delete_file("/f1"), 50)
        self.assertEqual(self.s.add_file_by("u1", "/f2", 10), 40)

    def test_admin_add_file_by(self):
        self.assertIsNone(self.s.add_file_by("admin", "/big", 10**12))
        self.assertEqual(self.s.get_file_size("/big"), 10**12)

    def test_merge(self):
        self.s.add_user("u1", 100)
        self.s.add_user("u2", 50)
        self.s.add_file_by("u1", "/a", 30)
        self.s.add_file_by("u2", "/b", 20)
        self.assertEqual(self.s.merge_user("u1", "u2"), 100)       # 150 cap - 50 used
        self.assertIsNone(self.s.add_file_by("u2", "/c", 1))        # u2 gone
        self.assertEqual(self.s.delete_file("/b"), 20)
        self.assertEqual(self.s.add_file_by("u1", "/c", 120), 0)    # /b's space freed for u1
        self.assertTrue(self.s.add_user("u2", 5))                   # id reusable

    def test_merge_failures(self):
        self.s.add_user("u1", 10)
        self.assertIsNone(self.s.merge_user("u1", "u1"))
        self.assertIsNone(self.s.merge_user("u1", "ghost"))
        self.assertIsNone(self.s.merge_user("admin", "u1"))
        self.assertIsNone(self.s.merge_user("u1", "admin"))

    def test_get_n_largest_spans_users(self):
        self.s.add_user("u1", 100)
        self.s.add_file("/x/admin", 3)
        self.s.add_file_by("u1", "/x/u1", 9)
        self.assertEqual(self.s.get_n_largest("/x", 5), ["/x/u1(9)", "/x/admin(3)"])


class TestLevel4(unittest.TestCase):
    def setUp(self):
        self.s = FileStorage()
        self.s.add_user("u1", 100)
        self.s.add_user("u2", 100)

    def test_backup_restore_roundtrip(self):
        self.s.add_file_by("u1", "/a", 10)
        self.s.add_file_by("u1", "/b", 20)
        self.assertEqual(self.s.backup_user("u1"), 2)
        self.s.delete_file("/a")
        self.s.add_file_by("u1", "/c", 30)
        self.assertEqual(self.s.restore_user("u1"), 2)
        self.assertEqual(self.s.get_file_size("/a"), 10)
        self.assertIsNone(self.s.get_file_size("/c"))              # post-backup file wiped
        self.assertEqual(self.s.add_file_by("u1", "/d", 70), 0)     # usage is 30 again

    def test_backup_is_a_snapshot_not_alias(self):
        self.s.add_file_by("u1", "/a", 10)
        self.s.backup_user("u1")
        self.s.add_file_by("u1", "/later", 5)
        self.assertEqual(self.s.restore_user("u1"), 1)
        self.assertIsNone(self.s.get_file_size("/later"))

    def test_restore_skips_names_taken_by_others(self):
        self.s.add_file_by("u1", "/a", 10)
        self.s.add_file_by("u1", "/b", 10)
        self.s.backup_user("u1")
        self.s.delete_file("/a")
        self.s.add_file_by("u2", "/a", 1)                          # u2 grabs the name
        self.assertEqual(self.s.restore_user("u1"), 1)
        self.assertEqual(self.s.get_file_size("/a"), 1)            # still u2's

    def test_restore_without_backup_clears(self):
        self.s.add_file_by("u1", "/a", 10)
        self.assertEqual(self.s.restore_user("u1"), 0)
        self.assertIsNone(self.s.get_file_size("/a"))

    def test_missing_user(self):
        self.assertIsNone(self.s.backup_user("ghost"))
        self.assertIsNone(self.s.restore_user("ghost"))

    def test_backup_overwrite_and_empty(self):
        self.assertEqual(self.s.backup_user("u1"), 0)
        self.s.add_file_by("u1", "/a", 10)
        self.assertEqual(self.s.backup_user("u1"), 1)
        self.assertEqual(self.s.restore_user("u1"), 1)

    def test_merge_discards_user2_backup(self):
        self.s.add_file_by("u2", "/b", 10)
        self.s.backup_user("u2")
        self.s.merge_user("u1", "u2")
        self.s.add_user("u2", 100)
        self.assertEqual(self.s.restore_user("u2"), 0)             # fresh u2 has no backup
        self.assertEqual(self.s.get_file_size("/b"), 10)           # merged file belongs to u1, untouched
