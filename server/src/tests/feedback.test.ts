import request from 'supertest';
import app from '../app';
import { Feedback } from '../models/Feedback';

jest.mock('../models/Feedback');

describe('Feedback Platform API Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /health', () => {
        it('should return 200 and successful server metadata', async () => {
            const res = await request(app).get('/health');
            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('status', 'success');
            expect(res.body).toHaveProperty('uptime');
        });
    });

    describe('POST /api/feedback', () => {
        it('should submit feedback successfully when inputs are valid', async () => {
            const mockFeedback = {
                name: 'John Doe',
                email: 'john@example.com',
                category: 'bug',
                rating: 4,
                comment: 'This is a sample bug comment',
            };

            (Feedback.create as jest.Mock).mockResolvedValue({
                _id: 'mock_feedback_id',
                ...mockFeedback,
            });

            const res = await request(app)
                .post('/api/feedback')
                .send(mockFeedback);

            expect(res.statusCode).toBe(201);
            expect(res.body.status).toBe('success');
            expect(res.body.message).toBe('Feedback submitted successfully');
            expect(res.body.data).toHaveProperty('_id');
        });

        it('should fail with 400 when name is too short', async () => {
            const invalidFeedback = {
                name: 'J',
                email: 'john@example.com',
                category: 'bug',
                rating: 4,
                comment: 'This is a sample comment',
            };

            const res = await request(app)
                .post('/api/feedback')
                .send(invalidFeedback);

            expect(res.statusCode).toBe(400);
            expect(res.body.status).toBe('fail');
            expect(res.body.message).toContain('Name must be at least 2 characters');
        });

        it('should fail with 400 when email is invalid', async () => {
            const invalidFeedback = {
                name: 'John Doe',
                email: 'john-at-work.com',
                category: 'bug',
                rating: 4,
                comment: 'This is a sample comment',
            };

            const res = await request(app)
                .post('/api/feedback')
                .send(invalidFeedback);

            expect(res.statusCode).toBe(400);
            expect(res.body.status).toBe('fail');
            expect(res.body.message).toContain('valid email');
        });

        it('should fail with 400 when category is invalid', async () => {
            const invalidFeedback = {
                name: 'John Doe',
                email: 'john@example.com',
                category: 'unknown_category',
                rating: 4,
                comment: 'This is a sample comment',
            };

            const res = await request(app)
                .post('/api/feedback')
                .send(invalidFeedback);

            expect(res.statusCode).toBe(400);
            expect(res.body.status).toBe('fail');
        });
    });
});
