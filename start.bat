@echo off
title Taskify PDF Launcher
echo ===================================================
echo   Starting Taskify PDF AI Platform...
echo   Frontend: http://localhost:5173
echo   Backend API: http://localhost:8000
echo ===================================================
echo.

:: Start the Python backend FastAPI server
echo Starting Backend Server on Port 8000...
start "Taskify PDF Backend (FastAPI)" cmd /k "cd backend && .venv\Scripts\activate && python -m uvicorn main:app --host 127.0.0.1 --port 8000"

:: Start the Vite frontend server
echo Starting Frontend Dev Server...
start "Taskify PDF Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo Application launcher script completed.
echo Close the newly spawned terminal windows to stop the servers.
echo.
pause
