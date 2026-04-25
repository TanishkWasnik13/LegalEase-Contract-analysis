@echo off
echo ======================================
echo  LegalEase — ML Inference Server
echo ======================================
echo.

cd /d "%~dp0ml"

echo Checking Python installation...
python --version 2>nul
if errorlevel 1 (
    echo ERROR: Python not found. Install Python 3.10+ first.
    pause
    exit /b 1
)

echo.
echo Checking if model exists...
if not exist "models\legal-bert-finetuned\config.json" (
    echo.
    echo WARNING: Fine-tuned model not found!
    echo You need to train the model first.
    echo.
    echo Run: python train_classifier.py
    echo.
    pause
    exit /b 1
)

echo Starting ML inference server on port 5001...
echo Press Ctrl+C to stop.
echo.
python inference_server.py
