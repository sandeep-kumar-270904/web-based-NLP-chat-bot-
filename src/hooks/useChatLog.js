/**
 * useChatLog.js
 *
 * Lightweight in-memory log for FAQ hits (which bypass the backend).
 * All AI-answered messages are logged by the backend directly.
 * AdminPage reads logs from /api/logs — not from this store.
 */

const logStore = [];
let idCounter  = 1;

export function addLog(userMessage, botReply, language = 'en', provider = 'faq') {
  logStore.push({
    id:           idCounter++,
    user_message: userMessage,
    bot_reply:    botReply,
    language,
    provider,
    timestamp:    new Date().toLocaleString(),
  });
}
