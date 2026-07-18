import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { AppError } from '../utils/appError';

export const errorHandler = (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    let error = { ...err };
    error.message = err.message;

    // Log database and operational errors
    logger.error(`${err.name || 'Error'}: ${err.message}`, err.stack);

    // Mongoose bad ObjectId CastError
    if (err.name === 'CastError') {
        const message = `Resource not found with key: ${err.path}`;
        error = new AppError(message, 404);
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Account or feedback already exists with these unique details';
        error = new AppError(message, 400);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors)
            .map((val: any) => val.message)
            .join(', ');
        error = new AppError(message, 400);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        const message = 'Invalid authorization token. Please login again.';
        error = new AppError(message, 401);
    }

    if (err.name === 'TokenExpiredError') {
        const message = 'Session expired. Please log in again.';
        error = new AppError(message, 401);
    }

    const statusCode = error.statusCode || 500;
    const status = error.status || 'error';

    res.status(statusCode).json({
        status,
        message: error.message || 'An unexpected error occurred on the server',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};
