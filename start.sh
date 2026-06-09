#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  ANITS Campus Assistant — One-command startup (Mac / Linux)
#  Usage: chmod +x start.sh && ./start.sh
# ─────────────────────────────────────────────────────────────

set -e

echo ""
echo "🎓  ANITS Campus Assistant"
echo "────────────────────────────────────────"

# ── 1. Backend setup ──────────────────────────────────────────
echo "▶ Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "  ✅ Created backend/.env from template"
  echo "  ⚠️  Edit backend/.env to add your API keys before using AI features"
fi

if [ ! -d "venv" ]; then
  echo "  Creating Python virtual environment..."
  python3 -m venv venv
fi

echo "  Installing Python dependencies..."
source venv/bin/activate
pip install -q -r requirements.txt

echo "  Starting Flask backend on http://localhost:5000 ..."
python app.py &
BACKEND_PID=$!
echo "  ✅ Backend PID: $BACKEND_PID"

cd ..

# ── 2. Frontend setup ─────────────────────────────────────────
echo "▶ Setting up frontend..."

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "  ✅ Created .env from template"
fi

if [ ! -d "node_modules" ]; then
  echo "  Installing npm packages..."
  npm install
fi

echo "  Starting React frontend on http://localhost:3000 ..."
npm start &
FRONTEND_PID=$!

echo ""
echo "────────────────────────────────────────"
echo "✅  Both servers are running!"
echo ""
echo "   Frontend  →  http://localhost:3000"
echo "   Backend   →  http://localhost:5000"
echo "   Admin     →  http://localhost:3000/admin"
echo ""
echo "   Default admin login: admin / anits2025"
echo "   (Change in backend/.env)"
echo ""
echo "Press Ctrl+C to stop both servers."
echo "────────────────────────────────────────"

# Wait and cleanup on Ctrl+C
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
