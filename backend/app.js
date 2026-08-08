import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import vocabularyRoutes from './routes/vocabularyRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

// The Express app is built here and exported on its own (no app.listen,
// no DB connection side effects) so it can be imported directly by tests
// with supertest, without having to spin up a real server or database.
export function createApp() {
  const app = express();

  app.use(helmet());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again later.' },
  });
  app.use('/api', apiLimiter);

  app.use(cors());
  app.use(express.json());
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/api/health', (req, res) => {
    const dbState =
      ['disconnected', 'connected', 'connecting', 'disconnecting'][
        mongoose.connection.readyState
      ] || 'unknown';
    res.json({ status: 'ok', database: dbState, timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/vocabulary', vocabularyRoutes);
  app.use(errorHandler);

  return app;
}
