import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { securityHeaders, apiLimiter, errorHandler } from './middleware/securityMiddleware.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import lovRoutes from './routes/lov.routes.js';

dotenv.config({ path: '../.env' });

const app = express();

const corsOptions = {
  origin: (origin, callback) => {
    const allowlist = (process.env.CORS_ALLOWLIST || 'http://localhost:5173').split(',');
    
    if (!origin || allowlist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS_ORIGIN_NOT_ALLOWED'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(apiLimiter);

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lov', lovRoutes);

app.use(errorHandler);

export { app };
