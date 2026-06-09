import { useState, useRef, useEffect, useCallback } from 'react';
import FAQ_DATA, { matchFAQ } from '../data/faqs';
import { addLog } from '../hooks/useChatLog';
import { askAI, geminiTranslate, geminiDetectLang } from '../hooks/useAIProvider';
import './ChatPage.css';

// Provider display config
const PROVIDER_INFO = {
  gemini:  { label: 'Gemini',   color: '#1a73e8', icon: '✦' },
  claude:  { label: 'Claude',   color: '#C9A227', icon: '◆' },
  chatgpt: { label: 'ChatGPT',  color: '#10a37f', icon: '⬡' },
  faq:     { label: 'FAQ DB',   color: '#8B1A1A', icon: '📋' },
  error:   { label: 'Offline',  color: '#ef4444', icon: '⚠' },
};

const LANG_LABELS = {
  en: '🇬🇧 English', te: '🇮🇳 Telugu', hi: '🇮🇳 Hindi',
  ar: '🇸🇦 Arabic',  ta: '🇮🇳 Tamil',  gu: '🇮🇳 Gujarati', or: '🇮🇳 Odia',
};

const WELCOME_MSG = {
  role: 'bot',
  content: 'Hello! I\'m the ANITS Campus Assistant 🎓\n\nPowered by Gemini AI with Claude & ChatGPT backup.\n\nAsk me anything about admissions, fees, timetables, events, scholarships — in English, Telugu, Hindi, or any language!',
  ts: 'Just now',
  provider: 'gemini',
};

export default function ChatPage() {
  const [messages, setMessages]         = useState([WELCOME_MSG]);
  const [input, setInput]               = useState('');
  const [isLoading, setIsLoading]       = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const [activeProvider, setActiveProvider] = useState('gemini');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;
    const userText = text.trim();
    setInput('');
    setIsLoading(true);

    // 1. Detect language (Gemini-powered for Latin scripts, Unicode heuristic for others)
    const lang = await geminiDetectLang(userText);
    setDetectedLang(lang);

    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', content: userText, ts }]);

    let reply, provider;

    // 2. Try FAQ first — instant, no API cost
    const faqAnswer = matchFAQ(userText);
    if (faqAnswer) {
      await new Promise(r => setTimeout(r, 350));
      // Translate FAQ answer if user is not writing in English
      reply    = lang !== 'en' ? await geminiTranslate(faqAnswer, lang) : faqAnswer;
      provider = 'faq';
    } else {
      // 3. Smart AI fallback chain: Gemini → Claude → ChatGPT
      const history = messages
        .filter(m => m.content !== WELCOME_MSG.content)
        .slice(-12)
        .map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }));
      history.push({ role: 'user', content: userText });

      const result = await askAI(history);
      reply    = result.reply;
      provider = result.provider;
    }

    setActiveProvider(provider);
    const replyTs = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    addLog(userText, reply, lang, provider);
    setMessages(prev => [...prev, { role: 'bot', content: reply, ts: replyTs, provider }]);
    setIsLoading(false);
  }, [messages, isLoading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const info = PROVIDER_INFO[activeProvider] || PROVIDER_INFO.gemini;

  return (
    <div className="chat-page">
      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div className="sidebar-label">Quick Questions</div>
        {FAQ_DATA.slice(0, 10).map((faq, i) => (
          <button key={i} className="faq-quick-btn" onClick={() => sendMessage(faq.question)}>
            {faq.question}
          </button>
        ))}

        <div className="sidebar-divider" />
        <div className="sidebar-label">AI Providers</div>
        {Object.entries(PROVIDER_INFO).filter(([k]) => k !== 'error').map(([key, val]) => (
          <div key={key} className={`provider-badge ${activeProvider === key ? 'active' : ''}`}>
            <span style={{ color: val.color }}>{val.icon}</span> {val.label}
            {key === 'gemini' && <span className="provider-default">default</span>}
          </div>
        ))}
      </aside>

      {/* Main chat */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-avatar">🎓</div>
          <div className="chat-header-info">
            <div className="chat-name">ANITS Assistant</div>
            <div className="chat-status">
              <span className="status-dot" />
              <span>Online</span>
              <span className="provider-chip" style={{ background: info.color + '22', color: info.color }}>
                {info.icon} {info.label}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => {
            const pInfo = PROVIDER_INFO[msg.provider] || PROVIDER_INFO.gemini;
            return (
              <div key={i} className={`msg msg--${msg.role}`}>
                <div className={`msg-avatar msg-avatar--${msg.role}`}>
                  {msg.role === 'bot' ? '🎓' : 'ME'}
                </div>
                <div className="msg-body">
                  <div className="msg-bubble">{msg.content}</div>
                  <div className="msg-meta">
                    <span className="msg-time">{msg.ts}</span>
                    {msg.role === 'bot' && msg.provider && (
                      <span className="msg-provider" style={{ color: pInfo.color }}>
                        {pInfo.icon} {pInfo.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="msg msg--bot">
              <div className="msg-avatar msg-avatar--bot">🎓</div>
              <div className="msg-body">
                <div className="msg-bubble msg-bubble--typing">
                  <span /><span /><span />
                </div>
                <div className="msg-meta">
                  <span className="msg-time">Thinking…</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <div className="lang-hint">
            🌐 {LANG_LABELS[detectedLang] || 'English detected'} — Type in any language, auto-translated by Gemini
          </div>
          <div className="chat-input-row">
            <textarea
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
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
