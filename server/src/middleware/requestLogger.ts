import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const start = Date.now();
    res.on('finish', () => {
        const elapsed = Date.now() - start;
        logger.info(
            `${req.method} ${req.originalUrl} Status: ${res.statusCode} - Time: ${elapsed}ms`
        );
    });
    next();
};
