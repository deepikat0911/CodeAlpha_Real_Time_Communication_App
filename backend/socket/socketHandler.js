const db = require('../config/db');

const rooms = new Map();

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join-room', async ({ roomCode, user }) => {
      const code = roomCode.trim().toUpperCase();
      socket.join(code);
      socket.roomCode = code;
      socket.user = user;

      if (!rooms.has(code)) {
        rooms.set(code, new Map());
      }
      const roomUsers = rooms.get(code);

      const existingUsers = Array.from(roomUsers.entries()).map(([sid, u]) => ({
        socketId: sid,
        ...u,
      }));
      socket.emit('existing-participants', existingUsers);

      roomUsers.set(socket.id, {
        userId: user.id,
        username: user.username,
        avatar_url: user.avatar_url,
        micOn: !user.default_mic_muted,
        camOn: !user.default_cam_off,
        screenSharing: false,
      });

      socket.to(code).emit('user-joined', {
        socketId: socket.id,
        ...roomUsers.get(socket.id),
      });

      io.to(code).emit('participants-updated', Array.from(roomUsers.entries()).map(([sid, u]) => ({
        socketId: sid,
        ...u,
      })));
    });

    socket.on('webrtc-offer', ({ targetSocketId, offer }) => {
      io.to(targetSocketId).emit('webrtc-offer', {
        senderSocketId: socket.id,
        senderUser: socket.user,
        offer,
      });
    });

    socket.on('webrtc-answer', ({ targetSocketId, answer }) => {
      io.to(targetSocketId).emit('webrtc-answer', {
        senderSocketId: socket.id,
        answer,
      });
    });

    socket.on('webrtc-ice-candidate', ({ targetSocketId, candidate }) => {
      io.to(targetSocketId).emit('webrtc-ice-candidate', {
        senderSocketId: socket.id,
        candidate,
      });
    });

    socket.on('media-state-change', ({ roomCode, micOn, camOn, screenSharing }) => {
      const code = roomCode.trim().toUpperCase();
      const roomUsers = rooms.get(code);
      if (roomUsers && roomUsers.has(socket.id)) {
        const current = roomUsers.get(socket.id);
        roomUsers.set(socket.id, {
          ...current,
          micOn: micOn !== undefined ? micOn : current.micOn,
          camOn: camOn !== undefined ? camOn : current.camOn,
          screenSharing: screenSharing !== undefined ? screenSharing : current.screenSharing,
        });

        io.to(code).emit('participants-updated', Array.from(roomUsers.entries()).map(([sid, u]) => ({
          socketId: sid,
          ...u,
        })));
      }
    });

    socket.on('send-message', async ({ roomCode, content }) => {
      try {
        const code = roomCode.trim().toUpperCase();
        if (!content || !content.trim() || !socket.user) return;

        const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
        if (meetingRes.rows.length === 0) return;

        const { rows } = await db.query(
          `INSERT INTO messages (meeting_id, sender_id, content)
           VALUES ($1, $2, $3)
           RETURNING id, content, message_type, created_at`,
          [meetingRes.rows[0].id, socket.user.id, content.trim()]
        );

        const messagePayload = {
          ...rows[0],
          sender_id: socket.user.id,
          sender_name: socket.user.username,
          sender_avatar: socket.user.avatar_url,
        };

        io.to(code).emit('receive-message', messagePayload);
      } catch (err) {
        console.error('Socket message error:', err);
      }
    });

    socket.on('file-shared', ({ roomCode, file }) => {
      const code = roomCode.trim().toUpperCase();
      socket.to(code).emit('new-file-shared', file);
    });

    socket.on('whiteboard-draw', ({ roomCode, stroke }) => {
      const code = roomCode.trim().toUpperCase();
      socket.to(code).emit('whiteboard-draw', stroke);
    });

    socket.on('whiteboard-clear', async ({ roomCode }) => {
      const code = roomCode.trim().toUpperCase();
      socket.to(code).emit('whiteboard-clear');
      try {
        const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
        if (meetingRes.rows.length > 0) {
          await db.query(
            `UPDATE whiteboard_sessions SET strokes_json = '[]'::jsonb, updated_at = CURRENT_TIMESTAMP WHERE meeting_id = $1`,
            [meetingRes.rows[0].id]
          );
        }
      } catch (err) {
        console.error('Whiteboard clear DB error:', err);
      }
    });

    socket.on('end-meeting-broadcast', ({ roomCode }) => {
      const code = roomCode.trim().toUpperCase();
      io.to(code).emit('meeting-ended');
    });

    const handleLeave = async () => {
      const code = socket.roomCode;
      if (!code || !rooms.has(code)) return;

      const roomUsers = rooms.get(code);
      roomUsers.delete(socket.id);

      socket.to(code).emit('user-left', { socketId: socket.id });
      io.to(code).emit('participants-updated', Array.from(roomUsers.entries()).map(([sid, u]) => ({
        socketId: sid,
        ...u,
      })));

      if (roomUsers.size === 0) {
        rooms.delete(code);
      }

      if (socket.user) {
        try {
          await db.query(
            `UPDATE meeting_participants
             SET is_active = FALSE, left_at = CURRENT_TIMESTAMP
             WHERE user_id = $1 AND meeting_id = (SELECT id FROM meetings WHERE meeting_code = $2)`,
            [socket.user.id, code]
          );
        } catch (err) {
          console.error('Participant leave DB update error:', err);
        }
      }
    };

    socket.on('leave-room', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};
