# 🎓 ANITS Campus AI Assistant

Multilingual AI-powered campus assistant for **Anil Neerukonda Institute of Technology and Sciences (ANITS)**, Visakhapatnam.

---

## ⚡ Quick Start

### Mac / Linux
```bash
chmod +x start.sh && ./start.sh
```

### Windows
Double-click `start.bat`

Opens at **http://localhost:3000**  |  Admin: **http://localhost:3000/admin**

---

## 🗂 Project Structure

```
anits-app/
├── backend/
│   ├── app.py              Flask API — all routes
│   ├── ai_providers.py     Gemini → Claude → ChatGPT chain + translation
│   ├── database.py         SQLite schema + helpers
│   ├── pdf_processor.py    PDF upload + PyMuPDF extraction
│   ├── auth.py             Token-based admin auth
│   ├── requirements.txt
│   └── .env.example        → copy to .env
│
├── src/
│   ├── data/               faqs.js, departments.js, events.js
│   ├── hooks/              useAIProvider, useAuth, useChatLog, usePDFs
│   ├── components/         NavBar, DepartmentCard, EventCard
│   └── pages/              Home, Departments, Events, Chat, Admin, Contact
│
├── .env.example            → copy to .env (frontend)
├── start.sh                Mac/Linux launcher
├── start.bat               Windows launcher
└── package.json
```

---

## 🔑 Keys Setup

**backend/.env**
```
GEMINI_API_KEY=...       # aistudio.google.com/app/apikey
OPENAI_API_KEY=...       # platform.openai.com/api-keys
ANTHROPIC_API_KEY=...    # console.anthropic.com
SECRET_KEY=random-string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=anits2025
```

**.env** (frontend root)
```
REACT_APP_BACKEND_URL=http://localhost:5000
```

---

## 🤖 AI Flow

```
FAQ match → instant reply (no API)
  ↓ miss
Gemini → Claude → ChatGPT → offline message
```
All replies auto-translated to user's language via Gemini.
PDF documents uploaded in Admin are injected into every AI prompt.

---

## 📡 API Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | /api/health       | —  | Health check |
| POST | /api/auth/login   | —  | Get token |
| POST | /api/chat         | —  | AI chat |
| GET  | /api/logs         | ✅ | Conversation history |
| GET  | /api/stats        | ✅ | Provider + language analytics |
| POST | /api/pdf/upload   | ✅ | Upload + extract PDF |
| GET  | /api/pdf/list     | ✅ | List PDFs |
| DEL  | /api/pdf/<id>     | ✅ | Delete PDF |

---

## 🚀 Deploy

**Frontend** → Vercel/Netlify: `npm run build`, set `REACT_APP_BACKEND_URL`

**Backend** → Render/Railway: `gunicorn app:app`
