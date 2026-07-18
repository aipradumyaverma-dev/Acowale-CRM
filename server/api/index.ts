import app from '../src/app';
import { connectDB } from '../src/config/db';

let isConnected = false;

// Request handler for Vercel Serverless Function
export default async function handler(req: any, res: any) {
    if (!isConnected) {
        try {
            await connectDB();
            isConnected = true;
        } catch (err: any) {
            console.error('Failed to establish database connection in serverless function:', err);
            return res.status(500).json({
                status: 'error',
                message: 'Failed to connect to database',
                error: err.message
            });
        }
    }
    return app(req, res);
}
