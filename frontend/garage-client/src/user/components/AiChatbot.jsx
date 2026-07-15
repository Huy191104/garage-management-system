import { useState, useEffect, useRef } from "react";
import aiChatService from "../../shared/services/aiChatService";

const QUICK_PROMPTS = [
  "📍 Địa chỉ garage ở đâu?",
  "⏰ Giờ làm việc của GMS?",
  "📞 Hotline liên hệ 24/7?",
  "🛠️ Các dịch vụ chính?",
  "🎁 Khuyến mãi mới nhất?",
  "📅 Làm sao để đặt lịch?"
];

function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "model",
      text: "Xin chào! Tôi là Trợ lý ảo GMS Garage. Tôi có thể giúp gì cho bạn hôm nay? 😊"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  
  const messagesEndRef = useRef(null);

  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const chatKey = user ? `gms_ai_chat_history_${user.id}` : "gms_ai_chat_history_guest";

  // Restore chat history from sessionStorage on load or when user state changes
  useEffect(() => {
    const saved = sessionStorage.getItem(chatKey);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Lỗi phục hồi lịch sử chat:", e);
      }
    } else {
      setMessages([
        {
          id: "welcome",
          role: "model",
          text: "Xin chào! Tôi là Trợ lý ảo GMS Garage. Tôi có thể giúp gì cho bạn hôm nay? 😊"
        }
      ]);
    }
  }, [chatKey]);

  // Save chat history to sessionStorage whenever it changes
  const saveHistory = (newMessages) => {
    setMessages(newMessages);
    sessionStorage.setItem(chatKey, JSON.stringify(newMessages));
  };

  // Auto scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    if (!textToSend) setInputText("");

    // 1. Add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text: text.trim()
    };
    const updatedMessages = [...messages, userMsg];
    saveHistory(updatedMessages);

    // 2. Start typing effect
    setIsTyping(true);

    try {
      // Create history package for AI context
      const historyPayload = messages
        .filter(m => m.id !== "welcome")
        .map(m => ({ role: m.role, text: m.text }));

      const res = await aiChatService.sendMessage(text.trim(), historyPayload);
      const replyText = res.data?.data?.reply || "Xin lỗi, tôi gặp sự cố kết nối. Bạn hãy thử lại sau nhé!";

      // 3. Add bot reply
      setTimeout(() => {
        const botMsg = {
          id: `bot-${Date.now()}`,
          role: "model",
          text: replyText
        };
        saveHistory([...updatedMessages, botMsg]);
        setIsTyping(false);
      }, 600);

    } catch (err) {
      console.error("Lỗi gửi tin nhắn AI:", err);
      setIsTyping(false);
      const errMsg = {
        id: `err-${Date.now()}`,
        role: "model",
        text: "Xin lỗi, hệ thống AI của GMS Garage hiện tại đang bảo trì. Bạn vui lòng liên hệ hotline 1900 1234 để được hỗ trợ tức thì nhé!"
      };
      saveHistory([...updatedMessages, errMsg]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setHasNewMessage(false);
    }
  };

  return (
    <div className="ai-chatbot-wrapper">
      {/* Bong bóng chat nổi */}
      <button 
        className={`chatbot-bubble ${isOpen ? "active" : ""} ${hasNewMessage ? "shake" : ""}`} 
        onClick={toggleOpen}
        title="Trợ lý ảo GMS hỗ trợ 24/7"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2.5" fill="none">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <div className="bubble-icon-wrap">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
              <circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/>
            </svg>
            <span className="bubble-pulse" />
          </div>
        )}
      </button>

      {/* Khung chat */}
      <div className={`chatbot-window ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-bot-info">
            <div className="bot-avatar">
              GMS
            </div>
            <div>
              <div className="bot-name">Trợ lý ảo GMS</div>
              <div className="bot-status">
                <span className="status-dot"></span>
                Sẵn sàng hỗ trợ 24/7
              </div>
            </div>
          </div>
          <button className="chat-close-btn" onClick={() => setIsOpen(false)}>
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Khung hội thoại */}
        <div className="chat-messages-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-message-row ${msg.role === "user" ? "user" : "bot"}`}>
              {msg.role !== "user" && (
                <div className="msg-bot-avatar">🤖</div>
              )}
              <div className="chat-message-bubble">
                {msg.text}
              </div>
            </div>
          ))}

          {/* Hiệu ứng gõ chữ */}
          {isTyping && (
            <div className="chat-message-row bot">
              <div className="msg-bot-avatar">🤖</div>
              <div className="chat-message-bubble typing-indicator-bubble">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Gợi ý câu hỏi nhanh (chỉ hiện khi bot không trong trạng thái gõ và có ít tin nhắn hoặc tiện dụng) */}
        <div className="chat-quick-prompts">
          <div className="quick-prompt-title">💡 Gợi ý nhanh cho bạn:</div>
          <div className="quick-prompt-list">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button 
                key={i} 
                className="quick-prompt-item" 
                onClick={() => handleSend(prompt)}
                disabled={isTyping}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Footer ô nhập */}
        <div className="chat-footer">
          <input
            type="text"
            className="chat-input"
            placeholder="Nhập câu hỏi của bạn..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isTyping}
          />
          <button 
            className="chat-send-btn" 
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        .ai-chatbot-wrapper {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 9999;
          font-family: 'Inter', sans-serif;
        }

        /* Bong bóng nổi */
        .chatbot-bubble {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(255, 85, 0, 0.4), inset 0 2px 2px rgba(255,255,255,0.2);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          outline: none;
        }
        .chatbot-bubble:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 12px 28px rgba(255, 85, 0, 0.5);
        }
        .chatbot-bubble.active {
          transform: rotate(90deg);
          background: #1e2535;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }
        .bubble-icon-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .bubble-pulse {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: rgba(255, 140, 58, 0.4);
          animation: pulse-wave 2s infinite;
          z-index: -1;
          left: 0;
          top: 0;
        }
        @keyframes pulse-wave {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes shake-bot {
          0%, 100% { transform: rotate(0); }
          20%, 60% { transform: rotate(-8deg); }
          40%, 80% { transform: rotate(8deg); }
        }
        .chatbot-bubble.shake {
          animation: shake-bot 0.6s ease-in-out infinite;
        }

        /* Khung chat widget kính mờ */
        .chatbot-window {
          position: absolute;
          bottom: 72px;
          right: 0;
          width: 370px;
          height: 520px;
          background: rgba(19, 23, 34, 0.85);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border: 1.5px solid rgba(255, 140, 58, 0.3);
          border-radius: 20px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 15px rgba(255, 106, 26, 0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          opacity: 0;
          transform: translateY(20px) scale(0.95);
          pointer-events: none;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @media (max-width: 480px) {
          .chatbot-window {
            width: calc(100vw - 40px);
            right: -10px;
            height: 480px;
          }
        }
        .chatbot-window.open {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: all;
        }

        /* Header */
        .chat-header {
          padding: 16px 20px;
          background: rgba(10, 12, 18, 0.5);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .chat-bot-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .bot-avatar {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          border-radius: 50%;
          color: #fff;
          font-weight: 800;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(255,85,0,0.3);
        }
        .bot-name {
          font-size: 14.5px;
          font-weight: 700;
          color: #fff;
        }
        .bot-status {
          font-size: 11.5px;
          color: #8c96a3;
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 2px;
        }
        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 6px #10b981;
        }
        .chat-close-btn {
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          transition: color 0.15s;
          padding: 4px;
          display: flex;
          align-items: center;
        }
        .chat-close-btn:hover { color: #fff; }

        /* Khung hội thoại */
        .chat-messages-container {
          flex-grow: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        /* Custom Scrollbar */
        .chat-messages-container::-webkit-scrollbar { width: 4px; }
        .chat-messages-container::-webkit-scrollbar-track { background: transparent; }
        .chat-messages-container::-webkit-scrollbar-thumb { background: rgba(255, 140, 58, 0.15); border-radius: 9999px; }
        .chat-messages-container::-webkit-scrollbar-thumb:hover { background: rgba(255, 140, 58, 0.3); }

        .chat-message-row {
          display: flex;
          gap: 10px;
          max-width: 85%;
        }
        .chat-message-row.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }
        .chat-message-row.bot {
          align-self: flex-start;
        }
        .msg-bot-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(255,140,58,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
          border: 1px solid rgba(255,140,58,0.25);
        }
        .chat-message-bubble {
          padding: 10px 14px;
          border-radius: 16px;
          font-size: 13px;
          line-height: 1.5;
          word-break: break-word;
          white-space: pre-wrap;
        }
        .chat-message-row.user .chat-message-bubble {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-bottom-right-radius: 2px;
          box-shadow: 0 4px 12px rgba(255,85,0,0.15);
        }
        .chat-message-row.bot .chat-message-bubble {
          background: #232b3c;
          color: #e2e8f0;
          border-bottom-left-radius: 2px;
          border: 1px solid rgba(255,255,255,0.03);
        }

        /* Hiệu ứng gõ chữ dots */
        .typing-indicator-bubble {
          padding: 12px 16px !important;
        }
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 4px;
          height: 8px;
        }
        .typing-indicator span {
          width: 6px;
          height: 6px;
          background: #8c96a3;
          border-radius: 50%;
          animation: typing-dots 1.4s infinite ease-in-out;
        }
         /* Gợi ý câu hỏi nhanh */
        .chat-quick-prompts {
          padding: 12px 16px;
          border-top: 1px solid rgba(255,255,255,0.04);
          background: rgba(10,12,18,0.25);
          max-height: 140px;
          overflow-y: auto;
        }
        .chat-quick-prompts::-webkit-scrollbar {
          width: 4px;
        }
        .chat-quick-prompts::-webkit-scrollbar-track {
          background: transparent;
        }
        .chat-quick-prompts::-webkit-scrollbar-thumb {
          background: rgba(255, 140, 58, 0.2);
          border-radius: 9999px;
        }
        .chat-quick-prompts::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 140, 58, 0.4);
        }
        .quick-prompt-title {
          font-size: 11px;
          font-weight: 700;
          color: #8c96a3;
          margin-bottom: 8px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
        .quick-prompt-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }
        .quick-prompt-item {
          padding: 8px 10px;
          background: rgba(255, 140, 58, 0.06);
          border: 1px solid rgba(255, 140, 58, 0.15);
          border-radius: 8px;
          color: #ff8c3a;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
          text-align: left;
          line-height: 1.3;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .quick-prompt-item:hover {
          background: rgba(255, 140, 58, 0.12);
          border-color: rgba(255, 140, 58, 0.35);
          transform: translateY(-1px);
        }
        .quick-prompt-item:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Footer nhập tin nhắn */
        .chat-footer {
          padding: 14px 20px;
          background: rgba(10, 12, 18, 0.5);
          border-top: 1px solid rgba(255,255,255,0.06);
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .chat-input {
          flex-grow: 1;
          background: rgba(0,0,0,0.3);
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 10px 14px;
          color: #fff;
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s;
          box-sizing: border-box;
        }
        .chat-input:focus {
          border-color: rgba(255, 140, 58, 0.6);
        }
        .chat-send-btn {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .chat-send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(255,85,0,0.35);
        }
        .chat-send-btn:disabled {
          background: #232b3c;
          color: #475569;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

export default AiChatbot;
