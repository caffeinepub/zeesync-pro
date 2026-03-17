import { Input } from "@/components/ui/input";
import { useEffect, useRef, useState } from "react";
import type { Booking, ChatMessage } from "../data/seedData";

interface Props {
  bookingId: string;
  bookings: Booking[];
  messages: ChatMessage[];
  onBack: () => void;
  onSend: (msg: ChatMessage) => void;
}

export function ChatScreen({
  bookingId,
  bookings,
  messages,
  onBack,
  onSend,
}: Props) {
  const booking = bookings.find((b) => b.id === bookingId);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" }); // eslint-disable
  }); // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages

  const handleSend = () => {
    if (!text.trim()) return;
    onSend({
      id: `msg${Date.now()}`,
      bookingId,
      senderId: "customer",
      text: text.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    setText("");
  };

  return (
    <div className="mobile-shell flex flex-col bg-muted">
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-4 flex-shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="text-white/70 text-sm mb-3 flex items-center gap-1"
        >
          ← Back
        </button>
        {booking && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <span>👷</span>
            </div>
            <div>
              <p className="font-semibold">{booking.workerName}</p>
              <p className="text-white/60 text-xs">
                {booking.workerCategory} • {booking.status}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
        style={{ paddingBottom: "80px" }}
      >
        {messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <p className="text-3xl mb-2">💬</p>
            <p>No messages yet. Say hello!</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.senderId === "customer" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                msg.senderId === "customer"
                  ? "bg-blue-brand text-white rounded-br-sm"
                  : "bg-white text-navy shadow-card rounded-bl-sm"
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p
                className={`text-[10px] mt-1 ${msg.senderId === "customer" ? "text-white/60" : "text-muted-foreground"}`}
              >
                {msg.time}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-border px-4 py-3 flex gap-2">
        <Input
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1"
        />
        <button
          type="button"
          onClick={handleSend}
          className="w-10 h-10 rounded-full bg-blue-brand text-white flex items-center justify-center flex-shrink-0"
        >
          →
        </button>
      </div>
    </div>
  );
}
