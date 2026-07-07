import mongoose from "mongoose";
import subscriptionModel from "../models/subscription.model.js"
import { workflowClient } from "../config/upstash.js";
import { SERVER_URL } from "../config/env.js"

export const createSubscription = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // console.log("Body received:", req.body);

        const [subscription] = await subscriptionModel.create([{
            ...req.body,
            user: req.user._id,
        }], { session });

        const { workflowRunId } = await workflowClient.trigger({
            url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
            body: {
                subscriptionId: subscription._id
            },
            headers: {
                'content-type': 'application/json'
            },
            retries: 0
        })

        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            success: true,
            data: {
                subscription,
                workflowRunId
            }
        });
    }
    catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const getUserSubscriptions = async (req, res, next) => {
    try {
        if (req.user._id.toString() !== req.params.id) {
            const error = new Error('You are not the owner of this account');
            error.statusCode = 401;
            throw error;
        }

        // fetch all the user subscriptions
        const subscriptions = await subscriptionModel.find({ user: req.params.id });

        if (!subscriptions) {
            const error = new Error('No subscriptions available');
            error.statusCode = 401;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: subscriptions
        })
    }
    catch (error) {
        next(error);
    }
}

export const getSubscriptions = async (req, res, next) => {
    try {
        const subscriptions = await subscriptionModel.find({});

        if (subscriptions.length === 0) {
            const error = new Error('No subscriptions available');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: subscriptions
        });
    }
    catch (error) {
        next(error);
    }
}

export const getSubscriptionById = async (req, res, next) => {

    try {
        const subscriptionId = req.params.id;

        const subscription = await subscriptionModel.findById(subscriptionId);

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: subscription
        })
    }
    catch (error) { 
        next(error);
    }
}

export const updateSubscription = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const subscriptionId = req.params.id;

        const subscription = await subscriptionModel.findByIdAndUpdate(
            subscriptionId,
            { ...req.body },
            {
                new: true,          // ✅ return the UPDATED doc, not the old one
                runValidators: true // ✅ run schema validations on the update
            }
        );

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error('You are not the owner of this subscription');
            error.statusCode = 401;
            throw error;
        }

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            success: true,
            data: subscription
        });
    }
    catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const deleteSubscription = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const subscriptionId = req.params.id;

        const subscription = await subscriptionModel.findByIdAndDelete(subscriptionId);

        // check for null subscription
        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            success: true,
            message: 'Subscription deleted successfully'
        });
    }
    catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const cancelSubscription = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const subscriptionId = req.params.id;

        const subscription = await subscriptionModel.findByIdAndUpdate(subscriptionId, { status: 'cancelled' });

        if (!subscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        await session.commitTransaction();
        session.endSession();

        res.status(200).jsons({
            success: true,
            message: 'Subscription cancelled successfully'
        })

    }
    catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const renewSubscription = async (req, res, next) => {

    try {
        const currentDate = new Date();

        const userId = req.user._id;

        const upcomingRenewals = await subscriptionModel.find({
            user: userId,                           // only the logged-in user's subscriptions
            status: 'active',                       // expired/cancelled don't need renewal
            renewalDate: {
                $gte: currentDate                   // renewal hasn't passed yet
            }
        }).sort({ renewalDate: 1 });                // earliest renewal first

        res.status(200).json({
            success: true,
            count: upcomingRenewals.length,
            data: upcomingRenewals
        })
    }
    catch (error) {
        next(error);
    }
}