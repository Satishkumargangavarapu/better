Write-Output "Starting backend (Flask)"
if (Test-Path .venv) {
  .\.venv\Scripts\Activate.ps1
}
python .\backend\app.py
