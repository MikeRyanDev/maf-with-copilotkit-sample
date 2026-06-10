@echo off
cd /d "%~dp0\..\agent"

echo Starting C# demo agent on http://localhost:8000...
echo.
dotnet run --launch-profile http 
