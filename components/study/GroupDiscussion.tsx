"use client";
import { useCallback, useEffect, useState } from "react";

type Message = { user_id: string; body: string; created_at: string };

export function GroupDiscussion({ id }: { id: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const load = useCallback(async () => {
    const response = await fetch(`/api/group-messages?id=${id}`);
    if (response.ok) {
      const data = (await response.json()) as { messages: Message[] };
      setMessages(data.messages);
    }
  }, [id]);
  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 10000);
    return () => clearInterval(timer);
  }, [load]);
  const send = async () => {
    if (!draft.trim()) return;
    const response = await fetch("/api/group-messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, body: draft }),
    });
    if (response.ok) {
      setDraft("");
      await load();
    }
  };
  return <div className="mt-3">
    <div className="max-h-48 overflow-auto rounded border p-2">
      {messages.map((message, i) => <p key={i} className="mb-2 text-xs">
        <b>{message.user_id}</b>: {message.body}
      </p>)}
    </div>
    <div className="mt-2 flex gap-2">
      <input className="min-w-0 flex-1 rounded border p-2 text-sm" value={draft}
        onChange={event => setDraft(event.target.value)} placeholder="Thảo luận…" />
      <button onClick={() => void send()} className="sticker-btn bg-teal-soft px-2">Gửi</button>
    </div>
  </div>;
}
