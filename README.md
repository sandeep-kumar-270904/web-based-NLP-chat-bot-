# ANITS Campus AI Assistant

Multilingual AI chatbot + college website for Anil Neerukonda Institute of Technology and Sciences (ANITS), Visakhapatnam.

## Tech Stack

- **Frontend:** React 18, React Router v6
- **AI:** Claude API (claude-sonnet-4) via Anthropic
- **Styling:** Plain CSS with CSS variables (no Tailwind / UI library needed)
- **Language detection:** Unicode-range script detection (Telugu, Hindi, Arabic, Tamil, etc.)

---

## Project Structure

```
anits-app/
├── public/
│   └── index.html
├── src/
│   ├── App.js                  ← Root component + routing
│   ├── index.js                ← React entry point
│   ├── styles/
│   │   └── global.css          ← CSS variables, shared layout helpers
│   ├── data/
│   │   ├── faqs.js             ← FAQ database + matchFAQ()
│   │   ├── departments.js      ← Department data
│   │   └── events.js           ← Events data
│   ├── hooks/
│   │   ├── useClaudeChat.js    ← Claude API integration
│   │   ├── useChatLog.js       ← In-memory conversation log store
│   │   └── useLangDetect.js    ← Language detection utility
│   ├── components/
│   │   ├── NavBar.js / .css
│   │   ├── DepartmentCard.js / .css
│   │   └── EventCard.js / .css
│   └── pages/
│       ├── HomePage.js / .css
│       ├── DepartmentsPage.js
│       ├── EventsPage.js
│       ├── ChatPage.js / .css  ← Main AI chatbot UI
│       ├── AdminPage.js / .css ← Live log dashboard
│       └── ContactPage.js / .css
└── package.json
```

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start
```

The app opens at **http://localhost:3000**

> The Claude API key is handled by the Anthropic proxy when running inside Claude.ai artifacts. For standalone deployment, set your own key:
> Create a `.env` file:
> ```
> REACT_APP_ANTHROPIC_API_KEY=sk-ant-...
> ```
> Then update `src/hooks/useClaudeChat.js` to read `process.env.REACT_APP_ANTHROPIC_API_KEY`.

---

## What Was Fixed vs Original

| Problem | Fix |
|---|---|
| `chatbot.js` code pasted inside `index.html` | Separated into proper components |
| Old OpenAI SDK (`ChatCompletion`) | Replaced with Claude API |
| Wrong `faqs.json` path | Moved to `src/data/faqs.js` (no path issues) |
| Unstable `googletrans` library | Replaced with Unicode-range script detection |
| Raw HTML/CSS/JS frontend | Full React + React Router SPA |
| Admin dashboard was inline HTML string in Python | Dedicated `AdminPage.js` with live log table |
| No real-time feel | FAQ hits in <500ms, typing indicator, auto-scroll |
| No component structure | Proper `pages/`, `components/`, `hooks/`, `data/` split |

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — hero, department preview, events, AI CTA |
| `/departments` | All 6 departments with HOD and lab info |
| `/events` | Upcoming workshops, hackathons, fests |
| `/chat` | **AI chatbot** — FAQ first, Claude fallback, multilingual |
| `/admin` | Live conversation log + language analytics |
| `/contact` | Address, phone, email, key faculty contacts |

---

## Languages Supported (auto-detected)

Telugu · Hindi · Arabic · Tamil · Gujarati · Odia · English (default)
