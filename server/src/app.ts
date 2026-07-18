import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import feedbackRoutes from './routes/feedbackRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { AppError } from './utils/appError';
import mongoose from 'mongoose';

// Load environmental variables
dotenv.config();

const app = express();

// Request CORS handling
const corsOptions = {
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        '*', // fallback
    ],
    credentials: true,
    optionsSuccessStatus: 200,
};

// Apply middlewares
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Health Endpoint
app.get('/health', (_req, res) => {
    const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

    res.status(200).json({
        status: 'success',
        timestamp: new Date().toISOString(),
        env: process.env.NODE_ENV || 'development',
        uptime: `${Math.floor(process.uptime())}s`,
        database: dbStatus,
        system: {
            memoryUsage: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(
                2
            )} MB`,
        },
    });
});

// Routes middleware declarations
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/analytics', analyticsRoutes);

// Unmatched fallback
app.use((req, _res, next) => {
    next(new AppError(`Can't find requested path: ${req.originalUrl}`, 404));
});

// Connect final global error handling middleware
app.use(errorHandler);

export default app;
