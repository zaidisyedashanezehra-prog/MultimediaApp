import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "assistant" | "user", text: string }[]>([
    { role: "assistant", text: "Welcome to NexusSuite. How can I assist you today?" }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const handleSend = async () => {
    if (!inputVal.trim()) return;
    
    const userMsg = inputVal.trim();
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setInputVal("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, history: messages.slice(1) }) // slice(1) to avoid sending initial bot msg unnecessarily
      });

      if (!response.ok) throw new Error("Network response not ok");

      const data = await response.json();
      if (data.error) {
        setMessages(prev => [...prev, { role: "assistant", text: "Error: " + data.error }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", text: data.response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", text: "Sorry, an error occurred while connecting to my neural network." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-[30px] right-[30px] z-[1000] font-main">
      {!open && (
        <button 
          onClick={() => setOpen(true)}
          className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-theme-yellow to-theme-orange text-black flex items-center justify-center cursor-pointer shadow-[0_5px_15px_rgba(250, 204, 21,0.4)] transition-transform hover:scale-110"
        >
          <MessageSquare className="w-[30px] h-[30px]" />
        </button>
      )}

      {open && (
        <div className="absolute bottom-[80px] right-0 w-[350px] max-w-[calc(100vw-40px)] h-[500px] bg-[#0f0f0f]/95 backdrop-blur-[20px] border border-white/10 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-[slideUpFade_0.3s_ease_forwards]">
          <div className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
            <h3 className="m-0 text-base text-white flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5" /> MultiMedia Support
            </h3>
            <button 
              className="bg-transparent border-none text-[#aaa] cursor-pointer p-1 hover:text-white"
              onClick={() => setOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-[15px]" ref={scrollRef}>
            {messages.map((m, i) => (
              <div 
                key={i} 
                className={`max-w-[80%] p-2.5 px-[15px] rounded-xl text-[0.9rem] leading-[1.4] 
                  ${m.role === 'user' 
                    ? 'self-end bg-gradient-to-br from-theme-yellow to-theme-orange text-black rounded-br-sm' 
                    : 'self-start bg-white/10 text-white rounded-bl-sm'}`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="self-start bg-white/10 text-white rounded-bl-sm rounded-xl max-w-[80%] p-2.5 px-[15px] text-[0.9rem] animate-pulse">
                ...
              </div>
            )}
          </div>

          <div className="p-4 border-t border-white/10 flex gap-2.5 bg-black/30">
            <input 
              type="text" 
              placeholder="Type your message..." 
              className="flex-1 bg-black/50 border border-white/10 rounded-lg px-[15px] py-2.5 text-white outline-none focus:border-theme-yellow/50 transition-all font-main"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
            />
            <button 
              className="bg-gradient-to-br from-theme-yellow to-theme-orange border-none rounded-lg w-10 h-10 flex flex-col items-center justify-center cursor-pointer text-black hover:brightness-110"
              onClick={handleSend}
            >
              <Send className="w-5 h-5 -ml-1 mt-1 transform -rotate-12" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
