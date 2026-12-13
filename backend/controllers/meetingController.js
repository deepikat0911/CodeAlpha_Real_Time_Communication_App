const crypto = require('crypto');
const db = require('../config/db');

const generateMeetingCode = () => {
  const digits = crypto.randomInt(1000, 9999);
  const alpha = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SYNC-${digits}${alpha.slice(0, 2)}`;
};

exports.createMeeting = async (req, res, next) => {
  try {
    const { title, description, scheduled_at, instant } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Meeting title is required' });
    }

    const meetingCode = generateMeetingCode();
    const status = instant ? 'active' : 'scheduled';
    const startedAt = instant ? new Date() : null;

    const { rows } = await db.query(
      `INSERT INTO meetings (meeting_code, title, description, host_id, status, scheduled_at, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        meetingCode,
        title.trim(),
        description || '',
        req.user.id,
        status,
        scheduled_at || new Date(),
        startedAt,
      ]
    );

    const meeting = rows[0];

    await db.query(
      `INSERT INTO meeting_participants (meeting_id, user_id, role, is_active)
       VALUES ($1, $2, 'host', $3)`,
      [meeting.id, req.user.id, Boolean(instant)]
    );

    await db.query(
      `INSERT INTO whiteboard_sessions (meeting_id, strokes_json) VALUES ($1, '[]'::jsonb)`,
      [meeting.id]
    );

    res.status(201).json({ meeting });
  } catch (err) {
    next(err);
  }
};

exports.joinMeeting = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { rows } = await db.query(
      `SELECT m.*, u.username AS host_name
       FROM meetings m
       JOIN users u ON m.host_id = u.id
       WHERE m.meeting_code = $1`,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Meeting room not found. Check the code and try again.' });
    }

    const meeting = rows[0];
    if (meeting.status === 'ended') {
      return res.status(400).json({ message: 'This meeting has already ended.' });
    }

    if (meeting.status === 'scheduled') {
      await db.query(
        `UPDATE meetings SET status = 'active', started_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [meeting.id]
      );
      meeting.status = 'active';
    }

    const role = meeting.host_id === req.user.id ? 'host' : 'participant';

    await db.query(
      `INSERT INTO meeting_participants (meeting_id, user_id, role, is_active, joined_at, left_at)
       VALUES ($1, $2, $3, TRUE, CURRENT_TIMESTAMP, NULL)
       ON CONFLICT (meeting_id, user_id)
       DO UPDATE SET is_active = TRUE, joined_at = CURRENT_TIMESTAMP, left_at = NULL`,
      [meeting.id, req.user.id, role]
    );

    await db.query(
      `INSERT INTO meeting_history (meeting_id, user_id, attended_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)`,
      [meeting.id, req.user.id]
    );

    res.json({ meeting });
  } catch (err) {
    next(err);
  }
};

exports.getMeetingDetails = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { rows } = await db.query(
      `SELECT m.*, u.username AS host_name, u.avatar_url AS host_avatar
       FROM meetings m
       JOIN users u ON m.host_id = u.id
       WHERE m.meeting_code = $1`,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const meeting = rows[0];
    const participantsRes = await db.query(
      `SELECT mp.id, mp.role, mp.is_active, mp.joined_at, u.id AS user_id, u.username, u.avatar_url
       FROM meeting_participants mp
       JOIN users u ON mp.user_id = u.id
       WHERE mp.meeting_id = $1`,
      [meeting.id]
    );

    res.json({ meeting, participants: participantsRes.rows });
  } catch (err) {
    next(err);
  }
};

exports.endMeeting = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { rows } = await db.query('SELECT * FROM meetings WHERE meeting_code = $1', [code]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const meeting = rows[0];
    if (meeting.host_id !== req.user.id) {
      return res.status(403).json({ message: 'Only the meeting host can end the meeting for everyone' });
    }

    await db.query(
      `UPDATE meetings SET status = 'ended', ended_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [meeting.id]
    );

    await db.query(
      `UPDATE meeting_participants SET is_active = FALSE, left_at = CURRENT_TIMESTAMP WHERE meeting_id = $1`,
      [meeting.id]
    );

    res.json({ message: 'Meeting ended successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const totalRes = await db.query(
      `SELECT COUNT(DISTINCT meeting_id)::int AS count FROM meeting_participants WHERE user_id = $1`,
      [userId]
    );

    const recentRes = await db.query(
      `SELECT DISTINCT m.*, u.username AS host_name
       FROM meetings m
       JOIN users u ON m.host_id = u.id
       JOIN meeting_participants mp ON m.id = mp.meeting_id
       WHERE mp.user_id = $1
       ORDER BY m.created_at DESC
       LIMIT 6`,
      [userId]
    );

    const upcomingRes = await db.query(
      `SELECT m.*, u.username AS host_name
       FROM meetings m
       JOIN users u ON m.host_id = u.id
       WHERE m.status IN ('scheduled', 'active')
         AND (m.host_id = $1 OR m.id IN (SELECT meeting_id FROM meeting_participants WHERE user_id = $1))
       ORDER BY m.scheduled_at ASC
       LIMIT 5`,
      [userId]
    );

    const activityRes = await db.query(
      `SELECT mh.id, mh.attended_at, mh.duration_seconds, m.title, m.meeting_code, m.status
       FROM meeting_history mh
       JOIN meetings m ON mh.meeting_id = m.id
       WHERE mh.user_id = $1
       ORDER BY mh.attended_at DESC
       LIMIT 8`,
      [userId]
    );

    res.json({
      totalMeetings: totalRes.rows[0].count,
      recentMeetings: recentRes.rows,
      upcomingMeetings: upcomingRes.rows,
      recentActivity: activityRes.rows,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMeetingHistory = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT m.*, u.username AS host_name,
              (SELECT COUNT(*)::int FROM meeting_participants WHERE meeting_id = m.id) AS participant_count,
              (SELECT COUNT(*)::int FROM messages WHERE meeting_id = m.id) AS message_count,
              (SELECT COUNT(*)::int FROM shared_files WHERE meeting_id = m.id) AS file_count
       FROM meetings m
       JOIN users u ON m.host_id = u.id
       JOIN meeting_participants mp ON m.id = mp.meeting_id
       WHERE mp.user_id = $1
       ORDER BY m.created_at DESC`,
      [req.user.id]
    );

    res.json({ history: rows });
  } catch (err) {
    next(err);
  }
};
