const db = require('../config/db');

exports.getWhiteboard = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const { rows } = await db.query(
      'SELECT strokes_json, updated_at FROM whiteboard_sessions WHERE meeting_id = $1',
      [meetingRes.rows[0].id]
    );

    res.json({ strokes: rows.length > 0 ? rows[0].strokes_json : [] });
  } catch (err) {
    next(err);
  }
};

exports.saveWhiteboard = async (req, res, next) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { strokes } = req.body;

    const meetingRes = await db.query('SELECT id FROM meetings WHERE meeting_code = $1', [code]);
    if (meetingRes.rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    await db.query(
      `INSERT INTO whiteboard_sessions (meeting_id, strokes_json, updated_at)
       VALUES ($1, $2::jsonb, CURRENT_TIMESTAMP)
       ON CONFLICT (meeting_id)
       DO UPDATE SET strokes_json = $2::jsonb, updated_at = CURRENT_TIMESTAMP`,
      [meetingRes.rows[0].id, JSON.stringify(strokes || [])]
    );

    res.json({ message: 'Whiteboard saved' });
  } catch (err) {
    next(err);
  }
};
