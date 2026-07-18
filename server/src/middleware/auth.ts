import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { AppError } from '../utils/appError';

export interface AuthRequest extends Request {
    user?: IUser;
}

export const protect = async (
    req: AuthRequest,
    _res: Response,
    next: NextFunction
): Promise<void> => {
    let token: string | undefined;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new AuthError('Not authorized to access this resource', 401));
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'acowale_super_secret_jwt_key_change_me_in_prod'
        ) as { id: string };

        const user = await User.findById(decoded.id);
        if (!user) {
            return next(new AppError('User session not found in system', 401));
        }

        req.user = user;
        next();
    } catch (error) {
        return next(new AppError('Not authorized, token validation failed', 401));
    }
};

class AuthError extends AppError {
    constructor(message: string, statusCode: number) {
        super(message, statusCode);
    }
}
