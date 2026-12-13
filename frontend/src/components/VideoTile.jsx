import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Monitor } from 'lucide-react';

export default function VideoTile({
  stream,
  username,
  avatarUrl,
  micOn = true,
  camOn = true,
  isLocal = false,
  screenSharing = false,
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="video-tile">
      {stream && (camOn || screenSharing) ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          style={{ transform: isLocal && !screenSharing ? 'scaleX(-1)' : 'none' }}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <img
            src={avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
            alt={username}
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              border: '3px solid var(--accent-purple)',
              background: '#1e293b',
            }}
          />
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Camera Off</span>
        </div>
      )}

      <div className="video-label">
        {micOn ? <Mic size={14} color="#34d399" /> : <MicOff size={14} color="#ef4444" />}
        <span>
          {username} {isLocal ? '(You)' : ''}
        </span>
        {screenSharing && <Monitor size={14} color="#38bdf8" />}
      </div>
    </div>
  );
}
