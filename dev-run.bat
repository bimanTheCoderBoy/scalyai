
@echo off
setlocal EnableExtensions

title Project Startup

:: =====================================================
:: 0. Set project directories
:: =====================================================

cd /d "%~dp0"

set "ROOT_DIR=%~dp0"
set "SERVER_DIR=%ROOT_DIR%server"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "VENV_DIR=%SERVER_DIR%\.venv"
set "VENV_PY=%VENV_DIR%\Scripts\python.exe"
set "ACTIVATE=%VENV_DIR%\Scripts\activate.bat"

echo.
echo ==========================================
echo          PROJECT STARTUP
echo ==========================================
echo.

:: =====================================================
:: 1. Validate required project directories
:: =====================================================

if not exist "%SERVER_DIR%\" (
    echo ERROR: server directory not found!
    exit /b 1
)

if not exist "%FRONTEND_DIR%\" (
    echo ERROR: frontend directory not found!
    exit /b 1
)

if not exist "%SERVER_DIR%\pyproject.toml" (
    echo ERROR: server\pyproject.toml not found!
    exit /b 1
)

if not exist "%FRONTEND_DIR%\package.json" (
    echo ERROR: frontend\package.json not found!
    exit /b 1
)

if not exist "%SERVER_DIR%\uv.lock" (
    echo ERROR: server\uv.lock not found!
    echo Run uv lock inside server directory first.
    exit /b 1
)

:: =====================================================
:: 2. Check prerequisites
:: =====================================================

echo Checking prerequisites...

where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not installed or not in PATH.
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not installed or not in PATH.
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found.
    exit /b 1
)

where uv >nul 2>&1
if errorlevel 1 (
    echo ERROR: uv not installed or not in PATH.
    exit /b 1
)

where docker >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker not installed or not in PATH.
    exit /b 1
)

echo All prerequisites found.

:: =====================================================
:: 3. Start Docker infrastructure
:: =====================================================

echo.
echo Starting Docker services...

docker compose up -d

if errorlevel 1 (
    echo ERROR: Docker Compose failed.
    exit /b 1
)

:: =====================================================
:: 4. Create Python virtual environment if missing
:: =====================================================

echo.
echo Checking Python virtual environment...

if not exist "%VENV_PY%" (
    echo Virtual environment missing. Creating...

    pushd "%SERVER_DIR%"

    uv venv .venv

    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment.
        popd
        exit /b 1
    )

    popd

    echo Virtual environment created.
) else (
    echo Virtual environment already exists. Skipping.
)

:: Validate activation script
if not exist "%ACTIVATE%" (
    echo ERROR: Virtual environment activation script missing.
    echo Delete the broken .venv folder and run again.
    exit /b 1
)

:: =====================================================
:: 5. Synchronize Python dependencies using uv
:: =====================================================

echo.
echo Synchronizing Python dependencies...

pushd "%SERVER_DIR%"

uv sync --locked

if errorlevel 1 (
    echo ERROR: uv sync failed.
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

:: =====================================================
:: 10. Launch frontend
:: =====================================================

echo.
echo Starting Frontend...

start "Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

:: =====================================================
:: 11. Launch backend
:: =====================================================

echo Starting Backend...

start "Backend" cmd /k "cd /d "%SERVER_DIR%\src" && call "%ACTIVATE%" && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

:: =====================================================
:: 12. Launch TaskIQ worker
:: =====================================================

echo Starting TaskIQ Worker...

start "TaskIQ Worker" cmd /k "cd /d "%SERVER_DIR%\src" && call "%ACTIVATE%" && taskiq worker config.taskiq:broker --reload"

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
exit /b 0
