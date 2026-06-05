import { useState, useCallback } from 'react';

// Module-level store so logs persist across page navigation
const logStore = [];
let idCounter = 1;

export function addLog(userMessage, botReply, language = 'en') {
  logStore.push({
    id: idCounter++,
    user_message: userMessage,
    bot_reply: botReply,
    language,
    timestamp: new Date().toLocaleString(),
  });
}

export function getLogs() {
  return [...logStore];
}

/**
 * Hook that provides a reactive view of the log store.
 * Call refresh() to re-render with latest logs.
 */
export function useChatLog() {
  const [, setTick] = useState(0);
  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { logs: getLogs(), refresh };
}
