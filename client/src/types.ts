export interface Feedback {
    _id: string;
    name: string;
    email: string;
    category: 'bug' | 'feature_request' | 'billing' | 'other';
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
}

export interface AnalyticsData {
    totalFeedback: number;
    averageRating: number;
    categoryDistribution: {
        bug: number;
        feature_request: number;
        billing: number;
        other: number;
    };
    ratingDistribution: {
        1: number;
        2: number;
        3: number;
        4: number;
        5: number;
    };
    dailyTrend: Array<{
        date: string;
        count: number;
    }>;
}
