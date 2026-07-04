import { useState, useRef, useEffect, FormEvent } from "react";
import { MessageSquare, Send, X, ChevronDown, Smile } from "lucide-react";

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isMe: boolean;
}

interface ChatWidgetProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  unreadCount: number;
  setUnreadCount: (count: number) => void;
}

const PRESET_PHRASES = [
  "¡Buena batalla! ⚔️",
  "¡Prepárate para morder el polvo! 🏴‍☠️",
  "¡Gomu Gomu No...! 🥊",
  "¡Haki activado! 🔥",
  "¡No me rendiré jamás! 💪",
  "¡Jajaja, excelente golpe! ⭐",
  "¡Lag lag! 📡",
  "¡La recompensa será mía! 🪙"
];

export function ChatWidget({
  messages,
  onSendMessage,
  isOpen,
  setIsOpen,
  unreadCount,
  setUnreadCount
}: ChatWidgetProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);

  // Auto-scroll al final con cada nuevo mensaje
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Si se abre el chat, limpiar el contador de no leídos
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen, setUnreadCount]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
    setShowEmojis(false);
  };

  const handlePresetClick = (phrase: string) => {
    onSendMessage(phrase);
    setShowEmojis(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Ventana de Chat Abierta */}
      {isOpen ? (
        <div className="w-80 md:w-96 h-96 bg-[#120729]/95 border-2 border-[#5c3c92] shadow-[0_10px_30px_rgba(0,0,0,0.8)] rounded-2xl flex flex-col overflow-hidden backdrop-blur-md animate-[slideUp_0.2s_ease-out]">
          
          {/* Cabecera del Chat */}
          <div className="bg-gradient-to-r from-[#3e1f66] to-[#1d0a3d] p-3 border-b border-[#5c3c92]/50 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></span>
              <span className="font-mono text-xs font-black text-[#ffe680] tracking-wider uppercase">CHAT ONLINE GLOBAL</span>
            </div>
            <div className="flex items-center gap-1">
              <button 
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/70 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-all"
                title="Minimizar chat"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lista de Mensajes */}
          <div className="flex-grow p-3 overflow-y-auto space-y-2.5 custom-scrollbar min-h-0">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <MessageSquare className="w-10 h-10 text-white/10 mb-2" />
                <p className="text-xs text-white/40 font-mono">No hay mensajes. ¡Di hola a los demás piratas de la Grand Line!</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[85%] ${msg.isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                >
                  <span className="text-[9px] text-[#ffe680]/60 font-mono mb-0.5">
                    {msg.sender} • {msg.time}
                  </span>
                  <div 
                    className={`px-3 py-1.5 rounded-2xl text-xs font-sans break-words ${
                      msg.isMe 
                        ? "bg-[#ff3c69] text-white rounded-tr-none shadow-[0_2px_8px_rgba(255,60,105,0.25)]" 
                        : "bg-[#2b1754] text-white rounded-tl-none border border-[#4d328c]/40"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Frases rápidas preset (Collapsible) */}
          <div className="px-2 py-1 bg-black/30 border-t border-[#5c3c92]/20 shrink-0">
            <div className="flex gap-1.5 overflow-x-auto py-1 custom-scrollbar scrollbar-hide">
              {PRESET_PHRASES.map((phrase, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePresetClick(phrase)}
                  className="px-2.5 py-1 bg-[#1c0c38] hover:bg-[#ffe680] hover:text-[#120524] text-white/80 border border-white/5 text-[10px] rounded-full font-mono font-bold whitespace-nowrap transition-all cursor-pointer"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          {/* Formulario de envío */}
          <form 
            onSubmit={handleSubmit} 
            className="p-2 border-t border-[#5c3c92]/40 bg-[#0e0422] flex gap-1.5 items-center shrink-0"
          >
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escribe un mensaje..."
              maxLength={70}
              className="flex-grow bg-[#190933] text-white placeholder-white/30 text-xs border border-[#5c3c92]/30 focus:border-[#ffe680] rounded-xl px-3 py-2 outline-none font-sans"
            />
            
            <button 
              type="submit"
              disabled={!inputText.trim()}
              className={`p-2 rounded-xl text-white flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                inputText.trim() 
                  ? "bg-[#ff3c69] hover:bg-[#ff1f53] shadow-[0_0_10px_rgba(255,60,105,0.4)]" 
                  : "bg-white/5 opacity-50 cursor-not-allowed"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      ) : (
        /* Botón Flotante Minimizado */
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative bg-gradient-to-r from-[#ff3c69] to-[#bf1137] hover:scale-105 active:scale-95 text-white p-3.5 rounded-full shadow-[0_5px_20px_rgba(255,60,105,0.4)] hover:shadow-[0_5px_25px_rgba(255,60,105,0.6)] cursor-pointer transition-all border border-pink-400/20 flex items-center gap-2 group"
          title="Abrir Chat Global"
        >
          <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-all" />
          <span className="font-mono text-xs font-black tracking-wide hidden sm:inline uppercase">CHAT GLOBAL</span>
          
          {/* Badge de No Leídos */}
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-[#120524] font-black text-[10px] w-5 h-5 rounded-full border-2 border-[#120729] flex items-center justify-center animate-bounce">
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
