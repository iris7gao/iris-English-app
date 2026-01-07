
import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { Message } from '../types';

interface Props {
  targetLang: string;
}

const ChatView: React.FC<Props> = ({ targetLang }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const welcome = targetLang === 'English' 
      ? "欢迎，Iris。我是您的私人营销教练。今天想在哪些领域深造？SEO、品牌策略，还是社交媒体营销？"
      : "Bienvenida, Iris. Soy su entrenador de marketing. ¿En qué áreas le gustaría profundizar hoy? ¿SEO, estrategia de marca o marketing en redes sociales?";
    setMessages([{ role: 'model', text: welcome, timestamp: Date.now() }]);
  }, [targetLang]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', text: input, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      const history = newMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      const responseText = await gemini.getChatResponse(history, targetLang);
      setMessages(prev => [...prev, { role: 'model', text: responseText || '', timestamp: Date.now() }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "喔，看来电报机坏了，请稍后重试。", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-bold text-budapest-darkPink serif">AI 语伴</h2>
          <p className="text-slate-500 mt-1 font-medium italic">Conversations in {targetLang}.</p>
        </div>
        <div className="w-12 h-12 rounded-full border-4 border-budapest-pink p-1">
          <img src="https://api.dicebear.com/7.x/bottts/svg?seed=iris" alt="AI" className="w-full h-full rounded-full bg-budapest-blue/20" />
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto pr-3 mb-6 space-y-6 custom-scrollbar"
      >
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-6 py-4 rounded-3xl shadow-sm border ${
              m.role === 'user' 
                ? 'bg-budapest-blue text-slate-800 border-budapest-blue/30 rounded-br-none font-medium' 
                : 'bg-white text-slate-800 border-budapest-pink/30 rounded-bl-none shadow-md'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
              <span className="block text-[8px] opacity-40 mt-2 uppercase tracking-tighter">
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-budapest-pink/30 px-6 py-4 rounded-3xl shadow-sm rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-budapest-pink rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-budapest-pink rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-budapest-pink rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-xl border-2 border-budapest-pink/40 flex items-center gap-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`用${targetLang === 'English' ? '英语' : '西班牙语'}发送消息...`}
          className="flex-1 bg-transparent px-4 py-2 outline-none text-slate-700 font-medium"
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="w-12 h-12 bg-budapest-darkPink text-white rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-budapest-pink/40"
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
};

export default ChatView;
