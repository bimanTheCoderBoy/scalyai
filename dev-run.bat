
@echo off
setlocal EnableExtensions

title Project Startup

:: =====================================================
:: 0. Set project directories
:: =====================================================

cd /d "%~dp0"

:: 1. Check prerequisites (python, node, docker)
where python >nul 2>&1 || (echo ERROR: Python not found & exit /b 1)
where node >nul 2>&1   || (echo ERROR: Node.js not found & exit /b 1)
where docker >nul 2>&1 || (echo ERROR: Docker not found & exit /b 1)

:: 2. Start infrastructure first (Redis & Postgres)
echo Starting Docker services...
docker compose up -d || (echo ERROR: Docker Compose failed & exit /b 1)

set "SERVER_DIR=%~dp0server"
set "FRONTEND_DIR=%~dp0frontend"
set "VENV_PY=%SERVER_DIR%\.venv\Scripts\python.exe"

:: 3. Setup Python venv + install deps if needed
if not exist "%VENV_PY%" (
    echo Creating Python virtual environment...
    pushd "%SERVER_DIR%"
    python -m venv .venv || (echo ERROR: venv creation failed & popd & exit /b 1)
    call .venv\Scripts\python.exe -m ensurepip --upgrade >nul 2>&1
    popd
)

if not exist "%VENV_PY%" (
    echo ERROR: Virtual env missing at %SERVER_DIR%\.venv
    exit /b 1
)

echo Installing Python dependencies...
pushd "%SERVER_DIR%"
"%VENV_PY%" -m pip --version >nul 2>&1 || "%VENV_PY%" -m ensurepip --upgrade
"%VENV_PY%" -m pip install -e .
if errorlevel 1 (
    echo ERROR: pip install failed
    popd
    exit /b 1
)

popd

echo Python dependencies synchronized.

:: =====================================================
:: 6. Install frontend dependencies if missing
:: =====================================================

echo.
echo Checking frontend dependencies...

if not exist "%FRONTEND_DIR%\node_modules\" (
    echo node_modules missing. Installing dependencies...

    pushd "%FRONTEND_DIR%"

    call npm ci

    if errorlevel 1 (
        echo ERROR: npm ci failed.
        popd
        exit /b 1
    )

    popd

    echo Frontend dependencies installed.
) else (
    echo node_modules already exists. Skipping installation.
)

:: =====================================================
:: 7. Check environment files
:: =====================================================

echo.
echo Checking environment files...

if not exist "%SERVER_DIR%\.env" (
    echo WARNING: server\.env is missing!
) else (
    echo server\.env found.
)

if not exist "%FRONTEND_DIR%\.env" (
    echo WARNING: frontend\.env is missing!
) else (
    echo frontend\.env found.
)

:: =====================================================
:: 8. Validate backend entry points
:: =====================================================

if not exist "%SERVER_DIR%\src\main.py" (
    echo ERROR: server\src\main.py not found.
    exit /b 1
)

if not exist "%SERVER_DIR%\src\config\taskiq.py" (
    echo ERROR: server\src\config\taskiq.py not found.
    exit /b 1
)

:: =====================================================
:: 9. Wait briefly for Docker
:: =====================================================

echo.
echo Waiting for Docker services...

timeout /t 3 /nobreak >nul

:: 7. Launch dev processes (paths anchored to repo root)
start "Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"
start "Backend" cmd /k "cd /d "%SERVER_DIR%\src" && call "%SERVER_DIR%\.venv\Scripts\activate.bat" && uvicorn main:app --reload --host 0.0.0.0 --port 8000"
start "TaskIQ Worker" cmd /k "cd /d "%SERVER_DIR%\src" && call "%SERVER_DIR%\.venv\Scripts\activate.bat" && taskiq worker config.taskiq:broker --reload"

:: =====================================================
:: 13. Finished
:: =====================================================

echo.
echo ==========================================
echo       ALL SERVICES STARTED!
echo ==========================================
echo.
echo Frontend    : Started
echo Backend API : http://localhost:8000
echo API Docs    : http://localhost:8000/docs
echo TaskIQ      : Worker started
echo Docker      : Services started
echo.
echo ==========================================

endlocal