@echo off
setlocal EnableExtensions

:: Always run from the folder that contains this script (repo root)
cd /d "%~dp0"

:: 1. Check prerequisites (python, uv, node, docker)
where python >nul 2>&1 || (echo ERROR: Python not found & exit /b 1)
where uv >nul 2>&1     || (echo ERROR: uv not found. Install it from https://docs.astral.sh/uv/ & exit /b 1)
where node >nul 2>&1   || (echo ERROR: Node.js not found & exit /b 1)
where docker >nul 2>&1 || (echo ERROR: Docker not found & exit /b 1)

:: 2. Start infrastructure first (Redis & Postgres)
echo Starting Docker services...
docker compose up -d || (echo ERROR: Docker Compose failed & exit /b 1)

set "SERVER_DIR=%~dp0server"
set "FRONTEND_DIR=%~dp0frontend"

:: 3. Sync the server project with uv (creates .venv and installs from uv.lock)
echo Syncing server dependencies with uv...
pushd "%SERVER_DIR%"
uv sync
if errorlevel 1 (
    echo ERROR: uv sync failed
    popd
    exit /b 1
)
popd

:: 4. Install frontend deps if needed
if not exist "%FRONTEND_DIR%\node_modules" (
    echo Installing frontend dependencies...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed
        popd
        exit /b 1
    )
    popd
)

:: 5. Check .env files
if not exist "%SERVER_DIR%\.env" (echo WARNING: server\.env is missing!)
if not exist "%FRONTEND_DIR%\.env" (echo WARNING: frontend\.env is missing!)

:: 6. Brief pause for Docker
timeout /t 3 /nobreak >nul

:: 7. Launch dev processes
::    API and worker run from the server folder via uv run.
::    PYTHONPATH=src keeps main.py and the src packages importable.
start "Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev -- --host"
start "Backend" cmd /k "cd /d "%SERVER_DIR%" && set PYTHONPATH=src&& uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000"
start "TaskIQ Worker" cmd /k "cd /d "%SERVER_DIR%" && set PYTHONPATH=src&& uv run taskiq worker config.taskiq:broker --reload"

echo Done. Frontend, API, and worker windows should be open.
endlocal