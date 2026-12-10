import unittest
from backend.main import BUILTIN_LAYOUTS, health


class TestGridCraftBackend(unittest.TestCase):
    def test_health_endpoint(self):
        res = health()
        self.assertEqual(res["status"], "ok")
        self.assertEqual(res["service"], "gridcraft-api")

    def test_builtin_layouts_present(self):
        self.assertGreaterEqual(len(BUILTIN_LAYOUTS), 4)
        for layout in BUILTIN_LAYOUTS:
            self.assertGreater(len(layout["tiles"]), 0)


if __name__ == "__main__":
    unittest.main()
