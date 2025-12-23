import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { SendIcon, UserIcon, BotIcon } from './Icons';

interface ChatInterfaceProps {
  messages: Message[];
  input: string;
  isTyping: boolean;
  suggestions: string[];
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSendMessage: (text?: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  input, 
  isTyping, 
  suggestions,
  onInputChange, 
  onSendMessage 
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const suggestionContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Reset suggestion scroll when suggestions change
  useEffect(() => {
    if (suggestionContainerRef.current) {
      suggestionContainerRef.current.scrollLeft = 0;
    }
  }, [suggestions]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide bg-slate-50">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60">
            <BotIcon className="w-16 h-16 mb-2" />
            <p>Start a conversation with CleanNest</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-brand-600' : 'bg-emerald-600'}`}>
                 {msg.role === 'user' ? <UserIcon className="w-5 h-5 text-white" /> : <BotIcon className="w-5 h-5 text-white" />}
              </div>
              
              <div
                className={`p-3 rounded-2xl text-sm md:text-base leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-brand-600 text-white rounded-tr-none shadow-md'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="flex flex-row items-center gap-2">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
                   <BotIcon className="w-5 h-5 text-white" />
                </div>
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        {/* Suggestions Bar - Enhanced Scrolling & Tabs */}
        {!isTyping && suggestions.length > 0 && (
          <div 
            ref={suggestionContainerRef}
            className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-1 relative"
          >
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => onSendMessage(s)}
                className="whitespace-nowrap px-4 py-2 bg-brand-50 text-brand-700 text-sm font-semibold rounded-lg border border-brand-200 hover:border-brand-500 hover:bg-white transition-all shadow-sm active:scale-95"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2.5 border border-slate-200 focus-within:ring-2 focus-within:ring-brand-400 focus-within:border-transparent transition-all shadow-inner">
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-slate-800 placeholder-slate-400 text-sm md:text-base"
            placeholder="Tap an option above or type..."
            value={input}
            onChange={onInputChange}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={() => onSendMessage()}
            disabled={!input.trim() || isTyping}
            className={`p-2 rounded-full transition-all ${
              input.trim() && !isTyping
                ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-md transform hover:scale-105 active:scale-95'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-50'
            }`}
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;