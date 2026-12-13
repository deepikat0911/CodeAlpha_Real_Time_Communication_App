import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import api from '../services/api';

export default function ChatPanel({ roomCode, socket, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get(`/messages/${roomCode}`);
        setMessages(data.messages || []);
      } catch (err) {
        console.error('Failed to fetch chat history', err);
      }
    };
    loadHistory();
  }, [roomCode]);

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };
    socket.on('receive-message', handleNewMessage);
    return () => socket.off('receive-message', handleNewMessage);
  }, [socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('send-message', { roomCode, content: text.trim() });
    setText('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-glass)', fontWeight: 700 }}>
        In-Meeting Chat
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginTop: '20px' }}>
            No messages yet. Say hello to the room!
          </p>
        )}
        {messages.map((m) => {
          const isMe = m.sender_id === currentUser?.id;
          return (
            <div
              key={m.id}
              style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '82%',
                background: isMe ? 'rgba(99, 102, 241, 0.35)' : 'rgba(30, 41, 82, 0.65)',
                padding: '9px 12px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '3px' }}>
                <span style={{ fontWeight: 600, color: '#cbd5e1' }}>{isMe ? 'You' : m.sender_name}</span>
                <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div style={{ fontSize: '0.9rem', wordBreak: 'break-word' }}>{m.content}</div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} style={{ padding: '12px', borderTop: '1px solid var(--border-glass)', display: 'flex', gap: '8px' }}>
        <input
          className="input-field"
          style={{ flex: 1, padding: '9px 12px' }}
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '9px 14px' }}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
