import { useMemo, useRef, useState, useEffect } from 'react';
import { Sparkles, Send, Bot, User } from 'lucide-react';
import type { Lang } from '@/types';
import type { Store } from '@/store';
import { buildAIContext, aiChatAnswer, type ChatMessage } from '@/aiEngine';

interface Props {
  store: Store;
  lang: Lang;
}

const SUGGESTED_QUESTIONS = [
  'Какой у меня риск кассового разрыва?',
  'Сколько денег останется через 30 дней?',
  'Что если выручка упадёт на 20%?',
  'Какие у меня рекомендации?',
  'Что происходит на ближайшей неделе?',
  'Сколько я заплачу поставщикам?',
];

export function AIChatPage({ store, lang: _lang }: Props) {
  const { business, transactions } = store;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ctx = useMemo(() => buildAIContext(business, transactions), [business, transactions]);

  useEffect(() => {
    if (messages.length === 0) {
      const greeting: ChatMessage = {
        role: 'assistant',
        content: aiChatAnswer('привет', ctx),
        timestamp: new Date().toISOString(),
      };
      setMessages([greeting]);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const answer = aiChatAnswer(trimmed, ctx);
      const aiMsg: ChatMessage = {
        role: 'assistant',
        content: answer,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 600);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 animate-fade-in">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
          <Sparkles size={24} className="text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-navy-500">ИИ-ассистент</h2>
          <p className="text-sm text-navy-200">Задайте вопрос о финансах вашего бизнеса</p>
        </div>
      </div>

      {/* Chat area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pb-4"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user'
                  ? 'bg-navy-100 text-navy-500'
                  : 'bg-gradient-to-br from-teal-400 to-teal-600 text-white'
              }`}
            >
              {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
            </div>
            <div
              className={`rounded-2xl px-4 py-3 max-w-[80%] ${
                msg.role === 'user'
                  ? 'bg-navy-500 text-white'
                  : 'bg-white border border-navy-100 text-navy-400'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center flex-shrink-0">
              <Bot size={18} className="text-white" />
            </div>
            <div className="bg-white border border-navy-100 rounded-2xl px-4 py-3">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested questions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-3 animate-fade-in">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="text-sm px-3.5 py-2 rounded-xl border border-navy-100 bg-white text-navy-300 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 transition-all"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Спросите ИИ о финансах..."
            rows={1}
            className="input resize-none py-3 pr-12 max-h-32"
            disabled={isTyping}
          />
        </div>
        <button
          onClick={() => handleSend(input)}
          disabled={!input.trim() || isTyping}
          className="btn-primary py-3 px-4 disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
