import { useState, useRef, useEffect, useCallback } from 'react';
import FAQ_DATA, { matchFAQ } from '../data/faqs';
import { addLog } from '../hooks/useChatLog';
import { detectLang, LANG_LABELS } from '../hooks/useLangDetect';
import { askClaude } from '../hooks/useClaudeChat';
import './ChatPage.css';

const WELCOME_MSG = {
  role: 'bot',
  content:
    'Hello! I\'m the ANITS Campus Assistant 🎓\n\nI can help with admissions, fees, timetables, events, scholarships, and more.\n\nYou can ask in English, Telugu, Hindi, or any language!',
  ts: 'Just now',
};

export default function ChatPage() {
  const [messages, setMessages]       = useState([WELCOME_MSG]);
  const [input, setInput]             = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const messagesEndRef                = useRef(null);
  const inputRef                      = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;
    const userText = text.trim();
    const lang     = detectLang(userText);
    setDetectedLang(lang);

    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', content: userText, ts }]);
    setInput('');
    setIsLoading(true);

    let reply;

    // 1. Try FAQ first (fast, no API call)
    const faqAnswer = matchFAQ(userText);
    if (faqAnswer) {
      await new Promise(r => setTimeout(r, 400)); // feels more natural
      reply = faqAnswer;
    } else {
      // 2. Fall back to Claude AI
      try {
        // Build conversation history for Claude (exclude the initial welcome)
        const history = messages
          .filter(m => m.content !== WELCOME_MSG.content)
          .slice(-12) // last 12 messages for context window
          .map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content,
          }));
        history.push({ role: 'user', content: userText });
        reply = await askClaude(history);
      } catch (err) {
        console.error('Claude API error:', err);
        reply =
          "I'm having trouble connecting right now. Please email info@anits.edu.in or call +91-891-2841111.";
      }
    }

    const replyTs = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    addLog(userText, reply, lang);
    setMessages(prev => [...prev, { role: 'bot', content: reply, ts: replyTs }]);
    setIsLoading(false);
  }, [messages, isLoading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="chat-page">
      {/* Sidebar: quick FAQ questions */}
      <aside className="chat-sidebar">
        <div className="sidebar-label">Quick Questions</div>
        {FAQ_DATA.slice(0, 10).map((faq, i) => (
          <button
            key={i}
            className="faq-quick-btn"
            onClick={() => sendMessage(faq.question)}
          >
            {faq.question}
          </button>
        ))}
      </aside>

      {/* Main chat area */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-avatar">🎓</div>
          <div>
            <div className="chat-name">ANITS Assistant</div>
            <div className="chat-status">
              <span className="status-dot" />
              Online — Powered by Claude AI
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`msg msg--${msg.role}`}>
              <div className={`msg-avatar msg-avatar--${msg.role}`}>
                {msg.role === 'bot' ? '🎓' : 'ME'}
              </div>
              <div className="msg-body">
                <div className="msg-bubble">{msg.content}</div>
                <div className="msg-time">{msg.ts}</div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="msg msg--bot">
              <div className="msg-avatar msg-avatar--bot">🎓</div>
              <div className="msg-body">
                <div className="msg-bubble msg-bubble--typing">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="chat-input-area">
          <div className="lang-hint">
            🌐 Detected: {LANG_LABELS[detectedLang] || 'English'} — Type in any language
          </div>
          <div className="chat-input-row">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ask anything about ANITS..."
              value={input}
              rows={1}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="send-btn"
              onClick={() => sendMessage(input)}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
