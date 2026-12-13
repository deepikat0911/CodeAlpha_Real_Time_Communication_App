import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function MeetingHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get('/meetings/history');
        setHistory(data.history || []);
      } catch (err) {
        console.error('History fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Meeting History</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        Complete archive of your hosted and attended SyncSpace sessions.
      </p>

      <div className="glass-card" style={{ overflowX: 'auto', padding: 20 }}>
        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading history...</p>
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No meetings found yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                <th style={{ padding: '12px' }}>Meeting Title</th>
                <th style={{ padding: '12px' }}>Code</th>
                <th style={{ padding: '12px' }}>Host</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px' }}>Stats</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid rgba(129,140,248,0.1)' }}>
                  <td style={{ padding: '14px 12px', fontWeight: 600 }}>{m.title}</td>
                  <td style={{ padding: '14px 12px', fontFamily: 'monospace' }}>{m.meeting_code}</td>
                  <td style={{ padding: '14px 12px' }}>{m.host_name}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <span className={`badge badge-${m.status}`}>{m.status}</span>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {m.participant_count} users • {m.message_count} msgs • {m.file_count} files
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    {m.status !== 'ended' ? (
                      <Link to={`/room/${m.meeting_code}`} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                        Rejoin
                      </Link>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
