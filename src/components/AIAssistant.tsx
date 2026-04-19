import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Bot, User, ArrowLeft, Loader2, Menu, X, Plus, History, Trash2 } from 'lucide-react';
import { aiService } from '../services/aiService';
import { aiAssistantService } from '../services/firebaseService';
import { Product, AppUser, AISession } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function AIAssistant({ products, onBack, onProductClick, user }: { products: Product[], onBack: () => void, onProductClick: (p: Product) => void, user: AppUser | null, key?: string | number }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Привет! Я ваш ИИ-помощник Karma. Я помогу вам найти любой товар или отвечу на вопросы о маркетплейсе. Что вы ищете сегодня?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<AISession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [user]);

  const loadSessions = async () => {
    if (!user) return;
    try {
      const data = await aiAssistantService.getSessions(user.uid);
      setSessions(data);
    } catch (error) {
      console.error('Error loading AI sessions:', error);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await aiService.askAssistant(userMessage, products);
      const updatedMessages: Message[] = [...newMessages, { role: 'assistant', content: response }];
      setMessages(updatedMessages);

      // Save session if user is logged in
      if (user) {
        const sid = await aiAssistantService.saveSession(user.uid, updatedMessages, undefined, currentSessionId || undefined);
        if (!currentSessionId) {
          setCurrentSessionId(sid);
          loadSessions();
        }
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Ошибка связи с ИИ. Попробуйте позже.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([{ role: 'assistant', content: 'Привет! Я ваш ИИ-помощник Karma. С чем я могу помочь?' }]);
    setCurrentSessionId(null);
    setIsSidebarOpen(false);
  };

  const selectSession = (session: AISession) => {
    setMessages(session.messages);
    setCurrentSessionId(session.id);
    setIsSidebarOpen(false);
  };

  const deleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!user) return;
    if (!window.confirm('Удалить этот чат?')) return;
    
    await aiAssistantService.deleteSession(user.uid, sessionId);
    if (currentSessionId === sessionId) {
      startNewChat();
    }
    loadSessions();
  };

  return (
    <div className="relative max-w-4xl mx-auto h-[calc(100vh-140px)] md:h-[calc(100vh-180px)] flex">
      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="absolute inset-0 bg-primary/20 backdrop-blur-sm z-40 lg:hidden rounded-3xl"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{ 
          x: isSidebarOpen ? 0 : -300,
          opacity: isSidebarOpen ? 1 : 0,
          visibility: isSidebarOpen ? 'visible' : 'hidden'
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute lg:relative left-0 top-0 bottom-0 w-[280px] bg-white border-r border-primary/5 z-50 flex flex-col p-6 shadow-2xl lg:shadow-none rounded-l-3xl"
      >
        <div className="flex items-center justify-between mb-8">
          <h4 className="font-serif italic font-bold text-xl flex items-center gap-2">
            <History size={20} className="text-accent" />
            История
          </h4>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-secondary rounded-xl">
            <X size={20} />
          </button>
        </div>

        <button 
          onClick={startNewChat}
          className="flex items-center gap-3 w-full p-4 mb-6 bg-primary text-secondary rounded-2xl font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/10"
        >
          <Plus size={20} />
          <span>Новый чат</span>
        </button>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {sessions.map(session => (
            <div
              key={session.id}
              onClick={() => selectSession(session)}
              className={`group flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all ${
                currentSessionId === session.id 
                  ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                  : 'hover:bg-secondary border border-transparent hover:border-primary/5'
              }`}
            >
              <div className="flex-1 truncate pr-2">
                <p className="font-medium text-sm truncate">{session.title}</p>
                <p className={`text-[10px] uppercase tracking-widest font-bold opacity-50 ${currentSessionId === session.id ? 'text-white' : 'text-primary'}`}>
                  {new Date(session.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <button 
                onClick={(e) => deleteSession(e, session.id)}
                className={`p-1.5 rounded-lg transition-transform hover:scale-110 active:scale-90 ${
                  currentSessionId === session.id ? 'hover:bg-white/20' : 'hover:bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100'
                }`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="text-center py-12 text-primary/20 italic text-sm">История пуста...</div>
          )}
        </div>
      </motion.div>

      {/* Main Chat Area */}
      <motion.div 
        className="flex-1 flex flex-col bg-white rounded-r-3xl md:rounded-3xl shadow-xl border border-primary/5 overflow-hidden"
      >
        <div className="p-6 border-b border-primary/5 bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2 hover:bg-white rounded-xl transition-colors text-primary relative"
            >
              <Menu size={20} />
              {sessions.length > 0 && !isSidebarOpen && <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full border-2 border-white" />}
            </button>
            <button onClick={onBack} className="hidden sm:block p-2 hover:bg-white rounded-xl transition-colors text-primary/40">
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-3 ml-2">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-white shadow-lg shadow-accent/20">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-none mb-1">ИИ Помощник</h3>
                <p className="text-[10px] uppercase tracking-widest font-bold text-primary/30">Karma Smart Assistant</p>
              </div>
            </div>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar"
        >
          {messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={i}
              className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-primary text-secondary' : 'bg-accent text-white'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`max-w-[85%] sm:max-w-[80%] p-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-primary text-secondary rounded-tr-none' 
                  : 'bg-secondary text-primary rounded-tl-none border border-primary/5'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center animate-pulse">
                <Bot size={16} />
              </div>
              <div className="bg-secondary p-4 rounded-3xl rounded-tl-none italic text-primary/40 text-sm flex items-center gap-3 border border-primary/5">
                <Loader2 size={16} className="animate-spin" />
                <span>Генерирую ответ...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-primary/5 bg-white">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="relative flex items-center gap-4"
          >
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спросите о товарах или Karma..."
              className="flex-1 py-5 pl-6 pr-16 bg-secondary/50 border-2 border-transparent focus:border-accent/30 focus:bg-white rounded-[2rem] outline-none transition-all placeholder:text-primary/20 text-sm md:text-base"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2.5 p-3.5 bg-accent text-white rounded-2xl hover:scale-105 active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all shadow-xl shadow-accent/20"
            >
              <Send size={20} />
            </button>
          </form>
          {!user && (
            <p className="text-[10px] text-center mt-3 text-primary/30 uppercase tracking-widest font-bold">Войдите, чтобы сохранять историю чатов</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
