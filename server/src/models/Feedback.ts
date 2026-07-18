import { Schema, model, Document } from 'mongoose';

export interface IFeedback extends Document {
    name: string;
    email: string;
    category: 'bug' | 'feature_request' | 'billing' | 'other';
    rating: number;
    comment: string;
    createdAt: Date;
    updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [50, 'Name must not exceed 50 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            enum: {
                values: ['bug', 'feature_request', 'billing', 'other'],
                message: '{VALUE} is not a valid category',
            },
        },
        rating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating must be at most 5'],
        },
        comment: {
            type: String,
            required: [true, 'Comment is required'],
            trim: true,
            minlength: [5, 'Comment must be at least 5 characters'],
            maxlength: [1000, 'Comment must not exceed 1000 characters'],
        },
    },
    {
        timestamps: true,
    }
);

export const Feedback = model<IFeedback>('Feedback', feedbackSchema);
