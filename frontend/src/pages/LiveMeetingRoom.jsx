import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MessageSquare,
  Users,
  PenTool,
  Paperclip,
  PhoneOff,
  Copy,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createSocketConnection } from '../services/socket';
import api from '../services/api';
import VideoTile from '../components/VideoTile';
import ChatPanel from '../components/ChatPanel';
import ParticipantsPanel from '../components/ParticipantsPanel';
import WhiteboardPanel from '../components/WhiteboardPanel';
import FilePanel from '../components/FilePanel';

const getIceServers = () => {
  const servers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
  if (import.meta.env.VITE_TURN_URL) {
    servers.push({
      urls: import.meta.env.VITE_TURN_URL,
      username: import.meta.env.VITE_TURN_USERNAME,
      credential: import.meta.env.VITE_TURN_CREDENTIAL,
    });
  }
  return { iceServers: servers };
};

export default function LiveMeetingRoom() {
  const { code } = useParams();
  const roomCode = code.toUpperCase();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [meeting, setMeeting] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [peers, setPeers] = useState({});
  const [participants, setParticipants] = useState([]);
  const [micOn, setMicOn] = useState(!user?.default_mic_muted);
  const [camOn, setCamOn] = useState(!user?.default_cam_off);
  const [screenSharing, setScreenSharing] = useState(false);
  const [activePanel, setActivePanel] = useState('chat');
  const [mediaError, setMediaError] = useState('');

  const socketRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const initRoom = async () => {
      try {
        const { data } = await api.post(`/meetings/${roomCode}/join`);
        if (!isMounted) return;
        setMeeting(data.meeting);

        let stream = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          stream.getAudioTracks().forEach((t) => (t.enabled = !user?.default_mic_muted));
          stream.getVideoTracks().forEach((t) => (t.enabled = !user?.default_cam_off));
        } catch (err) {
          setMediaError('Camera/Microphone permission denied or device unavailable. Joined in listen-only mode.');
          stream = new MediaStream();
        }

        localStreamRef.current = stream;
        setLocalStream(stream);

        const socket = createSocketConnection();
        socketRef.current = socket;

        const createPeerConnection = (targetSocketId, peerMeta) => {
          const pc = new RTCPeerConnection(getIceServers());

          stream.getTracks().forEach((track) => {
            pc.addTrack(track, stream);
          });

          pc.onicecandidate = (event) => {
            if (event.candidate) {
              socket.emit('webrtc-ice-candidate', {
                targetSocketId,
                candidate: event.candidate,
              });
            }
          };

          pc.ontrack = (event) => {
            const [remoteStream] = event.streams;
            setPeers((prev) => ({
              ...prev,
              [targetSocketId]: {
                ...(prev[targetSocketId] || peerMeta),
                stream: remoteStream,
              },
            }));
          };

          peerConnectionsRef.current[targetSocketId] = pc;
          return pc;
        };

        socket.on('connect', () => {
          socket.emit('join-room', { roomCode, user });
        });

        socket.on('existing-participants', async (existingUsers) => {
          for (const remoteUser of existingUsers) {
            setPeers((prev) => ({
              ...prev,
              [remoteUser.socketId]: { ...remoteUser, stream: null },
            }));
            const pc = createPeerConnection(remoteUser.socketId, remoteUser);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.emit('webrtc-offer', {
              targetSocketId: remoteUser.socketId,
              offer,
            });
          }
        });

        socket.on('user-joined', (remoteUser) => {
          setPeers((prev) => ({
            ...prev,
            [remoteUser.socketId]: { ...remoteUser, stream: null },
          }));
        });

        socket.on('webrtc-offer', async ({ senderSocketId, senderUser, offer }) => {
          const pc =
            peerConnectionsRef.current[senderSocketId] ||
            createPeerConnection(senderSocketId, {
              username: senderUser?.username || 'Participant',
              avatar_url: senderUser?.avatar_url,
            });

          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('webrtc-answer', {
            targetSocketId: senderSocketId,
            answer,
          });
        });

        socket.on('webrtc-answer', async ({ senderSocketId, answer }) => {
          const pc = peerConnectionsRef.current[senderSocketId];
          if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          }
        });

        socket.on('webrtc-ice-candidate', async ({ senderSocketId, candidate }) => {
          const pc = peerConnectionsRef.current[senderSocketId];
          if (pc && candidate) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              console.error('ICE candidate error', e);
            }
          }
        });

        socket.on('participants-updated', (list) => {
          setParticipants(list);
          setPeers((prev) => {
            const updated = { ...prev };
            list.forEach((item) => {
              if (updated[item.socketId]) {
                updated[item.socketId] = { ...updated[item.socketId], ...item };
              }
            });
            return updated;
          });
        });

        socket.on('user-left', ({ socketId }) => {
          if (peerConnectionsRef.current[socketId]) {
            peerConnectionsRef.current[socketId].close();
            delete peerConnectionsRef.current[socketId];
          }
          setPeers((prev) => {
            const copy = { ...prev };
            delete copy[socketId];
            return copy;
          });
        });

        socket.on('meeting-ended', () => {
          alert('The host has ended this meeting.');
          cleanupAndExit();
        });
      } catch (err) {
        alert(err.response?.data?.message || 'Unable to access meeting room');
        navigate('/dashboard');
      }
    };

    initRoom();

    return () => {
      isMounted = false;
      cleanupMediaAndSockets();
    };
  }, [roomCode]);

  const cleanupMediaAndSockets = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    Object.values(peerConnectionsRef.current).forEach((pc) => pc.close());
    peerConnectionsRef.current = {};
    if (socketRef.current) {
      socketRef.current.emit('leave-room');
      socketRef.current.disconnect();
    }
  };

  const cleanupAndExit = () => {
    cleanupMediaAndSockets();
    navigate('/dashboard');
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const next = !micOn;
    localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicOn(next);
    socketRef.current?.emit('media-state-change', { roomCode, micOn: next });
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    const next = !camOn;
    localStreamRef.current.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamOn(next);
    socketRef.current?.emit('media-state-change', { roomCode, camOn: next });
  };

  const replaceVideoTrackForPeers = (newTrack) => {
    Object.values(peerConnectionsRef.current).forEach((pc) => {
      const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
      if (sender && newTrack) {
        sender.replaceTrack(newTrack);
      }
    });
  };

  const toggleScreenShare = async () => {
    if (!screenSharing) {
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = displayStream.getVideoTracks()[0];
        screenStreamRef.current = displayStream;

        replaceVideoTrackForPeers(screenTrack);
        setLocalStream(displayStream);
        setScreenSharing(true);
        socketRef.current?.emit('media-state-change', { roomCode, screenSharing: true });

        screenTrack.onended = () => {
          stopScreenShare();
        };
      } catch (err) {
        console.error('Screen share cancelled or failed:', err);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    const camTrack = localStreamRef.current?.getVideoTracks()[0];
    if (camTrack) {
      replaceVideoTrackForPeers(camTrack);
    }
    setLocalStream(localStreamRef.current);
    setScreenSharing(false);
    socketRef.current?.emit('media-state-change', { roomCode, screenSharing: false });
  };

  const handleEndForAll = async () => {
    if (!window.confirm('End this meeting for all participants?')) return;
    try {
      await api.post(`/meetings/${roomCode}/end`);
      socketRef.current?.emit('end-meeting-broadcast', { roomCode });
      cleanupAndExit();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to end meeting');
    }
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Meeting invite link copied to clipboard!');
  };

  const togglePanel = (panelName) => {
    setActivePanel((prev) => (prev === panelName ? null : panelName));
  };

  return (
    <div className="meeting-shell">
      <header className="meeting-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="badge badge-active">LIVE</span>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{meeting?.title || roomCode}</h3>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>({roomCode})</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={copyInvite} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
            <Copy size={14} /> Copy Invite
          </button>
          {meeting?.host_id === user?.id && (
            <button onClick={handleEndForAll} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
              <ShieldAlert size={14} /> End Meeting
            </button>
          )}
        </div>
      </header>

      {mediaError && (
        <div style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', padding: '8px 20px', fontSize: '0.84rem', textAlign: 'center' }}>
          {mediaError}
        </div>
      )}

      <div className="meeting-body">
        <div className="video-grid">
          <VideoTile
            stream={localStream}
            username={user?.username}
            avatarUrl={user?.avatar_url}
            micOn={micOn}
            camOn={camOn}
            isLocal={true}
            screenSharing={screenSharing}
          />

          {Object.entries(peers).map(([socketId, peer]) => (
            <VideoTile
              key={socketId}
              stream={peer.stream}
              username={peer.username}
              avatarUrl={peer.avatar_url}
              micOn={peer.micOn}
              camOn={peer.camOn}
              screenSharing={peer.screenSharing}
            />
          ))}
        </div>

        {activePanel && (
          <aside className="side-drawer">
            {activePanel === 'chat' && (
              <ChatPanel roomCode={roomCode} socket={socketRef.current} currentUser={user} />
            )}
            {activePanel === 'participants' && <ParticipantsPanel participants={participants} />}
            {activePanel === 'whiteboard' && (
              <WhiteboardPanel roomCode={roomCode} socket={socketRef.current} />
            )}
            {activePanel === 'files' && <FilePanel roomCode={roomCode} socket={socketRef.current} />}
          </aside>
        )}
      </div>

      <footer className="meeting-controls">
        <button onClick={toggleMic} className={`ctrl-btn ${!micOn ? 'off' : ''}`} title="Toggle Microphone">
          {micOn ? <Mic size={20} /> : <MicOff size={20} />}
        </button>
        <button onClick={toggleCam} className={`ctrl-btn ${!camOn ? 'off' : ''}`} title="Toggle Camera">
          {camOn ? <Video size={20} /> : <VideoOff size={20} />}
        </button>
        <button
          onClick={toggleScreenShare}
          className={`ctrl-btn ${screenSharing ? 'active' : ''}`}
          title="Share Screen"
        >
          <MonitorUp size={20} />
        </button>

        <div style={{ width: 1, height: 28, background: 'var(--border-glass)', margin: '0 6px' }} />

        <button
          onClick={() => togglePanel('chat')}
          className={`ctrl-btn ${activePanel === 'chat' ? 'active' : ''}`}
          title="Chat"
        >
          <MessageSquare size={20} />
        </button>
        <button
          onClick={() => togglePanel('participants')}
          className={`ctrl-btn ${activePanel === 'participants' ? 'active' : ''}`}
          title="Participants"
        >
          <Users size={20} />
        </button>
        <button
          onClick={() => togglePanel('whiteboard')}
          className={`ctrl-btn ${activePanel === 'whiteboard' ? 'active' : ''}`}
          title="Whiteboard"
        >
          <PenTool size={20} />
        </button>
        <button
          onClick={() => togglePanel('files')}
          className={`ctrl-btn ${activePanel === 'files' ? 'active' : ''}`}
          title="Shared Files"
        >
          <Paperclip size={20} />
        </button>

        <div style={{ width: 1, height: 28, background: 'var(--border-glass)', margin: '0 6px' }} />

        <button
          onClick={cleanupAndExit}
          className="btn btn-danger"
          style={{ borderRadius: 999, padding: '12px 22px' }}
        >
          <PhoneOff size={18} /> Leave
        </button>
      </footer>
    </div>
  );
}
