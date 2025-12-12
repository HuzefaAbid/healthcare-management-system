@echo off
echo ============================================
echo Smart Healthcare Appointment System Setup
echo ============================================
echo.

echo [1/3] Installing Frontend Dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b %errorlevel%
)
echo ✓ Frontend dependencies installed
echo.

echo [2/3] Installing Auth Service Dependencies...
cd services\auth-service
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install auth service dependencies
    pause
    exit /b %errorlevel%
)
cd ..\..
echo ✓ Auth Service dependencies installed
echo.

echo [3/3] Installing Appointment Service Dependencies...
cd services\appointment-service
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install appointment service dependencies
    pause
    exit /b %errorlevel%
)
cd ..\..
echo ✓ Appointment Service dependencies installed
echo.

echo [4/4] Installing Notification Service Dependencies...
cd services\notification-service
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install notification service dependencies
    pause
    exit /b %errorlevel%
)
cd ..\..
echo ✓ Notification Service dependencies installed
echo.

echo ============================================
echo ✓ Installation Complete!
echo ============================================
echo.
echo Next Steps:
echo 1. Configure MongoDB Atlas (see MONGODB_SETUP.md)
echo 2. Create .env files for each service (see QUICKSTART.md)
echo 3. Run start-all.bat to start all services
echo.
pause
