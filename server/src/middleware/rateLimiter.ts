import rateLimit from 'express-rate-limit';

export const feedbackRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // Limit each IP to 30 feedback submissions per windowMs
    message: {
        status: 'fail',
        message: 'Too many feedback submissions from this IP, please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 15, // Limit each IP to 15 authentication attempts per windowMs
    message: {
        status: 'fail',
        message: 'Too many auth attempts from this IP, please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
