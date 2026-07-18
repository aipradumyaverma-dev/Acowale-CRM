import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AppError } from '../utils/appError';
import jwt from 'jsonwebtoken';

const generateToken = (id: string): string => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET || 'acowale_super_secret_jwt_key_change_me_in_prod',
        {
            expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any,
        }
    );
};

export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return next(new AppError('User already registered with this email', 400));
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        const token = generateToken(user._id.toString());

        res.status(201).json({
            status: 'success',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.matchPassword(password))) {
            return next(new AppError('Invalid email or password', 401));
        }

        const token = generateToken(user._id.toString());

        res.status(200).json({
            status: 'success',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token,
            },
        });
    } catch (error) {
        next(error);
    }
};
