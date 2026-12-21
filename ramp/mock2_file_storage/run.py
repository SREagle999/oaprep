"""Usage: python run.py [level ...] [--solution]
  python run.py 1          -> Level 1 tests against storage.py
  python run.py            -> all levels
  python run.py --solution -> all levels against solution.py (sanity check)
"""
import os
import sys
import unittest

args = sys.argv[1:]
if "--solution" in args:
    args.remove("--solution")
    os.environ["OA_IMPL"] = "solution"

import test_storage as test_bank  # noqa: E402  (must import after OA_IMPL is set)

levels = args or ["1", "2", "3", "4"]
suite = unittest.TestSuite()
for lvl in levels:
    suite.addTests(unittest.defaultTestLoader.loadTestsFromTestCase(getattr(test_bank, f"TestLevel{lvl}")))
result = unittest.TextTestRunner(verbosity=2).run(suite)
sys.exit(0 if result.wasSuccessful() else 1)
