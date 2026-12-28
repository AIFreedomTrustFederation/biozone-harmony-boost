import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "checker", Path(__file__).resolve().parents[1] / "scripts/biozoe-production-check.py"
)
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)


class ProductionCheckerTests(unittest.TestCase):
    def test_mime_still_runs_after_origin_failure(self):
        found = checker.check_assets(
            b'<script src="/assets/entry.js"></script>'
            b'<link rel="stylesheet" href="/assets/app.css">'
            b'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
            checker.SITE,
        )
        with self.assertRaisesRegex(ValueError, "noncanonical"):
            checker.origin_check(found)
        calls = []
        result = checker.mime_check(found, lambda url, types: calls.append((url, types)))
        self.assertEqual(2, result["verified"])
        self.assertEqual(2, len(calls))
        self.assertTrue(all(checker.canonical(url) for url, _ in calls))
        self.assertIn("text/css", calls[0][1])

    def test_checks_remaining_first_party_assets_after_bad_mime(self):
        found = {("css", checker.SITE + "bad.css"), ("js", checker.SITE + "ok.js")}
        calls = []

        def get(url, _types):
            calls.append(url)
            if url.endswith("bad.css"):
                raise ValueError("wrong MIME")

        with self.assertRaisesRegex(ValueError, "wrong MIME"):
            checker.mime_check(found, get)
        self.assertEqual(2, len(calls))

    def test_missing_first_party_css_fails_not_skips(self):
        found = {("js", checker.SITE + "ok.js"),
                 ("css", "https://fonts.googleapis.com/css2")}
        with self.assertRaisesRegex(ValueError, "missing first-party"):
            checker.mime_check(found, lambda *_: None)


if __name__ == "__main__":
    unittest.main()
