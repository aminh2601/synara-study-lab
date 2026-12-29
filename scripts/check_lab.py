"""Local smoke tests and focused core API checks (not a complete autograder)."""
from pathlib import Path
import argparse
import re
import runpy

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = {
    2: "Đặt tên hai vector khoảng cách L2 theo thứ tự S là single (global) và nearest (cụm gần nhất).",
    3: "Tạo random_samples và stratified_samples, mỗi biến chứa 60 bộ ba thuộc tính từ pool.",
    10: "Điền dataset, model, optimizer_steps_per_action và giữ ít nhất 5 seed khác nhau."
}

def check_core(number, ns):
    import numpy as np
    def fn(name):
        return ns[name]
    if number == 1:
        X = np.array([[1., 0.], [1., 2.], [-1., 1.]])
        y = np.array([0., 1., 1.])
        w = np.array([.2, -.3])
        eps = 1e-5
        numerical = np.array([(fn("loss")(w + eps * v, X, y) - fn("loss")(w - eps * v, X, y))/(2*eps) for v in np.eye(2)])
        np.testing.assert_allclose(fn("grad")(w, X, y), numerical, atol=1e-5)
    elif number == 2:
        np.testing.assert_allclose(fn("single"), [.02, np.sqrt(4.04), np.sqrt(4.04), 2, 4])
        np.testing.assert_allclose(fn("nearest"), [np.sqrt(4.0004), .2, .2, np.sqrt(8), 2])
    elif number == 3:
        pool = set(fn("pool"))
        rows = fn("random_samples")
        stratified = fn("stratified_samples")
        assert len(pool) == 60 and len(rows) == 60 and set(rows) <= pool, "Random coverage"
        assert len(stratified) == 60 and set(stratified) == pool, "Stratified coverage"
    elif number == 10:
        for key in ("dataset", "model"):
            assert isinstance(fn(key), str) and fn(key).strip().upper() not in ("", "TBD"), key
        steps = fn("optimizer_steps_per_action")
        assert type(steps) is int and steps > 0, "optimizer_steps_per_action"
        assert len(set(fn("seeds"))) >= 5, "seeds"
    elif number == 4:
        p = fn("normalize")([2., 3.])
        assert np.isclose(np.asarray(p).sum(), 1)
        assert np.all(np.asarray(p) >= 0)
        assert abs(fn("kl")([.8,.2],[.8,.2])) < 1e-8
        assert np.isclose(fn("fid1d")([-1,0,1],[0,1,2]), 1)
        np.testing.assert_allclose(fn("rankscale")([2,2,2]), .5)
    elif number == 5:
        assert fn("select")([0.,0.],[0,0],2.) in (0,1)
        assert fn("select")([4.,1.],[5,5],0.) == 0
        regret, counts, sums = fn("run")(123, "ucb", 2., 30)
        assert sum(counts) == 30 and regret >= 0
        assert all(0 <= r <= n for r,n in zip(sums, counts))
    elif number == 6:
        row = ("x",0,[1,2,3,4],.2)
        np.testing.assert_allclose(fn("scores")(row), [7/3,5], rtol=1e-5)
        rows = ns["rows"]
        selected = set(fn("top_by_class")(rows,0,1))
        assert len(selected) == len({r[1] for r in rows})
    elif number == 7:
        history = [(0,.8),(1,.3),(0,.2)]
        n,s = fn("recent_stats")(history, window=1)
        np.testing.assert_allclose(n, [1,0,0])
        np.testing.assert_allclose(s, [.2,0,0])
        n,s = fn("recent_stats")(history, gamma=.5)
        np.testing.assert_allclose(n, [1.25,.5,0])
        np.testing.assert_allclose(s, [.4,.15,0])
    elif number == 8:
        A = np.stack([np.eye(2) for _ in range(3)])
        b = np.zeros((3,2))
        x = np.array([1.,.5])
        fn("update")(A,b,0,x,.6)
        np.testing.assert_allclose(A[0], np.eye(2)+np.outer(x,x))
        np.testing.assert_allclose(b[0], .6*x)
        np.testing.assert_allclose(A[1], np.eye(2))
        index = np.asarray(fn("indices")(A,b,x,0.))
        np.testing.assert_allclose(index, [x @ np.linalg.solve(A[0],b[0]),0,0])
    elif number == 9:
        v,a = fn("values")("start",2,.9)
        assert a == "B" and np.isclose(v,.1)

def syntax():
    for p in sorted((ROOT/"labs").glob("lab*/main.py")):
        compile(p.read_text(encoding="utf-8"), str(p), "exec")
        assert (p.parent/"README.md").is_file()
        assert (p.parent/"submission.md").is_file()
    print("PASS: 10 lab starters, syntax and submission templates.")

def check(number, path=None):
    path = path or ROOT / "labs" / f"lab{number:02}" / "main.py"
    check_core(number, runpy.run_path(str(path), run_name="__lab_check__"))
    print(f"PASS Lab {number:02}: core API checks (not full grading).")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("lab", nargs="?", type=int, choices=range(1,11))
    group.add_argument("--syntax", action="store_true")
    group.add_argument("--completed", action="store_true")
    parser.add_argument("--isolated", action="store_true", help="Run learner code inside the Docker judge")
    args = parser.parse_args()
    def evaluate_lab(number):
        if not args.isolated:
            return check(number)
        from judge import grade
        folder = ROOT / "labs" / f"lab{number:02}"
        files = {p.name:p.read_text("utf8") for p in folder.glob("*.py") if not p.is_symlink()}
        result = grade("cli", number, files, "", "public", False)
        if result["status"] != "Accepted":
            raise ValueError(f"Lab {number:02}: {result['output']}")
        print(f"PASS Lab {number:02} public examples")
    if args.syntax:
        syntax()
    elif args.completed:
        syntax()
        text=(ROOT/"PROGRESS.md").read_text(encoding="utf-8")
        nums=[int(n) for n in re.findall(r"^-\s*\[[xX]\]\s*Lab\s+(\d{2})\b",text,re.M)]
        for number in nums:
            if not 1 <= number <= 10:
                raise ValueError(f"Invalid lab: {number}")
            evaluate_lab(number)
        print(f"Checked {len(nums)} lab(s) marked complete.")
    else:
        evaluate_lab(args.lab)

if __name__ == "__main__":
    main()
