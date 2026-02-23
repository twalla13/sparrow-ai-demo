import { useEffect, useRef, useState } from "react";
import "./App.css";

type Feedback = {
  id: number;
  input_text: string;
  feedback_text: string;
  created_at: string;
};

type Message = {
  role: "user" | "coach";
  text: string;
  created_at: string;
};

const API_BASE = "http://127.0.0.1:8000";

function feedbackToMessages(items: Feedback[]): Message[] {
  const messages: Message[] = [];
  for (const item of items) {
    messages.push({
      role: "user",
      text: item.input_text,
      created_at: item.created_at,
    });
    messages.push({
      role: "coach",
      text: item.feedback_text,
      created_at: item.created_at,
    });
  }
  return messages;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

export default function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function loadHistory() {
    const res = await fetch(`${API_BASE}/history`);
    if (!res.ok) throw new Error(`History failed: ${res.status}`);
    const data: Feedback[] = await res.json();
    setHistory(data);
    setMessages(feedbackToMessages(data));
  }

  useEffect(() => {
    loadHistory().catch((e: unknown) =>
      setError(e instanceof Error ? e.message : "Failed to load history"),
    );
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function resizeTextarea() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    resizeTextarea();
  }

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (loading || trimmed.length < 5) {
      if (trimmed.length < 5 && trimmed.length > 0) {
        setError("Type at least 5 characters.");
      }
      return;
    }

    setError(null);

    // Optimistically add user message
    const now = new Date().toISOString();
    const userMsg: Message = { role: "user", text: trimmed, created_at: now };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input_text: trimmed }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`Analyze failed: ${res.status} ${msg}`);
      }

      const data: Feedback = await res.json();
      const coachMsg: Message = {
        role: "coach",
        text: data.feedback_text,
        created_at: data.created_at,
      };
      setMessages((prev) => [...prev, coachMsg]);

      // Refresh sidebar
      const histRes = await fetch(`${API_BASE}/history`);
      if (histRes.ok) {
        const histData: Feedback[] = await histRes.json();
        setHistory(histData);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      // Remove the optimistic user message on failure
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <span className="header-logo">⛳</span>
        <span className="header-title">Sparrow AI</span>
        <span className="header-subtitle">Golf Swing Coach</span>
      </header>

      <div className="body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-heading">Past Swings</div>
          <div className="sidebar-list">
            {history.length === 0 ? (
              <div className="sidebar-empty">No sessions yet</div>
            ) : (
              [...history].reverse().map((h) => (
                <div className="sidebar-item" key={h.id}>
                  <div className="sidebar-item-text">
                    {h.input_text.length > 40
                      ? h.input_text.slice(0, 40) + "…"
                      : h.input_text}
                  </div>
                  <div className="sidebar-item-date">
                    {formatDate(h.created_at)}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Chat area */}
        <main className="chat-area">
          <div className="chat-thread">
            {messages.length === 0 && !loading ? (
              <div className="chat-empty">
                <span className="chat-empty-icon">🏌️</span>
                <span className="chat-empty-text">
                  Describe your swing and get coaching feedback
                </span>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`message-row ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === "coach" ? "🏌️" : "👤"}
                  </div>
                  <div>
                    <div className="message-bubble">{msg.text}</div>
                    <div className="message-time">
                      {formatTime(msg.created_at)}
                    </div>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="typing-row">
                <div className="message-avatar">🏌️</div>
                <div className="typing-bubble">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div className="input-bar">
            <form className="input-form" onSubmit={handleSubmit}>
              <textarea
                ref={textareaRef}
                className="input-textarea"
                value={input}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                rows={1}
                placeholder="Describe your swing issue…"
              />
              <button
                type="submit"
                className="send-btn"
                disabled={loading || input.trim().length < 5}
                aria-label="Send"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M14.5 8L2 14.5L4.5 8L2 1.5L14.5 8Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </form>
            {error && <div className="error-bar">{error}</div>}
            <div className="input-hint">
              Enter to send · Shift+Enter for new line
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
