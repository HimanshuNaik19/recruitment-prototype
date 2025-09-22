import pino from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

export function notFoundHandler(req, res, next) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'An unexpected error occurred';

  if (status >= 500) {
    logger.error({ err }, 'Server error');
  } else {
    logger.warn({ err }, 'Client error');
  }

  res.status(status).json({ error: code, message });
}

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
