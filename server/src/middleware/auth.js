import { verifyToken } from '../utils/jwt.js';
import { HttpError } from './errorHandler.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return next(new HttpError(401, 'UNAUTHORIZED', 'Missing or invalid Authorization header'));
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch (err) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
  }
}
