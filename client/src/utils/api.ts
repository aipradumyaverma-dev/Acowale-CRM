import type { Feedback, AnalyticsData } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
let isSandboxMode = false;

// Seed initial mock feedbacks for Offline Sandbox Mode
const INITIAL_MOCK_FEEDBACKS: Feedback[] = [
    {
        _id: 'mock_1',
        name: 'Sarah Connor',
        email: 'sarah.c@cyberdyne.io',
        category: 'bug',
        rating: 2,
        comment: 'The dashboard crashes when filter options are selected in mobile view. Please investigate this as a priority.',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_2',
        name: 'John Miller',
        email: 'john.miller@techcorp.com',
        category: 'feature_request',
        rating: 5,
        comment: 'I would love to see an automated Slack integration so that we can receive immediate notifications when user feedback is recorded.',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_3',
        name: 'Elena Rostova',
        email: 'elena.rostova@designflow.co',
        category: 'billing',
        rating: 1,
        comment: 'My credit card was charged twice for the monthly subscription. I logged a support ticket but got no reply.',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_4',
        name: 'Robert Downey',
        email: 'robert@starkindustries.com',
        category: 'other',
        rating: 5,
        comment: 'The interface performance is incredibly snappy and smooth. Clean design choices and fast transitions!',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_5',
        name: 'David Lightman',
        email: 'david@wopr.mil',
        category: 'bug',
        rating: 3,
        comment: 'Session timeout error message does not show. The application screen just turns grey randomly.',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_6',
        name: 'Alice Springs',
        email: 'alice@adelaide.net.au',
        category: 'feature_request',
        rating: 4,
        comment: 'Adding a PDF export of analytics graphs would make sharing quarterly feedback reviews with managers highly efficient.',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_7',
        name: 'Marcus Aurelius',
        email: 'marcus@stoic.org',
        category: 'other',
        rating: 4,
        comment: 'A very tranquil and simple application user interface. Satisfies the mind and does exactly what it promises.',
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_8',
        name: 'Linus Torvalds',
        email: 'torvalds@kernel.org',
        category: 'bug',
        rating: 1,
        comment: 'Mongoose models use bad indexes, resulting in latency on table scans. Please write proper query tests first.',
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_9',
        name: 'Bruce Wayne',
        email: 'bruce@waynecorp.com',
        category: 'billing',
        rating: 4,
        comment: 'The invoices section doesn’t support wire transfers for corporate accounts. High billing limit accounts need manual check handling.',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        _id: 'mock_10',
        name: 'Ada Lovelace',
        email: 'ada@firstcoder.org',
        category: 'feature_request',
        rating: 5,
        comment: 'Can you introduce nested sorting for ratings combined with dates? It will help track historical bugs by severity.',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

// Helper functions for Sandbox LocalStorage
const getMockFeedbacks = (): Feedback[] => {
    const store = localStorage.getItem('acowale_feedbacks');
    if (!store) {
        localStorage.setItem('acowale_feedbacks', JSON.stringify(INITIAL_MOCK_FEEDBACKS));
        return INITIAL_MOCK_FEEDBACKS;
    }
    return JSON.parse(store);
};

const saveMockFeedbacks = (feedbacks: Feedback[]) => {
    localStorage.setItem('acowale_feedbacks', JSON.stringify(feedbacks));
};

export const checkSandboxMode = (): boolean => {
    return isSandboxMode;
};

export const detectSandbox = async (): Promise<boolean> => {
    try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 1200);
        const res = await fetch(`${API_BASE_URL.replace('/api', '')}/health`, {
            signal: controller.signal,
        });
        clearTimeout(id);
        if (res.ok) {
            isSandboxMode = false;
            return false; // Live mode
        }
    } catch (error) {
        // Failed to fetch backend setup
    }
    isSandboxMode = true;
    return true; // Sandbox active
};

// API calls wrapper
export const submitFeedback = async (
    feedbackData: Omit<Feedback, '_id' | 'createdAt' | 'updatedAt'>
): Promise<{ status: string; message: string; data?: Feedback }> => {
    if (isSandboxMode) {
        const mockDb = getMockFeedbacks();
        const newFeedback: Feedback = {
            _id: 'mock_' + Math.random().toString(36).substr(2, 9),
            ...feedbackData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mockDb.unshift(newFeedback);
        saveMockFeedbacks(mockDb);
        return {
            status: 'success',
            message: 'Feedback submitted successfully (Offline Sandbox Mode)',
            data: newFeedback,
        };
    }

    const res = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackData),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to submit feedback');
    }
    return res.json();
};

