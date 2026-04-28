import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendChatMessage, addChatMessage } from '../store/crmSlice';
import { Send, Bot, User, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

const ChatInterface = () => {
  const dispatch = useDispatch();
  const { chatHistory } = useSelector((state) => state.crm);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    dispatch(addChatMessage({ role: 'user', content: userMsg }));
    
    setIsTyping(true);
    try {
      const result = await dispatch(sendChatMessage({ message: userMsg })).unwrap();
      // result is now expected to be { response: string, extraction?: object }
      const botResponse = typeof result === 'string' ? result : result.response;
      dispatch(addChatMessage({ role: 'assistant', content: botResponse }));
    } catch (err) {
      dispatch(addChatMessage({ role: 'assistant', content: "Sorry, I encountered an error processing that." }));
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = (msg, i) => {
    const isAssistant = msg.role === 'assistant';
    const isSuccess = msg.content.includes("Interaction logged successfully");

    return (
      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[90%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
            msg.role === 'user' ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-brand-600'
          }`}>
            {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
          </div>
          
          <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
            msg.role === 'user' 
              ? 'bg-white border border-slate-200 text-slate-800 rounded-tr-none' 
              : isSuccess 
                ? 'bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-tl-none'
                : 'bg-brand-50 border border-brand-100 text-brand-900 rounded-tl-none'
          }`}>
            {isSuccess && (
              <div className="flex items-center gap-2 mb-2 font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Interaction Logged!
              </div>
            )}
            {msg.content}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
            <Bot className="w-6 h-6 text-brand-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">AI Assistant</h2>
            <p className="text-xs text-slate-500 font-medium">Log interaction via chat</p>
          </div>
        </div>
        <div className="px-3 py-1 bg-brand-100 text-brand-700 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" /> Live Agent
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 custom-scrollbar">
        {chatHistory.length === 0 && (
          <div className="bg-brand-50/50 border border-brand-100 p-6 rounded-2xl">
            <p className="text-sm text-brand-800 leading-relaxed">
              Log interaction details here (e.g., <span className="font-bold italic">"Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure"</span>) or ask for help.
            </p>
          </div>
        )}
        
        {chatHistory.map(renderMessage)}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-400 text-sm animate-pulse rounded-tl-none shadow-sm">
                Analyzing interaction...
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100">
        <div className="relative flex items-end gap-3">
          <textarea 
            rows="1"
            className="flex-1 p-4 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all outline-none text-sm resize-none custom-scrollbar"
            placeholder="Describe interaction..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />
          <button 
            type="submit"
            className="flex flex-col items-center justify-center w-12 h-12 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-all shadow-lg shadow-brand-100 group"
          >
            <span className="text-[10px] font-bold uppercase leading-none mb-0.5">A</span>
            <span className="text-[10px] font-bold uppercase leading-none">Log</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
