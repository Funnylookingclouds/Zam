#!/usr/bin/env bash
# One-time setup of the free local voice engine (Kokoro-82M, Apache-2.0) used by scripts/local_tts.py.
# Installs into $KOKORO_DIR (default /home/user/tts): a Python venv with kokoro-onnx + the model files from GitHub.
set -euo pipefail
D=${KOKORO_DIR:-/home/user/tts}; mkdir -p "$D"; cd "$D"
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/pip install -q kokoro-onnx soundfile
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "$f" ] || curl -sSL -o "$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
echo "Kokoro ready in $D – run: $D/venv/bin/python scripts/local_tts.py scripts/episodes/<name>.json temp/<name>"
