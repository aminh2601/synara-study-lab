"""Cache only the wheel pinned by the installed Pyodide lock file."""
import hashlib
import json
from pathlib import Path
import requests

base = Path(__file__).resolve().parents[1]/'node_modules/pyodide'
item = json.loads((base/'pyodide-lock.json').read_text())['packages']['numpy']
name = item['file_name']
response = requests.get('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+name, timeout=90)
response.raise_for_status()
if hashlib.sha256(response.content).hexdigest()!=item['sha256']:
    raise ValueError("Invalid NumPy download")
(base/name).write_bytes(response.content)
