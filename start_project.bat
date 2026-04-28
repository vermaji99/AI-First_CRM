@echo off
echo Starting HCP CRM Project...

:: Backend setup and start
start cmd /k "cd backend && pip install -r requirements.txt && python -m app.main"

:: Frontend setup and start
start cmd /k "cd frontend && npm install && npm start"

echo Servers are starting in separate windows.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo IMPORTANT: Make sure to update backend/.env with your GROQ_API_KEY!
pause
