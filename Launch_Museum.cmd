@echo off
setlocal
chcp 65001 >nul
set "museum_python="
if exist "%~dp0museum-python.txt" set /p "museum_python="<"%~dp0museum-python.txt"
if defined museum_python if exist "%museum_python%" goto use_notebook_python
py -3 -c "import sys" >nul 2>&1
if not errorlevel 1 goto use_py
python -c "import sys" >nul 2>&1
if not errorlevel 1 goto use_python
echo Python 3 was not found. Install Python 3 and run this launcher again.
pause
exit /b 1

:use_notebook_python
"%museum_python%" "%~dp0Launch_Museum.py"
goto finished
:use_py
py -3 "%~dp0Launch_Museum.py"
goto finished
:use_python
python "%~dp0Launch_Museum.py"
:finished
if errorlevel 1 pause
