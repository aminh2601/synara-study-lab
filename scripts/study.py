import json
import os
import re
import subprocess
import sys
import tempfile
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

from check_lab import ROOT, CONTRACT

HOST = "localhost:8000"


def git(*args):
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True,
                            encoding="utf8", errors="replace", timeout=45,
                            env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
    if result.returncode:
        raise ValueError(result.stderr or result.stdout)
    return result.stdout.strip()


def submit(number, code, report):
    folder = ROOT / "labs" / f"lab{number:02}"
    paths = [folder / "main.py", folder / "submission.md", ROOT / "PROGRESS.md"]
    names = [str(p.relative_to(ROOT)) for p in paths]
    if git("branch", "--show-current") != "main" or git("status", "--porcelain", "--", *names):
        raise ValueError("Kiểm tra nhánh main và commit các chỉnh sửa ngoài IDE trước khi nộp.")
    progress = paths[2].read_text("utf8")
    label = f"Lab {number:02}"
    progress = progress.replace("- [ ] " + label, "- [x] " + label)
    for path, content in zip(paths, [code, report, progress]):
        if path.read_text("utf8") != content:
            path.write_text(content, encoding="utf8")
    if git("status", "--porcelain", "--", *names):
        git("commit", "-m", "Submit " + label, "--", *names)
    git("push", "origin", "main")
    return "Đã đồng bộ GitHub · " + git("rev-parse", "--short", "HEAD")


def evaluate(number, code, action):
    with tempfile.TemporaryDirectory() as work:
        Path(work, "main.py").write_text(code, encoding="utf8")
        command = ["main.py"] if action == "run" else [
            "-c", f"import sys; sys.path.insert(0, {str(ROOT / 'scripts')!r}); "
            f"from check_lab import check; check({number}, 'main.py'); print('CHECK_OK')"]
        with tempfile.TemporaryFile() as log:
            result = subprocess.run([sys.executable, "-X", "utf8", *command], cwd=work,
                                    stdout=log, stderr=log, stdin=subprocess.DEVNULL, timeout=20)
            log.seek(max(0, log.tell() - 32000))
            output = log.read().decode("utf8", "replace").rstrip()
        if result.returncode or (action != "run" and not output.endswith("CHECK_OK")):
            raise ValueError(output or "Chương trình dừng trước khi hoàn thành test.")
        return output.removesuffix("CHECK_OK").rstrip() if action != "run" else output or "Chạy xong, không có output."


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        match = re.fullmatch(r"/api/([1-9]|10)/(load|run|check|submit)", self.path)
        if (not match or self.headers.get("Host") != HOST or
                self.headers.get("Origin") != "http://" + HOST or
                self.headers.get("Content-Type") != "application/json"):
            return self.send_error(403)
        number, action = int(match[1]), match[2]
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 500000:
                return self.send_error(413)
            data = json.loads(self.rfile.read(size))
            folder = ROOT / "labs" / f"lab{number:02}"
            if action == "load":
                reply = dict(code=(folder / "main.py").read_text("utf8"),
                             report=(folder / "submission.md").read_text("utf8"),
                             contract=CONTRACT.get(number, "Giữ nguyên tên hàm và tham số của đề."))
            else:
                code, report = data["code"], data["report"]
                if not isinstance(code, str) or not isinstance(report, str) or not code.strip():
                    raise ValueError("Cần nhập code Python.")
                output = evaluate(number, code, action)
                if action == "submit":
                    output += "\n" + submit(number, code, report)
                reply = dict(output=output)
        except subprocess.TimeoutExpired:
            reply = dict(error="Quá thời gian chạy. Nếu push bị ngắt, hãy nộp lại.")
        except (OSError, ValueError, KeyError, TypeError) as exc:
            reply = dict(error=str(exc))
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(reply).encode())


if __name__ == "__main__":
    os.chdir(ROOT / "website")
    print("http://" + HOST)
    HTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
