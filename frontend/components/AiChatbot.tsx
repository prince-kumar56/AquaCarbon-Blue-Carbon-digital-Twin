"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, X, Bot, User } from "lucide-react";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
  time: string;
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Operator Link Established. I am your AI Operations Assistant. Ask me about emissions, traffic, carbon credits, or restoration specs.", sender: "bot", time: "12:00" },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userText = inputVal;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

    // Add user message
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), text: userText, sender: "user", time: timeStr },
    ]);
    setInputVal("");
    setIsTyping(true);

    // Simulate AI thinking delay
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsTyping(false);

    let reply = "";
    const lowerText = userText.toLowerCase();

    // Contextual responses based on keywords
    if (lowerText.includes("emissions") || lowerText.includes("emit") || lowerText.includes("carbon") || lowerText.includes("co2")) {
      reply = "Our telemetry reports city carbon intensity is at 2.44 kt/day. Industrial North represents 32% of total load, while the Solar Farm West offsets 12 tonnes daily.";
    } else if (lowerText.includes("traffic") || lowerText.includes("speed") || lowerText.includes("vehicle") || lowerText.includes("congest")) {
      reply = "Live WebSocket signals show Airport Corridor is experiencing high traffic density (88% congestion load). Average speed across the city corridor is 38 km/h.";
    } else if (lowerText.includes("restore") || lowerText.includes("plant") || lowerText.includes("tree") || lowerText.includes("species")) {
      reply = "AI Ingestion Core recommends planting Giant Bamboo or Banyan trees in the Industrial North to buffer emissions, which provides a high carbon offset index (ROI 1:4.8).";
    } else if (lowerText.includes("credits") || lowerText.includes("credit") || lowerText.includes("award")) {
      reply = "The operations center has accumulated 920 carbon credits (CRD) today from EV fleet offsets and active smart solar grid power redirections.";
    } else if (lowerText.includes("hello") || lowerText.includes("hi") || lowerText.includes("hey")) {
      reply = "Operator signature verified. Online and ready. How may I assist your operations dashboard audit?";
    } else {
      reply = "Telemetry index parsed. I can retrieve stats on emissions loads, traffic bottlenecks, carbon credits, or forestry tree species recommendation files.";
    }

    setMessages((prev) => [
      ...prev,
      { id: String(Date.now() + 1), text: reply, sender: "bot", time: timeStr },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[320px] sm:w-[350px] h-[400px] bg-[#0E1420]/95 border border-[rgba(99,179,237,0.18)] rounded-2xl flex flex-col overflow-hidden shadow-2xl backdrop-blur-md mb-3 animate-fade-in">
          
          {/* Header */}
          <div className="h-11 bg-[#141B2B] border-b border-[rgba(99,179,237,0.10)] px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot size={14} className="text-[#00E5FF]" />
              <span className="font-mono text-[10px] font-bold tracking-widest text-slate-300 uppercase">
                AI Operations Assistant
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-500 hover:text-white p-1 rounded transition-all cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* Messages list */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
            {messages.map((m) => {
              const isBot = m.sender === "bot";
              return (
                <div key={m.id} className={`flex gap-2 max-w-[85%] ${isBot ? "self-start" : "ml-auto flex-row-reverse"}`}>
                  <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] ${
                    isBot ? "bg-[#00E5FF18] text-[#00E5FF]" : "bg-[#00FF9D18] text-[#00FF9D]"
                  }`}>
                    {isBot ? <Bot size={10} /> : <User size={10} />}
                  </div>
                  <div className={`rounded-xl p-2.5 text-[11px] font-mono leading-relaxed relative ${
                    isBot 
                      ? "bg-[#141B2B] text-slate-300 rounded-tl-none border border-[rgba(99,179,237,0.08)]" 
                      : "bg-[#00FF9D10] text-[#00FF9D] rounded-tr-none border border-[#00FF9D20]"
                  }`}>
                    <p>{m.text}</p>
                    <span className="text-[8px] text-slate-600 block mt-1 text-right">{m.time}</span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-2 items-center text-[9px] font-mono text-slate-500">
                <Bot size={12} className="text-[#00E5FF] animate-pulse" />
                <span>AI Ingestor Decrypting...</span>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="h-12 border-t border-[rgba(99,179,237,0.10)] bg-[#141B2B]/40 px-3 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask operations core..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 bg-transparent border-none text-[11px] font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              className="w-7 h-7 rounded-lg bg-[#00E5FF12] border border-[#00E5FF40] text-[#00E5FF] hover:bg-[#00E5FF20] flex items-center justify-center cursor-pointer transition-all shrink-0"
            >
              <Send size={11} />
            </button>
          </form>

        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-[#0E1420]/95 hover:bg-[#141B2B] border border-[rgba(99,179,237,0.22)] hover:border-[#00E5FF] text-[#00E5FF] flex items-center justify-center cursor-pointer transition-all shadow-xl hover:shadow-[0_0_15px_rgba(0,229,255,0.25)] animate-float"
      >
        <MessageSquare size={18} />
      </button>

    </div>
  );
}
