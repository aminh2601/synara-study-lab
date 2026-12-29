# SYNARA Research Lab · Windows acceptance

**Local workflow passed. Live acceptance remains open.** Run on one trusted machine. The static site cannot run Flask, GitHub authorization, Docker or the tutor.

## PowerShell

Start Docker Desktop with Linux containers. Install Python 3.12, Node.js with npm and Chrome. From an existing checkout run the following once, skipping the venv creation if it already exists.

```powershell
Set-Location D:\synara-study-lab
if (!(Test-Path .venv\Scripts\python.exe)) { py -3.12 -m venv .venv }
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
docker build --build-arg TORCH=1 -t synara-cpu runner
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad.exe .env
```

Save as UTF-8. The ignored .env is plaintext. Restrict access to your Windows account, keep it out of backups shared with others and never paste secrets in chat. Process environment variables take precedence. Leave blank credentials for local use.

Launch after setup or after editing .env. Stop with Ctrl+C before restarting.

```powershell
Set-Location D:\synara-study-lab
.\.venv\Scripts\python.exe scripts\study.py
```

Open [the dashboard](http://localhost:8000/#tracks). Keep this exact origin. Stop the server before backing up private. Local and GitHub profiles are separate. Existing local work stays local. Export a copy before switching if you want to carry it over.

## GitHub App

1. Sign in as **aminh2601**. [Register a GitHub App](https://github.com/settings/apps/new) owned by this account. Choose a unique name. Use homepage `http://localhost:8000` and callback `http://localhost:8000/callback`. Leave setup URL blank, webhooks inactive, device flow off and installation-time user authorization off. Choose **Only on this account**.
2. Select repository **Contents** read and write, **Metadata** read-only and account **Email addresses** read-only. No other permissions or events are needed. Generate a client secret. Copy the Client ID and secret to GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env. The user authorization flow needs neither an App ID nor a private key.
3. In Install App choose **Only select repositories** and select **synara-study-lab**. Restart the server. [Sign in](http://localhost:8000/login) and authorize the app. A verified primary email is required. Commits use the authenticated login and GitHub ID-based noreply address. Verify attribution on GitHub before relying on contribution counts.
4. On the dashboard confirm **aminh2601/synara-study-lab** and **main** (the current default branch). Select **Chỉ Accepted** to restrict uploads to passing submissions. Click **Bật đồng bộ**. Check the displayed destination. Reconnect after restart or token expiry. For protected branches select an existing permitted branch and use the usual PR process. GitHub contribution visibility depends on default-branch inclusion and profile settings.
5. Open the corresponding lecture and lab. Use your own implementation, run it, check the grade and review every Python file for sensitive content. Submit once and confirm the destination. Only Python files and grade.json go to GitHub. Reports and input remain local. Unchanged code can reuse the prior SHA. Retry a failed sync from history after resolving permissions.
6. Open the SHA in history. Confirm the author links to aminh2601 and inspect the diff under `submissions/<numeric-user-id>/labNN/<attempt-id>/`. Compare the source and grade with history. In PowerShell verify branch membership using the SHA from that link.

```powershell
git fetch origin main
$sha = Read-Host 'Submission SHA'
git show --no-patch --format='%H %an %ae' $sha
git branch -r --contains $sha
git diff-tree --no-commit-id --name-only -r $sha
```

## Optional OpenAI feedback

Use a project key from [API keys](https://platform.openai.com/api-keys) and a Responses-compatible model available to that project. Set OPENAI_API_KEY, TUTOR_MODEL and TUTOR_DAILY_LIMIT=2. Leave ENABLE_TUTOR=0 until you approve API costs. Then set it to 1 and restart. This does not alter the Codex provider or account. The daily limit counts attempts per learner in UTC and does not cap spend.

Open AI Tutor and try Give Hint on a non-private question. For Review Submission, select the relevant file and attach the report with methods, controls, logs and interpretation. Review the preview before each paid call. Expect five advisory scores of 0, 10 or 20 with evidence. Check missing evidence manually. Only the open file and report are attached. The official judge score stays separate. Tutor replies are transient. Save feedback you want to keep in your report. Disable the tutor and restart when finished.

## Colab

Export a backup first. Download Colab .ipynb, upload it through File → Upload notebook at [Colab](https://colab.research.google.com/), inspect the code and choose a free CPU runtime. Run all, edit inside the writefile cells, rerun, then File → Download → Download .ipynb with outputs. Import the download into a disposable draft first. Confirm filenames, code and stdout in the report, then run Docker again. Import replaces same-name files after confirmation. Preserve setup metadata and writefile headers. Arbitrary notebooks, GPU-only code, large logs and interactive inputs may need manual adaptation.

## Evidence and limits

| Check | Result |
|---|---|
| Windows Chrome and Flask | Opened lecture and lab views, Pyodide returned 3, Docker ran imported code. A disposable Lab 10 configuration scored 100/100. No coursework pushed. |
| Persistence | Cleared browser storage and restarted the Flask process on the same temporary SQLite database. Restored seeded lecture progress, editor draft, submission source, Accepted history and 100 score. OAuth re-login remains untested. |
| Notebook | Real browser download and import with a simulated extra module and output. Hosted Colab execution pending. |
| GitHub | Remote main reachable. OAuth identity, commit payload, branch update, retry and link rendering tested with fixtures. No real App installation, learner SHA or author attribution verified. |
| OpenAI | Mocked consent, quota and response handling only. No paid traffic. |
| Experiments | Local pilot produced 360 data rows. Docker reference tests cover ten labs. No reproduction of full paper training. |

## Curriculum audit

The schedule allocates 20 guided and 40 practice hours across A1–A7 plus 14 guided and 26 practice hours across B1–B6. All ten labs appear once in the core mapping. The 100 hours are a workload estimate. No timed cohort evidence supports a guaranteed duration. The dashboard credits whole modules by self-report.

The core has worked derivatives, quizzes, executable exercises and a research protocol. The advanced explanations originally contained 34–75 whitespace-separated units each before their tasks. The six additions give numerical checks and experiment guidance. Independent work still carries most of the depth. In particular Lab 10 can pass with four configuration variables. Require the run logs, paired comparisons and interpretation in labs/ASSESSMENT.md before treating that score as research competence.

Checked against [arXiv v1](https://arxiv.org/pdf/2412.05466v1), equation 4 uses real class mean first and synthetic feature second. KL for (0.5,0.5) versus (0.8,0.2) is about 0.22314. Equal distributions make the reciprocal singular. Algorithm 2 starts randomly and reselects after strictly more than patience stale epochs. The teaching trace fixes the initial arm and shares rewards for comparison. The epoch selector is a separate implementation variant. The UCB radius at t=16 and n=8 is 0.83255 under bounded independent rewards. Adaptive validation during SGD invalidates a direct stationary guarantee.

The linked trace distinguishes one-dimensional FID and supplied distances from full feature extraction. The 48-page manuscript cited in AUDIT.md was unavailable for fresh comparison. Full equation coverage, original datasets, training tables and actual learner time remain unverified.

## Repeat local tests

```powershell
$env:PYTHON = "$PWD\.venv\Scripts\python.exe"
npm.cmd run build
npm.cmd test
$env:RUN_DOCKER = '1'
$env:RUN_LIMITS = '1'
if (Test-Path reference-solutions\lab10.py) { $env:RUN_PRIVATE = '1' }
& $env:PYTHON -m unittest discover -s scripts -v
& $env:PYTHON research\pilot.py | Measure-Object -Line
```

The private instructor fixtures are excluded from Git. The pilot prints 361 lines including the header.
