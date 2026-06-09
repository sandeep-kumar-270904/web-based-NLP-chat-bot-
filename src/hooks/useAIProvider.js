/**
 * useAIProvider.js
 *
 * Calls the ANITS backend API (/api/chat) which handles:
 *   Gemini → Claude → ChatGPT fallback chain
 *   Auto language detection
 *   Auto translation
 *   PDF context injection
 *   Persistent DB logging
 *
 * If the backend is unreachable (dev without backend running),
 * falls back to calling Claude API directly so the UI still works.
 */

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

// ── Primary: call the backend ─────────────────────────────────────────────────
export async function askAI(messages, sessionId = null) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/chat`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, session_id: sessionId }),
    });

    if (!res.ok) throw new Error(`Backend error: ${res.status}`);
    const data = await res.json();
    return {
      reply:    data.reply    || "No response from server.",
      provider: data.provider || 'gemini',
      language: data.language || 'en',
    };
  } catch (backendErr) {
    console.warn('[useAIProvider] Backend unreachable, falling back to direct Claude API:', backendErr.message);
    return askClaudeDirect(messages);
  }
}

// ── Direct Claude fallback (no backend needed) ────────────────────────────────
const SYSTEM_PROMPT = `You are ANITS Assistant, a helpful multilingual campus AI for
Anil Neerukonda Institute of Technology and Sciences (ANITS), Visakhapatnam, AP, India.
Key facts:
- Established: 2001-02 | Owner: MEIL | Principal: Prof. V Rajyalakshmi
- Email: info@anits.edu.in | Phone: +91-891-2841111 | Website: www.anits.edu.in
- Accreditation: NAAC, NBA | Affiliation: JNTUK
- Departments: CSE, ECE, MECH, CIVIL, EEE, IT, MBA, MCA
Rules: Detect user language and always reply in that same language. Be warm and campus-focused.`;

async function askClaudeDirect(messages) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     SYSTEM_PROMPT,
        messages,
      }),
    });
    if (!res.ok) throw new Error(`Claude error: ${res.status}`);
    const data = await res.json();
    return { reply: data.content?.[0]?.text || 'No response.', provider: 'claude', language: 'en' };
  } catch (e) {
    return {
      reply: 'All AI providers are currently unavailable.\n📧 info@anits.edu.in\n📞 +91-891-2841111',
      provider: 'error',
      language: 'en',
    };
  }
}

// ── Language detection (Unicode heuristic — fast, no API call) ────────────────
export async function geminiDetectLang(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0B00-\u0B7F]/.test(text)) return 'or';
  // Language detection for Latin scripts is handled server-side in /api/chat
  return 'en';
}

// ── Translation (backend-proxied) ─────────────────────────────────────────────
export async function geminiTranslate(text, targetLang) {
  if (targetLang === 'en' || !text.trim()) return text;
  // Translation is handled server-side in /api/chat — this is a no-op client-side
  return text;
}

// ── Backend health check ──────────────────────────────────────────────────────
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
