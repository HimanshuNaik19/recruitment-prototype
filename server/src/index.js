import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import pino from 'pino';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { getPool, initDb } from './config/db.js';

dotenv.config();

const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });


app.use(helmet());
// Configure CORS: if CLIENT_ORIGIN is not set, allow any origin without credentials.
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',')
  : true;
const useCredentials = Boolean(process.env.CLIENT_ORIGIN);
app.use(cors({
  origin: allowedOrigins,
  credentials: useCredentials,
  optionsSuccessStatus: 204,
}));
app.use(express.json());

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);

// 404 and Error
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await initDb();
    const pool = await getPool();
    await pool.query('SELECT 1');
    app.listen(PORT, () => logger.info(`Server listening on :${PORT}`));
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  }
}

start();
