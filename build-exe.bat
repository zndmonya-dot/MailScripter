@echo off
echo ========================================
echo   MailBat EXE ビルドスクリプト
echo ========================================
echo.

echo [1/3] 依存関係の確認...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo エラー: npm install に失敗しました
    pause
    exit /b 1
)

echo.
echo [2/3] Next.jsプロジェクトをビルド...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo エラー: Next.js のビルドに失敗しました
    pause
    exit /b 1
)

echo.
echo [3/3] Tauri EXE をビルド...
call npm run tauri build
if %ERRORLEVEL% NEQ 0 (
    echo エラー: Tauri のビルドに失敗しました
    pause
    exit /b 1
)

echo.
echo ========================================
echo   ビルド完了！
echo ========================================
echo.
echo 生成されたファイル:
echo   - src-tauri\target\release\MailBat.exe
echo   - src-tauri\target\release\bundle\msi\MailBat_1.0.0_x64_ja-JP.msi
echo.
pause

