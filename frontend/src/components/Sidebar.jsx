import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  LogIn,
  History,
  User,
  Settings,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px', padding: '0 8px' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>SyncSpace</h2>
            <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>Real-Time Suite</span>
          </div>
        </div>

        <nav>
          <NavLink to="/dashboard" className="nav-item">
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/meetings/create" className="nav-item">
            <Video size={18} /> Create Meeting
          </NavLink>
          <NavLink to="/meetings/join" className="nav-item">
            <LogIn size={18} /> Join Meeting
          </NavLink>
          <NavLink to="/meetings/history" className="nav-item">
            <History size={18} /> Meeting History
          </NavLink>
          <NavLink to="/profile" className="nav-item">
            <User size={18} /> Profile
          </NavLink>
          <NavLink to="/settings" className="nav-item">
            <Settings size={18} /> Settings
          </NavLink>
        </nav>
      </div>

      <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', padding: '0 6px' }}>
          <img
            src={user?.avatar_url}
            alt={user?.username}
            style={{ width: 36, height: 36, borderRadius: '50%', background: '#1e293b' }}
          />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {user?.username}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {user?.email}
            </div>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}
