import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

export const validateFeedback = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const { name, email, category, rating, comment } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return next(new AppError('Name must be at least 2 characters long', 400));
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!email || !emailRegex.test(email)) {
        return next(new AppError('Please provide a valid email address', 400));
    }

    const validCategories = ['bug', 'feature_request', 'billing', 'other'];
    if (!category || !validCategories.includes(category)) {
        return next(
            new AppError(
                `Category must be one of: ${validCategories.join(', ')}`,
                400
            )
        );
    }

    const ratingNum = Number(rating);
    if (
        isNaN(ratingNum) ||
        ratingNum < 1 ||
        ratingNum > 5 ||
        !Number.isInteger(ratingNum)
    ) {
        return next(new AppError('Rating must be an integer between 1 and 5', 400));
    }

    if (!comment || typeof comment !== 'string' || comment.trim().length < 5) {
        return next(new AppError('Comment must be at least 5 characters long', 400));
    }

    next();
};

export const validateRegister = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const { name, email, password } = req.body;
    if (!name || name.trim().length === 0) {
        return next(new AppError('Name is required', 400));
    }
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!email || !emailRegex.test(email)) {
        return next(new AppError('Please provide a valid email address', 400));
    }
    if (!password || password.length < 6) {
        return next(new AppError('Password must be at least 6 characters long', 400));
    }
    next();
};

export const validateLogin = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next(new AppError('Please provide email and password', 400));
    }
    next();
};
