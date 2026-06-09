@echo off
REM ─────────────────────────────────────────────────────────────
REM  ANITS Campus Assistant — One-command startup (Windows)
REM  Usage: Double-click start.bat  OR  run in Command Prompt
REM ─────────────────────────────────────────────────────────────

echo.
echo  ANITS Campus Assistant
echo  ----------------------------------------

REM ── 1. Backend setup ─────────────────────────────────────────
echo  Setting up backend...
cd backend

IF NOT EXIST ".env" (
    copy .env.example .env
    echo  Created backend\.env from template
    echo  Edit backend\.env to add your API keys
)

IF NOT EXIST "venv" (
    echo  Creating Python virtual environment...
    python -m venv venv
)

echo  Installing Python dependencies...
call venv\Scripts\activate
pip install -q -r requirements.txt

echo  Starting Flask backend on http://localhost:5000 ...
start "ANITS Backend" cmd /k "venv\Scripts\activate && python app.py"

cd ..

REM ── 2. Frontend setup ────────────────────────────────────────
echo  Setting up frontend...

IF NOT EXIST ".env" (
    copy .env.example .env
    echo  Created .env from template
)

IF NOT EXIST "node_modules" (
    echo  Installing npm packages...
    npm install
)

echo  Starting React frontend on http://localhost:3000 ...
start "ANITS Frontend" cmd /k "npm start"

echo.
echo  ----------------------------------------
echo  Both servers are starting!
echo.
echo    Frontend  -^>  http://localhost:3000
echo    Backend   -^>  http://localhost:5000
echo    Admin     -^>  http://localhost:3000/admin
echo.
echo    Default admin login: admin / anits2025
echo    (Change in backend\.env)
echo  ----------------------------------------
pause
