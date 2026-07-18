import app from './app';
import { connectDB } from './config/db';
import { logger } from './utils/logger';

const PORT = process.env.PORT || 5000;

// Setup top-level error event listeners
process.on('uncaughtException', (err: Error) => {
    logger.error('CRITICAL UNCAUGHT EXCEPTION! Shutting down server...', err);
    process.exit(1);
});

// Connect database and run listener
connectDB().then(() => {
    const server = app.listen(PORT, () => {
        logger.info(
            `Acowale platform server is running in [${process.env.NODE_ENV || 'development'
            }] mode on port ${PORT}`
        );
    });

    process.on('unhandledRejection', (err: any) => {
        logger.error('UNHANDLED PROMISE REJECTION! Terminating connection...', err);
        server.close(() => {
            process.exit(1);
        });
    });
});
