import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const [micMuted, setMicMuted] = useState(Boolean(user?.default_mic_muted));
  const [camOff, setCamOff] = useState(Boolean(user?.default_cam_off));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', {
        default_mic_muted: micMuted,
        default_cam_off: camOff,
      });
      updateUserState(data.user);
      alert('Audio/Video preferences saved!');
    } catch {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 560 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Workspace Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Configure default hardware behavior when joining meetings.
        </p>

        <form onSubmit={handleSave} className="glass-card" style={{ padding: 28 }}>
          <div className="input-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', cursor: 'pointer' }}>
              <input type="checkbox" checked={micMuted} onChange={(e) => setMicMuted(e.target.checked)} />
              Mute microphone automatically upon joining meetings
            </label>
          </div>

          <div className="input-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', cursor: 'pointer' }}>
              <input type="checkbox" checked={camOff} onChange={(e) => setCamOff(e.target.checked)} />
              Turn camera off automatically upon joining meetings
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 12 }} disabled={saving}>
            {saving ? 'Saving Preferences...' : 'Save Preferences'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
