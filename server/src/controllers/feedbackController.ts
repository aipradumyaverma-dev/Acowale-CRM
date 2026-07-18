import { Request, Response, NextFunction } from 'express';
import { Feedback } from '../models/Feedback';
import { AppError } from '../utils/appError';

export const submitFeedback = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { name, email, category, rating, comment } = req.body;

        const feedback = await Feedback.create({
            name,
            email,
            category,
            rating,
            comment,
        });

        res.status(201).json({
            status: 'success',
            message: 'Feedback submitted successfully',
            data: feedback,
        });
    } catch (error) {
        next(error);
    }
};

export const getFeedbacks = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            search,
            category,
            rating,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            page = '1',
            limit = '10',
        } = req.query;

        const query: any = {};

        // Filter by category
        if (category && category !== 'all') {
            query.category = category;
        }

        // Filter by rating
        if (rating && rating !== 'all') {
            const r = parseInt(rating as string, 10);
            if (!isNaN(r)) {
                query.rating = r;
            }
        }

        // Search query in name, email, comment
        if (search) {
            const searchRegex = new RegExp(search as string, 'i');
            query.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { comment: searchRegex },
            ];
        }

        // Pagination
        const pageNum = parseInt(page as string, 10) || 1;
        const limitNum = parseInt(limit as string, 10) || 10;
        const skipNum = (pageNum - 1) * limitNum;

        // Sorting
        const sort: any = {};
        const sortField = sortBy as string;
        const order = sortOrder === 'asc' ? 1 : -1;
        sort[sortField] = order;

        const feedbacks = await Feedback.find(query)
            .sort(sort)
            .skip(skipNum)
            .limit(limitNum);

        const totalFeedbacks = await Feedback.countDocuments(query);
        const totalPages = Math.ceil(totalFeedbacks / limitNum);

        res.status(200).json({
            status: 'success',
            pagination: {
                totalFeedback: totalFeedbacks,
                totalPages,
                currentPage: pageNum,
                limit: limitNum,
            },
            data: feedbacks,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteFeedback = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;

        const feedback = await Feedback.findByIdAndDelete(id);

        if (!feedback) {
            return next(new AppError('No feedback found with that ID', 404));
        }

        res.status(200).json({
            status: 'success',
            message: 'Feedback deleted successfully',
            data: null,
        });
    } catch (error) {
        next(error);
    }
};
