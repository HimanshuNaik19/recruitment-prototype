import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import { getPool } from '../config/db.js';
import { signToken } from '../utils/jwt.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new HttpError(400, 'VALIDATION_ERROR', errors.array()[0].msg));
    }

    const { email, password, first_name, last_name } = req.body;

    const pool = await getPool();

    // Check if email exists
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (rows.length > 0) {
      return next(new HttpError(409, 'EMAIL_EXISTS', 'Email is already registered'));
    }

    const password_hash = await bcrypt.hash(password, 10);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.query(
        'INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)',
        [email.toLowerCase(), password_hash, first_name || null, last_name || null]
      );
      const userId = result.insertId;

      await conn.query(
        'INSERT INTO profiles (user_id, headline, bio, location) VALUES (?, ?, ?, ?)',
        [userId, null, null, null]
      );

      await conn.commit();

      const token = signToken({ sub: userId, email: email.toLowerCase() });
      return res.status(201).json({
        token,
        user: { id: userId, email: email.toLowerCase(), first_name, last_name },
      });
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new HttpError(400, 'VALIDATION_ERROR', errors.array()[0].msg));
    }

    const { email, password } = req.body;
    const pool = await getPool();

    const [rows] = await pool.query('SELECT id, email, password_hash, first_name, last_name FROM users WHERE email = ?', [email.toLowerCase()]);
    if (rows.length === 0) {
      return next(new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return next(new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const token = signToken({ sub: user.id, email: user.email });
    return res.json({
      token,
      user: { id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name },
    });
  } catch (err) {
    return next(err);
  }
}
