import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function JoinMeetingPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const cleanCode = code.trim().toUpperCase();
      await api.post(`/meetings/${cleanCode}/join`);
      navigate(`/room/${cleanCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to join meeting room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 480 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Join a Meeting</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Enter the unique meeting code shared by your host (e.g., SYNC-9910).
        </p>

        <form onSubmit={handleJoin} className="glass-card" style={{ padding: 28 }}>
          {error && (
            <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: 10, borderRadius: 8, marginBottom: 16, fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          <div className="input-group">
            <label>Meeting Code</label>
            <input
              className="input-field"
              required
              placeholder="SYNC-XXXX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Connecting...' : 'Join Meeting Room'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
