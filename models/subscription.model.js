import mongoose from "mongoose";
import { Schema, Types } from "mongoose";

const subscriptionSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Subscription  Name is required'],
        trim: true, // removes white space from beginning and end
        minLength: 2,
        maxLength: 50,
    },
    price: {
        type: Number,
        required: [true, 'Subscription price is required'],
        min: [0, 'Price must be greater than 0'],
    },
    currency: {
        type: String,
        enum: ['USD', 'EUR', 'GBP'],
        default: 'USD'
    },
    frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly'],
    },
    category: {
        type: String,
        enum: ['sport', 'news', 'entertainment', 'lifestyle', 'technology', 'finance', 'politics', 'other'],
        required: true
    },
    paymentMethod: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'expired'],
        default: 'active'
    },

    // Subscription-date
    startDate: {
        type: Date,
        required: true,
        // removed restrictive validator — accepts any valid date (past or future)
    },

    // Expiry-date
    renewalDate: {
        type: Date,
        required: false,
        validate: {
            validator: function (value) {
                return value > this.startDate;
            },
            message: 'Renewal date must be after the start date',
        }
    },

    // reference field for establishing relation between subscription collection and user document
    user: {
        type: Types.ObjectId,
        ref: 'User',
        required: true,
        index: true     // to optimize query performance on a field — 
        // it tells MongoDB to create a database index on that field        
    }
}, { timestamps: true });

// Middleware to auto-calculate the renewal date before saving the document
subscriptionSchema.pre('save', function () {

    // check if renewalDate is missing
    if (!this.renewalDate) {
        const renewalDate = new Date(this.startDate);

        const frequencyMap = {
            daily: () => renewalDate.setDate(renewalDate.getDate() + 1),
            weekly: () => renewalDate.setDate(renewalDate.getDate() + 7),

            monthly: () => {
                const day = renewalDate.getDate();
                renewalDate.setMonth(renewalDate.getMonth() + 1);

                // If rollover happened (e.g., Jan 31 → Mar 3), fix it
                if (renewalDate.getDate() < day) {
                    renewalDate.setDate(0); // last day of previous month
                }
            },

            yearly: () => {
                const day = renewalDate.getDate();
                const month = renewalDate.getMonth();
                renewalDate.setFullYear(renewalDate.getFullYear() + 1);

                // If the current year is a leap year, then (getFullYear + 1) will roll over to 1st March next year
                if (month === 1 && day === 29 && renewalDate.getMonth() === 2 && renewalDate.getDate() === 1) {
                    renewalDate.setDate(0); // if yes, set it back to the last date of previous month
                }
            }
        }

        //  optional chaining
        frequencyMap[this.frequency]?.();
        this.renewalDate = renewalDate;
    }

    // Auto-update the status if renewal date has passed
    if (this.renewalDate < new Date()) {
        this.status = 'expired'
    }
})

const subscriptionModel = mongoose.model('Subscription', subscriptionSchema);

export default subscriptionModel;
