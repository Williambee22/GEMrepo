$ErrorActionPreference = 'Stop'
py -3 -m venv .venv
& .\.venv\Scripts\python.exe -m pip install --upgrade pip
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
Write-Host "Python environment ready. Edit .env, then run .\.venv\Scripts\python.exe .\gem_research.py"
