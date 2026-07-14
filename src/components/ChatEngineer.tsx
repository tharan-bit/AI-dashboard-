import React, { useState, useRef, useEffect } from "react";
import { Project, FileItem } from "../types";
import { MessageSquare, Send, Bot, User, Loader2, Sparkles, Terminal } from "lucide-react";

interface ChatEngineerProps {
  project: Project;
  activeFile: FileItem | null;
}

interface ChatMessage {
  sender: "user" | "model";
  text: string;
  timestamp: string;
}

export default function ChatEngineer({ project, activeFile }: ChatEngineerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "model",
      text: `Welcome to AI-EOS Terminal. I have indexed your workspace: "${project.name}". Ask me to optimize files, generate endpoints, explain architectural components, or review leaks.`,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const msgText = textToSend || input;
    if (!msgText.trim() || loading) return;

    if (!textToSend) setInput("");

    const newMsg: ChatMessage = {
      sender: "user",
      text: msgText,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, newMsg]);
    setLoading(true);

    try {
      const response = await fetch(`/api/projects/${project.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msgText,
          activeFileId: activeFile?.id || null,
          history: messages
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [
          ...prev,
          {
            sender: "model",
            text: data.text,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      } else {
        throw new Error();
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: "model",
          text: "I encountered an communication block compiling your request. Ensure a valid GenAI connection.",
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const prompts = [
    { text: "Find SQL injection", label: "🔍 Check SQL Injection" },
    { text: "How do I secure Stripe Key?", label: "🔑 Secure Stripe Key" },
    { text: "Explain active file structure", label: "📄 Explain Active File" }
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl flex flex-col h-[520px] shadow-2xl overflow-hidden" id="chat-engineer-panel">
      {/* Terminal Title Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-mono font-bold text-slate-200">AI-EOS CO-PILOT TERMINAL</span>
        </div>
        {activeFile && (
          <span className="text-[10px] text-slate-500 font-mono">
            Focused: {activeFile.name}
          </span>
        )}
      </div>

      {/* Suggested Fast Prompts */}
      <div className="px-3.5 py-2.5 bg-slate-950/40 border-b border-slate-800 flex flex-wrap gap-2">
        {prompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p.text)}
            className="text-[9px] bg-slate-950 hover:bg-slate-800 border border-slate-800 px-2 py-1.5 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex gap-2.5 max-w-[85%] ${m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
            <div className={`h-6 w-6 rounded-full border flex items-center justify-center shrink-0 ${
              m.sender === "user" ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-400" : "border-indigo-500/30 bg-indigo-500/10 text-indigo-400"
            }`}>
              {m.sender === "user" ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
            </div>

            <div className={`p-3 rounded-lg text-xs leading-relaxed space-y-1 ${
              m.sender === "user" ? "bg-cyan-950/25 border border-cyan-500/10 text-cyan-200" : "bg-slate-900 border border-slate-800/85 text-slate-300"
            }`}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              <span className="text-[9px] text-slate-500 block text-right font-mono mt-1">{m.timestamp}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5 max-w-[80%] mr-auto items-center">
            <div className="h-6 w-6 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 flex items-center justify-center">
              <Bot className="h-3 w-3 animate-pulse" />
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
              <span>Co-pilot writing code payload...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Inputs box */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AI: Optimize password check, review file security leaks..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-md text-xs text-slate-200 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none h-11"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white p-2.5 rounded-md self-end cursor-pointer transition-colors"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
