import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function CreateMeetingPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [instant, setInstant] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/meetings', {
        title,
        description,
        scheduled_at: scheduledAt || new Date().toISOString(),
        instant,
      });
      if (instant) {
        navigate(`/room/${data.meeting.meeting_code}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 600 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Create a Meeting</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
          Configure a real-time room with video, screen share, chat, and whiteboard.
        </p>

        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: 28 }}>
          <div className="input-group">
            <label>Meeting Title *</label>
            <input
              className="input-field"
              required
              placeholder="e.g., Sprint Planning & Architecture Sync"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Agenda / Description</label>
            <textarea
              className="input-field"
              rows={3}
              placeholder="Optional meeting notes or topics..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: '#fff' }}>
              <input type="checkbox" checked={instant} onChange={(e) => setInstant(e.target.checked)} />
              Start room immediately upon creation
            </label>
          </div>

          {!instant && (
            <div className="input-group">
              <label>Scheduled Date & Time</label>
              <input
                className="input-field"
                type="datetime-local"
                required={!instant}
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Room...' : instant ? 'Create & Enter Room' : 'Schedule Meeting'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
