$ErrorActionPreference = 'Stop'
if (-not (Test-Path .venv)) { throw 'Run setup-windows.ps1 first.' }
& .\.venv\Scripts\python.exe .\gem_research.py
