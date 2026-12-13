const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const db = require('../config/db');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { username, email, password } = req.body;

    const existing = await db.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email.toLowerCase(), username.trim()]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Username or email is already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username.trim())}`;

    const { rows } = await db.query(
      `INSERT INTO users (username, email, password_hash, avatar_url)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, avatar_url, bio, default_mic_muted, default_cam_off, created_at`,
      [username.trim(), email.toLowerCase(), passwordHash, avatarUrl]
    );

    const user = rows[0];
    res.status(201).json({
      user,
      token: generateToken(user.id),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, password } = req.body;
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    delete user.password_hash;
    res.json({
      user,
      token: generateToken(user.id),
    });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { username, avatar_url, bio, default_mic_muted, default_cam_off } = req.body;

    if (username && username.trim() !== req.user.username) {
      const taken = await db.query('SELECT id FROM users WHERE username = $1 AND id != $2', [
        username.trim(),
        req.user.id,
      ]);
      if (taken.rows.length > 0) {
        return res.status(409).json({ message: 'Username already taken' });
      }
    }

    const { rows } = await db.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           avatar_url = COALESCE($2, avatar_url),
           bio = COALESCE($3, bio),
           default_mic_muted = COALESCE($4, default_mic_muted),
           default_cam_off = COALESCE($5, default_cam_off),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, username, email, avatar_url, bio, default_mic_muted, default_cam_off, created_at`,
      [
        username ? username.trim() : null,
        avatar_url || null,
        bio !== undefined ? bio : null,
        typeof default_mic_muted === 'boolean' ? default_mic_muted : null,
        typeof default_cam_off === 'boolean' ? default_cam_off : null,
        req.user.id,
      ]
    );

    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
};
