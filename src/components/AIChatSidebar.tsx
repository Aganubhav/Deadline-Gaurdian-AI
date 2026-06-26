import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, X, ChevronRight, CornerDownLeft, Loader2 } from "lucide-react";
import { ChatMessage, Task } from "../types";

interface AIChatSidebarProps {
  tasks: Task[];
  onSendMessage: (msg: string) => Promise<string>;
  chatHistory: ChatMessage[];
  isOpen: boolean;
  onClose: () => void;
  isEmergency: boolean;
}

export default function AIChatSidebar({
  tasks,
  onSendMessage,
  chatHistory,
  isOpen,
  onClose,
  isEmergency
}: AIChatSidebarProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const presets = [
    "What should I focus on today?",
    "Help me schedule a catch-up block.",
    "Give me some quick productivity tips."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [chatHistory, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setInput("");
    setLoading(true);

    try {
      await onSendMessage(query);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <aside className={`w-80 border-l flex flex-col h-screen shrink-0 sticky top-0 transition-colors duration-300 ${isEmergency ? 'bg-zinc-950 border-red-950 text-zinc-100' : 'bg-slate-950 border-slate-900 text-slate-100'}`}>
      {/* Header */}
      <div className="p-5 border-b border-slate-900/60 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className={`w-4 h-4 ${isEmergency ? 'text-red-500' : 'text-indigo-400'}`} />
          <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Workspace AI Coach</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white bg-slate-900/30 border border-slate-900 rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-4 text-slate-500">
            <Sparkles className="w-8 h-8 text-indigo-500 animate-pulse" />
            <div>
              <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono">AI Coach Standby</h4>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">Ask questions about your current task deadlines, request daily calendars, or simulate schedule changes.</p>
            </div>
            
            <div className="space-y-2 pt-2 w-full">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p)}
                  className="w-full text-left p-2.5 bg-slate-900/20 hover:bg-indigo-950/25 border border-slate-900 hover:border-indigo-500/20 text-[10px] text-slate-300 rounded-xl transition-all cursor-pointer"
                >
                  "{p}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatHistory.map((msg) => {
            const isAI = msg.sender === "ai";
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${isAI ? "self-start items-start" : "self-end items-end ml-auto"}`}
              >
                <div
                  className={`p-3 text-xs leading-relaxed rounded-2xl ${
                    isAI 
                      ? "bg-slate-900/40 border border-slate-900 text-slate-200" 
                      : isEmergency
                        ? "bg-red-650 text-white shadow-lg shadow-red-900/10"
                        : "bg-indigo-600 text-white shadow-lg shadow-indigo-900/10"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[8px] font-mono text-slate-600 mt-1">
                  {isAI ? "Guardian AI" : "You"}
                </span>
              </div>
            );
          })
        )}
        {loading && (
          <div className="flex flex-col max-w-[85%] self-start items-start">
            <div className="p-3 bg-slate-900/40 border border-slate-900 text-slate-400 rounded-2xl text-xs flex items-center gap-1.5 font-mono animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /> Analyzing workspace...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-900/60 shrink-0 bg-slate-950/40 backdrop-blur-sm">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask your Coach anything..."
            className="w-full pl-4 pr-10 py-2.5 bg-slate-950 border border-slate-900 rounded-xl text-xs text-slate-100 placeholder-slate-700 outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg cursor-pointer"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
      </div>
    </aside>
  );
}
