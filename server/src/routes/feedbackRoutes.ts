import { Router } from 'express';
import {
    submitFeedback,
    getFeedbacks,
    deleteFeedback,
} from '../controllers/feedbackController';
import { validateFeedback } from '../middleware/validate';
import { feedbackRateLimiter } from '../middleware/rateLimiter';
import { protect } from '../middleware/auth';

const router = Router();

// Public route to submit feedback
router.post('/', feedbackRateLimiter, validateFeedback, submitFeedback);

// Protected admin dashboard routes
router.get('/', protect, getFeedbacks);
router.delete('/:id', protect, deleteFeedback);

export default router;
