@echo off
echo ============================================
echo Starting Smart Healthcare System
echo ============================================
echo.
echo Starting all services...
echo - Auth Service (Port 5001)
echo - Appointment Service (Port 5002)
echo - Notification Service (Port 5003)
echo - Frontend (Port 3000)
echo.
echo Press Ctrl+C in any window to stop services
echo ============================================
echo.

:: Start Auth Service
start "Auth Service" cmd /k "cd services\auth-service && npm run dev"
timeout /t 2 /nobreak > nul

:: Start Appointment Service
start "Appointment Service" cmd /k "cd services\appointment-service && npm run dev"
timeout /t 2 /nobreak > nul

:: Start Notification Service
start "Notification Service" cmd /k "cd services\notification-service && npm run dev"
timeout /t 2 /nobreak > nul

:: Start Frontend
start "Frontend" cmd /k "npm run dev"

echo.
echo ✓ All services are starting...
echo.
echo Services will open in separate windows:
echo - Auth Service: http://localhost:5001/health
echo - Appointment Service: http://localhost:5002/health
echo - Notification Service: http://localhost:5003/health
echo - Frontend: http://localhost:3000
echo.
echo Press any key to open the frontend in your browser...
pause > nul

start http://localhost:3000

echo.
echo To stop all services, close each terminal window
echo or press Ctrl+C in each window
echo.
