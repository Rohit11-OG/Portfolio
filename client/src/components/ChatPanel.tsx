import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Send, Bot, User } from "lucide-react";

interface Message {
  id: number;
  text: string;
  sender: "bot" | "user";
}

/** Chat messages and input. Fills its container, which decides size and position. */
export default function ChatPanel({ className = "" }: { className?: string }) {
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      text: "Hi! 👋 I'm Rohit's portfolio assistant. Ask me anything about his skills, projects, experience, or how to get in touch!",
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    const userMsg: Message = { id: Date.now(), text, sender: "user" };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    const botId = Date.now() + 1;

    try {
      // Only send last 6 messages to keep context lean
      const apiMessages = updatedMessages.slice(-6).map(m => ({
        role: m.sender === "bot" ? "assistant" : "user",
        content: m.text
      }));

      const response = await fetch('/api/chat', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages })
      });

      if (!response.ok || !response.body) throw new Error("Failed to fetch");

      setIsTyping(false);
      // Add empty bot message that we'll stream into
      setMessages(prev => [...prev, { id: botId, text: "", sender: "bot" }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.error) {
              setMessages(prev => prev.map(m => m.id === botId ? { ...m, text: parsed.error } : m));
              return;
            }
            if (parsed.content) {
              setMessages(prev => prev.map(m =>
                m.id === botId ? { ...m, text: m.text + parsed.content } : m
              ));
            }
          } catch {}
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setIsTyping(false);
      setMessages(prev => [...prev, { id: botId, text: "Sorry, I'm having trouble connecting to the server.", sender: "bot" }]);
    }
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`flex flex-1 min-h-0 flex-col ${className}`}>
      {/* Messages Area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 8,
              flexDirection: msg.sender === "user" ? "row-reverse" : "row",
              animation: "msgAppear 0.3s ease-out",
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: msg.sender === "bot"
                  ? "linear-gradient(135deg, #8b5cf6, #6366f1)"
                  : "linear-gradient(135deg, #3b82f6, #2563eb)",
                boxShadow: msg.sender === "bot"
                  ? "0 0 12px rgba(139, 92, 246, 0.3)"
                  : "0 0 12px rgba(59, 130, 246, 0.3)",
              }}
            >
              {msg.sender === "bot" ? (
                <Bot style={{ width: 16, height: 16, color: "white" }} />
              ) : (
                <User style={{ width: 16, height: 16, color: "white" }} />
              )}
            </div>

            {/* Bubble */}
            <div
              style={{
                maxWidth: "78%",
                padding: "10px 14px",
                fontSize: 13.5,
                lineHeight: 1.5,
                whiteSpace: "pre-line",
                borderRadius: msg.sender === "bot" ? "18px 18px 18px 4px" : "18px 18px 4px 18px",
                background: msg.sender === "bot"
                  ? "linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(99, 102, 241, 0.08))"
                  : "var(--chat-user, linear-gradient(135deg, #8b5cf6, #6366f1))",
                color: msg.sender === "user" ? "white" : undefined,
                border: msg.sender === "bot" ? "1px solid rgba(139, 92, 246, 0.15)" : "none",
                boxShadow: msg.sender === "user"
                  ? "0 4px 15px rgba(139, 92, 246, 0.3)"
                  : "none",
              }}
              className={msg.sender === "bot" ? "text-foreground" : ""}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, animation: "msgAppear 0.3s ease-out" }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #8b5cf6, #6366f1)",
                boxShadow: "0 0 12px rgba(139, 92, 246, 0.3)",
              }}
            >
              <Bot style={{ width: 16, height: 16, color: "white" }} />
            </div>
            <div
              style={{
                padding: "12px 18px",
                borderRadius: "18px 18px 18px 4px",
                background: "linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(99, 102, 241, 0.08))",
                border: "1px solid rgba(139, 92, 246, 0.15)",
                display: "flex",
                gap: 5,
                alignItems: "center",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", animation: "typingDot 1.4s infinite", animationDelay: "0s" }} />
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", animation: "typingDot 1.4s infinite", animationDelay: "0.2s" }} />
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", animation: "typingDot 1.4s infinite", animationDelay: "0.4s" }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length <= 1 && (
        <div style={{ padding: "0 16px 8px", display: "flex", flexWrap: "wrap", gap: 6 }}>
          {["Skills", "Projects", "Experience", "Contact"].map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              style={{
                padding: "6px 14px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 500,
                border: "1px solid rgba(139, 92, 246, 0.3)",
                cursor: "pointer",
                transition: "all 0.3s",
                background: "rgba(139, 92, 246, 0.08)",
              }}
              className="text-foreground hover:bg-[rgba(139,92,246,0.2)]"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid rgba(139, 92, 246, 0.12)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "rgba(139, 92, 246, 0.03)",
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          style={{
            flex: 1,
            borderRadius: 24,
            fontSize: 13.5,
            border: "1px solid rgba(139, 92, 246, 0.2)",
            padding: "10px 16px",
            background: "transparent",
            transition: "border-color 0.3s",
          }}
          className="focus:border-[#8b5cf6] placeholder:text-muted-foreground/60"
        />
        <button
          onClick={handleSend}
          aria-label="Send message"
          disabled={!input.trim()}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "none",
            cursor: input.trim() ? "pointer" : "default",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: input.trim()
              ? "linear-gradient(135deg, #8b5cf6, #6366f1)"
              : "rgba(139, 92, 246, 0.15)",
            transition: "all 0.3s",
            boxShadow: input.trim() ? "0 4px 15px rgba(139, 92, 246, 0.4)" : "none",
            flexShrink: 0,
          }}
        >
          <Send style={{ width: 18, height: 18, color: "white", opacity: input.trim() ? 1 : 0.4 }} />
        </button>
      </div>
      <style>{`
        @keyframes msgAppear {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
