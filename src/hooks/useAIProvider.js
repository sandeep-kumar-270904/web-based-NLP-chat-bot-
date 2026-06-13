/**
 * useAIProvider.js
 *
 * Calls /api/chat on the Flask backend.
 * Backend handles: Gemini → Claude → ChatGPT, translation, lang detection, DB logging.
 *
 * Falls back to Claude API directly if backend is unreachable (dev without backend).
 */

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const SYSTEM_PROMPT = `You are ANITS Assistant, a helpful multilingual campus AI for
Anil Neerukonda Institute of Technology and Sciences (ANITS), Visakhapatnam, AP, India.
Key facts:
- Established: 2001-02 | Owner: MEIL | Principal: Prof. V Rajyalakshmi
- Email: info@anits.edu.in | Phone: +91-891-2841111 | Website: www.anits.edu.in
- Departments: CSE, ECE, MECH, CIVIL, EEE, IT, MBA, MCA
Detect user language and always reply in that same language. Be warm and campus-focused.`;

// ── Primary: backend API ──────────────────────────────────────────────────────
export async function askAI(messages, sessionId = null) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/chat`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ messages, session_id: sessionId }),
    });
    if (!res.ok) throw new Error(`Backend ${res.status}`);
    const data = await res.json();
    return {
      reply:    data.reply    || 'No response from server.',
      provider: data.provider || 'gemini',
      language: data.language || 'en',
    };
  } catch (err) {
    console.warn('[useAIProvider] Backend unreachable, using Claude direct:', err.message);
    return askClaudeDirect(messages);
  }
}

// ── Fallback: Claude direct (no backend needed) ───────────────────────────────
async function askClaudeDirect(messages) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     SYSTEM_PROMPT,
        messages,
      }),
    });
    if (!res.ok) throw new Error(`Claude ${res.status}`);
    const data = await res.json();
    return {
      reply:    data.content?.[0]?.text || 'No response.',
      provider: 'claude',
      language: 'en',
    };
  } catch (e) {
    return {
      reply:    'All AI providers unavailable.\n📧 info@anits.edu.in\n📞 +91-891-2841111',
      provider: 'error',
      language: 'en',
    };
  }
}

// ── Local language detection (Unicode heuristic, no API) ─────────────────────
export function geminiDetectLang(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0B00-\u0B7F]/.test(text)) return 'or';
  return 'en';
  // Note: for Latin-script detection the backend returns the real language
  // in the /api/chat response — no separate API call needed from frontend
}
