import React from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

export default function ParticipantsPanel({ participants }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-glass)', fontWeight: 700 }}>
        Participants ({participants.length})
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {participants.map((p) => (
          <div
            key={p.socketId}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(30, 41, 82, 0.55)',
              border: '1px solid var(--border-glass)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.username}`}
                alt={p.username}
                style={{ width: 32, height: 32, borderRadius: '50%' }}
              />
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.username}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {p.micOn ? <Mic size={16} color="#34d399" /> : <MicOff size={16} color="#ef4444" />}
              {p.camOn ? <Video size={16} color="#34d399" /> : <VideoOff size={16} color="#ef4444" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
