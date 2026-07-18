import { Request, Response, NextFunction } from 'express';
import { Feedback } from '../models/Feedback';

export const getAnalytics = async (
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const overallStats = await Feedback.aggregate([
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: '$rating' },
                    totalFeedbacks: { $sum: 1 },
                },
            },
        ]);

        const categoryGroup = await Feedback.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                },
            },
        ]);

        const ratingGroup = await Feedback.aggregate([
            {
                $group: {
                    _id: '$rating',
                    count: { $sum: 1 },
                },
            },
        ]);

        const totalFeedbacks = overallStats[0]?.totalFeedbacks || 0;
        const averageRating = parseFloat(
            (overallStats[0]?.averageRating || 0).toFixed(1)
        );

        const categoryDistribution = {
            bug: 0,
            feature_request: 0,
            billing: 0,
            other: 0,
        };

        categoryGroup.forEach((item) => {
            const cat = item._id as keyof typeof categoryDistribution;
            if (cat in categoryDistribution) {
                categoryDistribution[cat] = item.count;
            }
        });

        const ratingDistribution = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
        };

        ratingGroup.forEach((item) => {
            const rat = item._id as keyof typeof ratingDistribution;
            if (rat in ratingDistribution) {
                ratingDistribution[rat] = item.count;
            }
        });

        // Recent feedback trend (grouped by last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const dailyTrendGroup = await Feedback.aggregate([
            {
                $match: {
                    createdAt: { $gte: sevenDaysAgo },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                    },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { _id: 1 },
            },
        ]);

        const dailyTrend = dailyTrendGroup.map((item) => ({
            date: item._id,
            count: item.count,
        }));

        res.status(200).json({
            status: 'success',
            data: {
                totalFeedback: totalFeedbacks,
                averageRating,
                categoryDistribution,
                ratingDistribution,
                dailyTrend,
            },
        });
    } catch (error) {
        next(error);
    }
};
