@echo off
setlocal
echo ====================================================
echo Starting UMA ERP Release APK Build (Split per ABI)
echo ====================================================

set "GRADLE_OPTS=-Dgradle.user.home=D:/.gradle -Djava.io.tmpdir=D:/Temp"
set "GRADLE_USER_HOME=D:\.gradle"
set "TEMP=D:\Temp"
set "TMP=D:\Temp"

if not exist "D:\Temp" mkdir "D:\Temp"
if not exist "D:\.gradle" mkdir "D:\.gradle"

:: Run release build

cd /d "%~dp0android"
call gradlew.bat assembleRelease -x lintVitalAnalyzeRelease -x lintVitalRelease --gradle-user-home D:\.gradle
set BUILD_STATUS=%ERRORLEVEL%

cd /d "%~dp0"
if %BUILD_STATUS% NEQ 0 (
    echo [ERROR] Gradle build failed with exit code %BUILD_STATUS%
    exit /b %BUILD_STATUS%
)

echo ====================================================
echo Build Success! Copying APKs to D:\UMA ERP Test 3
echo ====================================================

copy /y "%~dp0android\app\build\outputs\apk\release\*.apk" "D:\UMA ERP Test 3\"

echo.
echo All APKs copied successfully to D:\UMA ERP Test 3:
dir /b "D:\UMA ERP Test 3\*.apk"
