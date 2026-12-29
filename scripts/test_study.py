import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import study


class StudyTest(unittest.TestCase):
    def test_judge(self):
        self.assertEqual(study.evaluate(1, "print(42)", "run"), "42")
        with self.assertRaisesRegex(ValueError, "dataset"):
            study.evaluate(10, "dataset='TBD'", "check")
        with self.assertRaises(ValueError):
            study.evaluate(10, "exit(0)", "check")

    def test_submit(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "work"
            lab = root / "labs/lab10"
            lab.mkdir(parents=True)
            with patch.object(study, "ROOT", root):
                git = study.git
                git("init", "-b", "main")
                git("config", "user.name", "Test")
                git("config", "user.email", "test@example.org")
                git("init", "--bare", "../remote.git")
                git("remote", "add", "origin", "../remote.git")
                (lab / "main.py").touch()
                (lab / "submission.md").touch()
                (root / "PROGRESS.md").write_text("- [ ] Lab 10")
                git("add", ".")
                git("commit", "-m", "start")
                study.submit(10, "# test", "report")
                study.submit(10, "# test", "report")
                self.assertEqual(git("rev-list", "--count", "origin/main"), "2")
                self.assertEqual(git("show", "origin/main:PROGRESS.md"), "- [x] Lab 10")
                (lab / "main.py").write_text("# external")
                with self.assertRaises(ValueError):
                    study.submit(10, "# overwrite", "report")


if __name__ == "__main__":
    unittest.main()
