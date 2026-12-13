import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Video, LogIn, Calendar, Clock, Activity, Copy } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMeetings: 0,
    recentMeetings: [],
    upcomingMeetings: [],
    recentActivity: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/meetings/dashboard');
        setStats(data);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleInstantMeeting = async () => {
    try {
      const { data } = await api.post('/meetings', {
        title: `${user.username}'s Instant Sync`,
        description: 'Quick real-time collaboration room',
        instant: true,
      });
      navigate(`/room/${data.meeting.meeting_code}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not start instant meeting');
    }
  };

  const copyInvite = (code) => {
    const url = `${window.location.origin}/room/${code}`;
    navigator.clipboard.writeText(url);
    alert(`Invitation link copied: ${url}`);
  };

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800 }}>Welcome back, {user?.username}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Ready to collaborate with your team in real time?</p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleInstantMeeting} className="btn btn-primary">
            <Video size={18} /> New Instant Meeting
          </button>
          <Link to="/meetings/join" className="btn btn-secondary">
            <LogIn size={18} /> Join with Code
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Total Meetings</div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{loading ? '...' : stats.totalMeetings}</div>
        </div>
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Upcoming / Active</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#60a5fa' }}>
            {loading ? '...' : stats.upcomingMeetings.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Recent Sessions</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#a78bfa' }}>
            {loading ? '...' : stats.recentMeetings.length}
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} color="#60a5fa" /> Upcoming & Active Meetings
          </h3>
          {stats.upcomingMeetings.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No scheduled meetings. Create one to get started!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stats.upcomingMeetings.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: 'rgba(15, 22, 46, 0.7)',
                    border: '1px solid var(--border-glass)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{m.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Code: <strong>{m.meeting_code}</strong> • Host: {m.host_name}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`badge badge-${m.status}`}>{m.status}</span>
                    <button onClick={() => copyInvite(m.meeting_code)} className="btn btn-secondary" style={{ padding: '6px 10px' }} title="Copy Invite Link">
                      <Copy size={14} />
                    </button>
                    <Link to={`/room/${m.meeting_code}`} className="btn btn-primary" style={{ padding: '6px 14px' }}>
                      Join
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={18} color="#34d399" /> Recent Activity
          </h3>
          {stats.recentActivity.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No recent meeting activity recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stats.recentActivity.map((act) => (
                <div
                  key={act.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'rgba(15, 22, 46, 0.55)',
                    border: '1px solid var(--border-glass)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{act.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {new Date(act.attended_at).toLocaleString()}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{act.meeting_code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
