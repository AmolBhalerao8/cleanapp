import React, { useState, useCallback, useMemo } from 'react';
import { sendMessage } from './services/geminiService';
import ChatInterface from './components/ChatInterface';
import ActionPanel from './components/ActionPanel';
import { Message, CleanNestState } from './types';
import { SparklesIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: "Hello! I'm CleanNest. Are you looking to book a cleaning, or are you a cleaner looking for jobs?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentState, setCurrentState] = useState<CleanNestState | null>(null);

  const handleSendMessage = useCallback(async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await sendMessage(textToSend);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
      
      if (response.state) {
        setCurrentState(response.state);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  }, [input]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const suggestions = useMemo(() => {
    const lastModelMsg = [...messages].reverse().find(m => m.role === 'model')?.text || "";
    const lowerMsg = lastModelMsg.toLowerCase();
    
    // 1. Determine Role
    const actor = currentState?.actor_type;
    if (!actor) {
      if (lowerMsg.includes('book') || lowerMsg.includes('cleaner')) {
         return ["I want to book a cleaning", "I am a cleaner looking for work"];
      }
      return ["I want to book a cleaning", "I am a cleaner looking for work"];
    }

    if (actor === 'customer') {
      const quote = currentState?.quote;
      const booking = currentState?.booking;

      // PRIORITY A: Explicit Step Tags from AI
      if (lastModelMsg.includes('[STEP: SERVICE]')) {
        return ["Standard Clean", "Deep Cleaning", "Move-In/Out", "Office Cleaning"];
      }
      if (lastModelMsg.includes('[STEP: SIZE]')) {
        return ["Studio (~600 sqft)", "Small (~1200 sqft)", "Medium (~2000 sqft)", "Large (2500+ sqft)"];
      }
      if (lastModelMsg.includes('[STEP: CONDITION]')) {
        return ["Average Condition", "I have pets", "It's a heavy job", "Condition is light"];
      }
      if (lastModelMsg.includes('[STEP: ADDONS]')) {
        return ["Add Inside Fridge", "Add Inside Oven", "No extras needed"];
      }
      if (lastModelMsg.includes('[STEP: LOGISTICS]')) {
        // If the assistant is asking for the address, don't provide suggestions - let them type it
        if (!booking?.address || lowerMsg.includes('address') || lowerMsg.includes('location')) {
          return [];
        }
        if (!booking?.preferred_dates?.length) return ["This Friday", "Next Monday", "ASAP", "Weekend only"];
        return ["Morning (9am - 12pm)", "Afternoon (1pm - 4pm)", "Flexible window"];
      }

      // PRIORITY B: State-based Fallback (If Tags are missing)
      // Only show Service options if we don't have a service type yet
      if (!quote?.service_type) {
        return ["Standard Clean", "Deep Cleaning", "Move-In/Out", "Office Cleaning"];
      }
      
      // If we have a service, but no size
      if (!quote?.square_feet) {
        return ["Studio (~600 sqft)", "Small (~1200 sqft)", "Medium (~2000 sqft)", "Large (2500+ sqft)"];
      }

      // If we have size, check for condition keywords in the message
      if (lowerMsg.includes('condition') || lowerMsg.includes('pets') || lowerMsg.includes('dirty')) {
        return ["Average Condition", "I have pets", "It's a heavy job", "Condition is light"];
      }

      // If address is explicitly mentioned in fallback logic, return empty to allow typing
      if (lowerMsg.includes('address') || lowerMsg.includes('location')) {
        return [];
      }

      // If date is needed
      if (lowerMsg.includes('date') || lowerMsg.includes('when')) {
        return ["This Friday", "Next Monday", "ASAP", "Weekend only"];
      }

      return ["View My Quote", "Restart Booking"];
    }

    if (actor === 'cleaner') {
      if (lowerMsg.includes('name')) return ["Sign me up", "How much is the pay?"];
      return ["Find jobs near me", "Show my earnings", "Reset Chat"];
    }

    return ["Reset Chat"];
  }, [currentState, messages]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-slate-100 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-500 p-2 rounded-lg shadow-inner">
              <SparklesIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">CleanNest</h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm text-slate-500 font-medium">
             <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Context-Aware UI</span>
             <span className="w-px h-4 bg-slate-300"></span>
             <span>v1.6 FlowSync</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 grid grid-cols-1 md:grid-cols-12 gap-6 h-[calc(100vh-80px)] overflow-hidden">
        <div className="md:col-span-7 lg:col-span-8 h-full">
          <ChatInterface 
            messages={messages} 
            input={input} 
            isTyping={isTyping} 
            suggestions={suggestions}
            onInputChange={handleInputChange} 
            onSendMessage={handleSendMessage} 
          />
        </div>
        <div className="hidden md:block md:col-span-5 lg:col-span-4 h-full overflow-hidden">
           <ActionPanel state={currentState} />
        </div>
      </main>
    </div>
  );
};

export default App;