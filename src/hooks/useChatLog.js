import { useState, useCallback } from 'react';

// Module-level store — persists across page navigation within same session
const logStore = [];
let idCounter = 1;

/**
 * @param {string} userMessage
 * @param {string} botReply
 * @param {string} language   - BCP-47 code
 * @param {string} provider   - 'gemini' | 'claude' | 'chatgpt' | 'faq' | 'error'
 */
export function addLog(userMessage, botReply, language = 'en', provider = 'gemini') {
  logStore.push({
    id: idCounter++,
    user_message: userMessage,
    bot_reply: botReply,
    language,
    provider,
    timestamp: new Date().toLocaleString(),
  });
}

export function getLogs() {
  return [...logStore];
}

export function useChatLog() {
  const [, setTick] = useState(0);
  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { logs: getLogs(), refresh };
}
