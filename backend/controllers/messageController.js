const db = require('../config/db');

exports.getMessages = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const { rows } = await db.query(
      `SELECT msg.id, msg.content, msg.message_type, msg.created_at,
              u.id AS sender_id, u.username AS sender_name, u.avatar_url AS sender_avatar
       FROM messages msg
       JOIN users u ON msg.sender_id = u.id
       WHERE msg.meeting_id = $1
       ORDER BY msg.created_at ASC`,
      [meetingRes.rows[0].id]
    );

    res.json({ messages: rows });
  } catch (err) {
    next(err);
  }
};

exports.postMessage = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const { rows } = await db.query(
      `INSERT INTO messages (meeting_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, content, message_type, created_at`,
      [meetingRes.rows[0].id, req.user.id, content.trim()]
    );

    const message = {
      ...rows[0],
      sender_id: req.user.id,
      sender_name: req.user.username,
      sender_avatar: req.user.avatar_url,
    };

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
};
