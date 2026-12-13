import React from 'react';
import { Link } from 'react-router-dom';
import { Video, Shield, Share2, PenTool, Sparkles, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={22} color="#fff" />
          </div>
          <span style={{ fontSize: '1.35rem', fontWeight: 800 }}>SyncSpace</span>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login" className="btn btn-secondary">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary">
            Get Started Free
          </Link>
        </div>
      </header>

      <section style={{ textAlign: 'center', maxWidth: 780, margin: '0 auto 80px' }}>
        <span className="badge badge-scheduled" style={{ marginBottom: 16 }}>
          WebRTC + Socket.IO Real-Time Collaboration
        </span>
        <h1 style={{ fontSize: '3.2rem', fontWeight: 800, lineHeight: 1.15, marginBottom: 20 }}>
          Where Distributed Teams{' '}
          <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Meet, Draw & Ship
          </span>{' '}
          in Real Time.
        </h1>
        <p style={{ fontSize: '1.12rem', color: 'var(--text-secondary)', marginBottom: 32 }}>
          Crystal-clear peer-to-peer video conferencing, instant screen sharing, persistent meeting chat, file exchange, and multiplayer whiteboards in one unified workspace.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
            Launch Your Workspace <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
            Join a Meeting
          </Link>
        </div>
      </section>

      <section className="stats-grid">
        {[
          { icon: <Video color="#60a5fa" />, title: 'Multi-Peer WebRTC Video', desc: 'Low-latency HD audio & video with instant camera/mic hardware controls.' },
          { icon: <Share2 color="#a78bfa" />, title: 'Screen & File Sharing', desc: 'Present windows or full screens while exchanging documents securely.' },
          { icon: <PenTool color="#34d399" />, title: 'Live Collaborative Whiteboard', desc: 'Sketch architecture diagrams together with real-time stroke synchronization.' },
          { icon: <Shield color="#38bdf8" />, title: 'Enterprise Security', desc: 'JWT authentication, bcrypt password hashing, and PostgreSQL persistence.' },
        ].map((item, idx) => (
          <div key={idx} className="glass-card" style={{ padding: 24 }}>
            <div style={{ marginBottom: 14 }}>{item.icon}</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{item.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
