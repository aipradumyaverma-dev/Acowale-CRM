import mongoose from 'mongoose';
import { logger } from '../utils/logger';

export const connectDB = async (): Promise<void> => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/acowale_crm';
        mongoose.set('strictQuery', true);
        const conn = await mongoose.connect(mongoURI);
        logger.info(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error: any) {
        logger.error(`Database connection error: ${error.message}`);
        if (process.env.VERCEL) {
            throw error;
        }
        process.exit(1);
    }
};
