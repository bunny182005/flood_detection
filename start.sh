#!/usr/bin/env bash
# ============================================================
#  FloodSense AI — One-command startup script
#  Usage:  chmod +x start.sh && ./start.sh
# ============================================================

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "  🌊  FloodSense AI — Starting up"
echo "  ================================"
echo ""

# ── Backend ──────────────────────────────────────────────────────────────
echo "▶ Setting up Python backend..."
cd "$ROOT/backend"

if [ ! -d "venv" ]; then
  python3 -m venv venv
  echo "  ✓ Virtual environment created"
fi

source venv/bin/activate
pip install -r requirements.txt -q
echo "  ✓ Python dependencies installed"

echo "  → Starting Flask on http://localhost:5000"
python app.py &
FLASK_PID=$!
echo "  ✓ Flask running (PID $FLASK_PID)"

# ── Frontend ─────────────────────────────────────────────────────────────
echo ""
echo "▶ Setting up React frontend..."
cd "$ROOT/frontend"

if [ ! -d "node_modules" ]; then
  npm install -q
  echo "  ✓ Node dependencies installed"
fi

echo "  → Starting Vite on http://localhost:5173"
npm run dev &
VITE_PID=$!
echo "  ✓ Vite running (PID $VITE_PID)"

# ── Done ─────────────────────────────────────────────────────────────────
echo ""
echo "  ✅  All systems running!"
echo "     Frontend : http://localhost:5173"
echo "     Backend  : http://localhost:5000"
echo ""
echo "  Press Ctrl+C to stop all services."
echo ""

# Wait and clean up on exit
trap "echo ''; echo '  Stopping services...'; kill $FLASK_PID $VITE_PID 2>/dev/null; echo '  Done.'" EXIT
wait
