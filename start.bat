@echo off
:: ============================================================
::  FloodSense AI — Windows startup script
:: ============================================================
echo.
echo   ^🌊  FloodSense AI — Starting up
echo   ================================
echo.

:: Backend
echo ^> Setting up Python backend...
cd backend
if not exist "venv" (
    python -m venv venv
    echo   Created virtual environment
)
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
echo   Starting Flask on http://localhost:5000
start /B python app.py
echo   Flask started
cd ..

:: Frontend
echo.
echo ^> Setting up React frontend...
cd frontend
if not exist "node_modules" (
    npm install -q
    echo   Node dependencies installed
)
echo   Starting Vite on http://localhost:5173
start /B npm run dev
cd ..

echo.
echo   ^✅  All systems running!
echo      Frontend : http://localhost:5173
echo      Backend  : http://localhost:5000
echo.
pause
