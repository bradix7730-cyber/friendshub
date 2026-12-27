import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Copy, 
  ThumbsUp, 
  ThumbsDown, 
  Sparkles, 
  Check, 
  Volume2, 
  Loader2
} from 'lucide-react';
import { ChatMessage } from '../types';
import { callAI, errorMessage } from '../utils/aiClient';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialMessages: ChatMessage[];
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'Explain the difference between react and react native in simple terms.',
    'How do I calculate gradient vectors in Calculus?',
    'Give me a 3-step active recall study routine for finals.',
    'Explain time complexity of Binary Search with a real analogy.',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (userPrompt?: string) => {
    const textToSend = userPrompt || input;
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: textToSend.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!userPrompt) setInput('');
    setLoading(true);

    try {
      const data = await callAI<{ reply: string }>('/api/ai/chat', { message: textToSend });
      const botReply = data.reply;

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: botReply,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Error contacting AI chat:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: errorMessage(err),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 md:w-104 bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
      
      {/* Header matching screenshot */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/90 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>AI Study Assistant</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </h3>
            <p className="text-[11px] text-slate-500">
              Ask questions, get explanations, and study smarter.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        
        {/* Sample chips */}
        {messages.length <= 2 && (
          <div className="space-y-1.5 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Suggested Study Inquiries:
            </span>
            <div className="flex flex-col gap-1.5">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(qp)}
                  className="text-left text-xs p-2 bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 rounded-xl border border-slate-200/80 transition-all cursor-pointer flex items-center gap-2 group"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="truncate">{qp}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              {/* Sender label and avatar */}
              <div className="flex items-center gap-1.5 mb-1 px-1">
                {!isUser && (
                  <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">
                    <Bot className="w-3 h-3" />
                  </div>
                )}
                <span className="text-[10px] font-semibold text-slate-400">
                  {isUser ? 'You' : 'AI Assistant'} • {msg.timestamp}
                </span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[92%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${
                  isUser
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-xs'
                    : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-xs'
                }`}
              >
                {/* Regular Text */}
                <div className="whitespace-pre-line font-medium">{msg.text}</div>

                {/* Rich Comparison Table if present (matches screenshot exactly) */}
                {msg.comparisonTable && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                      {/* Column 1: React */}
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100 shadow-2xs">
                        <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-1 mb-1.5 text-xs text-blue-600">
                          {msg.comparisonTable.col1Title}
                        </h5>
                        <ul className="space-y-1 text-[11px] text-slate-600">
                          {msg.comparisonTable.col1Items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1">
                              <span className="text-blue-500 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Column 2: React Native */}
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100 shadow-2xs">
                        <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-1 mb-1.5 text-xs text-purple-600">
                          {msg.comparisonTable.col2Title}
                        </h5>
                        <ul className="space-y-1 text-[11px] text-slate-600">
                          {msg.comparisonTable.col2Items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1">
                              <span className="text-purple-500 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {msg.comparisonTable.conclusion && (
                      <p className="mt-2 text-[11px] text-slate-700 font-medium bg-purple-50/70 p-2 rounded-lg border border-purple-100">
                        {msg.comparisonTable.conclusion}
                      </p>
                    )}
                  </div>
                )}

                {/* Assistant footer actions matching screenshot: Copy, Like, Dislike */}
                {!isUser && (
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        title="Copy answer"
                        className="p-1 hover:text-slate-600 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleSpeak(msg.text)}
                        title="Read out loud"
                        className="p-1 hover:text-slate-600 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        title="Helpful"
                        className="p-1 hover:text-emerald-600 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        title="Needs improvement"
                        className="p-1 hover:text-red-600 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-[10px] text-purple-600 font-semibold">friendsHub AI</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs w-fit">
            <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
            <span>Thinking and formulating explanation...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box matching screenshot */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            className="w-full pl-3 pr-10 py-2.5 bg-slate-50 focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-1.5 p-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-30 text-white rounded-lg transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
};
