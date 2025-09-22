import { getPool } from '../config/db.js';

export async function getMe(req, res, next) {
  try {
    const pool = await getPool();
    const userId = req.user.id;

    const [[user]] = await pool.query(
      'SELECT id, email, first_name, last_name, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (!user) return res.status(404).json({ error: 'NOT_FOUND', message: 'User not found' });

    const [[profile]] = await pool.query(
      'SELECT headline, bio, location, created_at, updated_at FROM profiles WHERE user_id = ? LIMIT 1',
      [userId]
    );

    return res.json({ user, profile });
  } catch (err) {
    return next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const pool = await getPool();
    const userId = req.user.id;
    const { first_name, last_name, headline, bio, location } = req.body;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        'UPDATE users SET first_name = ?, last_name = ? WHERE id = ?',
        [first_name || null, last_name || null, userId]
      );
      await conn.query(
        'UPDATE profiles SET headline = ?, bio = ?, location = ? WHERE user_id = ?',
        [headline || null, bio || null, location || null, userId]
      );
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }

    return res.json({ message: 'Profile updated' });
  } catch (err) {
    return next(err);
  }
}