export const getFeedbacks = async (
    params: {
        search?: string;
        category?: string;
        rating?: string;
        sortBy?: string;
        sortOrder?: string;
        page?: number;
        limit?: number;
    },
    token: string
): Promise<{
    status: string;
    pagination: {
        totalFeedback: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
    data: Feedback[];
}> => {
    if (isSandboxMode) {
        let list = getMockFeedbacks();

        // Filtering
        if (params.category && params.category !== 'all') {
            list = list.filter((item) => item.category === params.category);
        }
        if (params.rating && params.rating !== 'all') {
            list = list.filter((item) => item.rating === Number(params.rating));
        }
        if (params.search) {
            const s = params.search.toLowerCase();
            list = list.filter(
                (item) =>
                    item.name.toLowerCase().includes(s) ||
                    item.email.toLowerCase().includes(s) ||
                    item.comment.toLowerCase().includes(s)
            );
        }

        // Sorting
        const field = (params.sortBy || 'createdAt') as keyof Feedback;
        const order = params.sortOrder === 'asc' ? 1 : -1;
        list.sort((a, b) => {
            let valA = a[field];
            let valB = b[field];
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
            if (valA < valB) return -1 * order;
            if (valA > valB) return 1 * order;
            return 0;
        });

        // Pagination
        const pageNum = params.page || 1;
        const limitNum = params.limit || 5;
        const total = list.length;
        const totalPages = Math.ceil(total / limitNum);
        const offset = (pageNum - 1) * limitNum;
        const paginated = list.slice(offset, offset + limitNum);

        return {
            status: 'success',
            pagination: {
                totalFeedback: total,
                totalPages,
                currentPage: pageNum,
                limit: limitNum,
            },
            data: paginated,
        };
    }

    const queryStrings = new URLSearchParams();
    if (params.search) queryStrings.append('search', params.search);
    if (params.category) queryStrings.append('category', params.category);
    if (params.rating) queryStrings.append('rating', params.rating);
    if (params.sortBy) queryStrings.append('sortBy', params.sortBy);
    if (params.sortOrder) queryStrings.append('sortOrder', params.sortOrder);
    if (params.page) queryStrings.append('page', String(params.page));
    if (params.limit) queryStrings.append('limit', String(params.limit));

    const res = await fetch(`${API_BASE_URL}/feedback?${queryStrings}`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to fetch messages');
    }
    return res.json();
};

export const deleteFeedback = async (
    id: string,
    token: string
): Promise<{ status: string; message: string }> => {
    if (isSandboxMode) {
        let mockDb = getMockFeedbacks();
        mockDb = mockDb.filter((item) => item._id !== id);
        saveMockFeedbacks(mockDb);
        return {
            status: 'success',
            message: 'Feedback deleted successfully (Offline Sandbox Mode)',
        };
    }

    const res = await fetch(`${API_BASE_URL}/feedback/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to delete entry');
    }
    return res.json();
};

export const getAnalytics = async (
    token: string
): Promise<{
    status: string;
    data: AnalyticsData;
}> => {
    if (isSandboxMode) {
        const list = getMockFeedbacks();

        // Category distribution
        const categoryDistribution = { bug: 0, feature_request: 0, billing: 0, other: 0 };
        list.forEach((item) => {
            if (item.category in categoryDistribution) {
                categoryDistribution[item.category as keyof typeof categoryDistribution]++;
            }
        });

        // Rating distribution
        const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        const ratings = list.map((item) => item.rating);
        ratings.forEach((rat) => {
            const integerRating = Math.round(rat) as 1 | 2 | 3 | 4 | 5;
            if (integerRating in ratingDistribution) {
                ratingDistribution[integerRating]++;
            }
        });

        const sumRatings = ratings.reduce((sum, r) => sum + r, 0);
        const averageRating = list.length > 0 ? parseFloat((sumRatings / list.length).toFixed(1)) : 0;

        // Daily trends (last 7 days counts)
        const trends: { [date: string]: number } = {};
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            trends[key] = 0;
        }

        list.forEach((item) => {
            const key = item.createdAt.slice(0, 10);
            if (key in trends) {
                trends[key]++;
            }
        });

        const dailyTrend = Object.keys(trends).map((date) => ({
            date,
            count: trends[date],
        }));

        return {
            status: 'success',
            data: {
                totalFeedback: list.length,
                averageRating,
                categoryDistribution,
                ratingDistribution,
                dailyTrend,
            },
        };
    }

    const res = await fetch(`${API_BASE_URL}/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to fetch analytics');
    }
    return res.json();
};

export const registerUser = async (
    userData: any
): Promise<{ status: string; data: { token: string; name: string } }> => {
    if (isSandboxMode) {
        const token = 'mock_jwt_token_auth_key';
        const user = { name: userData.name, email: userData.email, role: 'admin', token };
        localStorage.setItem('acowale_admin_user', JSON.stringify(user));
        return {
            status: 'success',
            data: { token, name: userData.name },
        };
    }

    const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Registration failed');
    }
    return res.json();
};

export const loginUser = async (
    credentials: any
): Promise<{ status: string; data: { token: string; name: string } }> => {
    if (isSandboxMode) {
        const token = 'mock_jwt_token_auth_key';
        const user = { name: 'Admin Sandbox', email: credentials.email, role: 'admin', token };
        localStorage.setItem('acowale_admin_user', JSON.stringify(user));
        return {
            status: 'success',
            data: { token, name: 'Admin Sandbox' },
        };
    }

    const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Authentication failed');
    }
    return res.json();
};
