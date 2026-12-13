import React, { useState, useEffect } from 'react';
import { Upload, Download, FileText } from 'lucide-react';
import api from '../services/api';

export default function FilePanel({ roomCode, socket }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchFiles = async () => {
    try {
      const { data } = await api.get(`/files/${roomCode}`);
      setFiles(data.files || []);
    } catch (err) {
      console.error('Failed to load files', err);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [roomCode]);

  useEffect(() => {
    if (!socket) return;
    const handleNewFile = (file) => {
      setFiles((prev) => [file, ...prev]);
    };
    socket.on('new-file-shared', handleNewFile);
    return () => socket.off('new-file-shared', handleNewFile);
  }, [socket]);

  const handleUpload = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 15 * 1024 * 1024) {
      setError('File exceeds 15MB limit.');
      return;
    }

    setError('');
    setUploading(true);
    const formData = new FormData();
    formData.append('file', selected);

    try {
      const { data } = await api.post(`/files/${roomCode}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFiles((prev) => [data.file, ...prev]);
      socket?.emit('file-shared', { roomCode, file: data.file });
    } catch (err) {
      setError(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-glass)', fontWeight: 700 }}>
        Shared Files
      </div>

      <div style={{ padding: '14px', borderBottom: '1px solid var(--border-glass)' }}>
        <label className="btn btn-primary" style={{ width: '100%', cursor: 'pointer' }}>
          <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload Document or Image'}
          <input type="file" hidden onChange={handleUpload} disabled={uploading} />
        </label>
        {error && <p style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '8px' }}>{error}</p>}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {files.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginTop: '20px' }}>
            No files shared in this session yet.
          </p>
        )}
        {files.map((f) => (
          <div
            key={f.id}
            style={{
              background: 'rgba(30, 41, 82, 0.55)',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid var(--border-glass)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <FileText size={20} color="#60a5fa" />
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                  {f.file_name}
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                  {f.uploader_name} • {(f.file_size / 1024).toFixed(1)} KB
                </div>
              </div>
            </div>
            <a
              href={`${apiBase}/files/download/${f.id}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ padding: '6px 10px' }}
              title="Download"
            >
              <Download size={15} />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
