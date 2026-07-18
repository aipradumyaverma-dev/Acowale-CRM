import React, { useState } from 'react';
import {
    Star,
    CheckCircle2,
    MessageSquareText,
    Mail,
    User,
    AlertCircle,
    Loader2,
} from 'lucide-react';

interface FeedbackFormProps {
    onSubmit: (data: {
        name: string;
        email: string;
        category: 'bug' | 'feature_request' | 'billing' | 'other';
        rating: number;
        comment: string;
    }) => Promise<boolean>;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSubmit }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [category, setCategory] = useState<'bug' | 'feature_request' | 'billing' | 'other'>('bug');
    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    // Validation States
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const validate = () => {
        const tempErrors: { [key: string]: string } = {};

        if (!name.trim()) {
            tempErrors.name = 'Full name is required';
        } else if (name.trim().length < 2) {
            tempErrors.name = 'Name must be at least 2 characters';
        }

        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!email) {
            tempErrors.email = 'Email address is required';
        } else if (!emailRegex.test(email)) {
            tempErrors.email = 'Please enter a valid email address';
        }

        if (rating === 0) {
            tempErrors.rating = 'Please pick a rating';
        }

        if (!comment.trim()) {
            tempErrors.comment = 'Your comment is required';
        } else if (comment.trim().length < 5) {
            tempErrors.comment = 'Comment must be at least 5 characters';
        } else if (comment.trim().length > 1000) {
            tempErrors.comment = 'Comment must not exceed 1000 characters';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (!validate()) return;

        setIsSubmitting(true);
        try {
            const success = await onSubmit({
                name,
                email,
                category,
                rating,
                comment,
            });

            if (success) {
                setIsSuccess(true);
                // Reset form
                setName('');
                setEmail('');
                setCategory('bug');
                setRating(0);
                setComment('');
            } else {
                setSubmitError('Failed to record feedback. Please check server configurations.');
            }
        } catch (err: any) {
            setSubmitError(err.message || 'Something went wrong when submitting.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl shadow-slate-100 ring-1 ring-slate-100 hover:shadow-2xl transition-all duration-300">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-10 w-10 animate-bounce" />
                </div>
                <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                    Feedback Submitted!
                </h2>
                <p className="mt-3 text-sm text-slate-500">
                    Thank you for sharing your thoughts. Your feedback helps us build the CRM pipeline better.
                </p>
                <button
                    onClick={() => setIsSuccess(false)}
                    className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all duration-300"
                >
                    Submit Another Response
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-xl shadow-slate-100 ring-1 ring-slate-100/50 hover:shadow-2xl transition-all duration-300">
            <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    Share Your Experience
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Your feedback is valued. Let us know how we can improve.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {submitError && (
                    <div className="flex gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200">
                        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        <p>{submitError}</p>
                    </div>
                )}

                {/* Name input */}
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Full Name
                    </label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <User className="h-4.5 w-4.5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Liam Johnson"
                            className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${errors.name ? 'border-rose-300 focus:border-rose-500 ring-rose-500' : 'border-slate-200'
                                }`}
                        />
                    </div>
                    {errors.name && (
                        <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {errors.name}
                        </p>
                    )}
                </div>

                {/* Email input */}
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Email Address
                    </label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Mail className="h-4.5 w-4.5 text-slate-400" />
                        </div>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@company.com"
                            className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${errors.email ? 'border-rose-300 focus:border-rose-500' : 'border-slate-200'
                                }`}
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {errors.email}
                        </p>
                    )}
                </div>

                {/* Category selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                            Category
                        </label>
                        <select
                            value={category}
                            onChange={(e) =>
                                setCategory(
                                    e.target.value as 'bug' | 'feature_request' | 'billing' | 'other'
                                )
                            }
                            className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none transition-colors"
                        >
                            <option value="bug">🐛 Bug Report</option>
                            <option value="feature_request">💡 Feature Request</option>
                            <option value="billing">💳 Billing / Payment</option>
                            <option value="other">💬 General Opinion</option>
                        </select>
                    </div>

                    {/* Rating picker */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                            Overall Rating
                        </label>
                        <div className="flex h-10 items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="rounded-md p-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                >
                                    <Star
                                        className={`h-7 w-7 transition-all ${star <= (hoverRating || rating)
                                                ? 'fill-amber-400 text-amber-400 scale-110'
                                                : 'text-slate-355 text-slate-300'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        {errors.rating && (
                            <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" /> {errors.rating}
                            </p>
                        )}
                    </div>
                </div>

                {/* Comment textarea */}
                <div>
                    <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Detailed Comments
                        </label>
                        <span
                            className={`text-[10px] font-bold ${comment.length > 900 ? 'text-amber-600' : 'text-slate-400'
                                }`}
                        >
                            {comment.length} / 1000
                        </span>
                    </div>
                    <div className="relative">
                        <div className="pointer-events-none absolute top-3 left-3 select-none">
                            <MessageSquareText className="h-4.5 w-4.5 text-slate-400" />
                        </div>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value.slice(0, 1000))}
                            rows={4}
                            placeholder="Tell us what occurred or explain your concern..."
                            className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${errors.comment ? 'border-rose-300 focus:border-rose-500' : 'border-slate-200'
                                }`}
                        ></textarea>
                    </div>
                    {errors.comment && (
                        <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {errors.comment}
                        </p>
                    )}
                </div>

                {/* Submit button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/30 disabled:bg-slate-300 disabled:shadow-none transition-all duration-300"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Recording Feedback...
                        </>
                    ) : (
                        'Send Feedback'
                    )}
                </button>
            </form>
        </div>
    );
};
