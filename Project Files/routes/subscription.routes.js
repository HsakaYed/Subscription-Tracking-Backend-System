import { Router } from 'express';
import authorize from '../middlewares/auth.middleware.js';

import {
    createSubscription, getUserSubscriptions, getSubscriptions, getSubscriptionById, updateSubscription,
    deleteSubscription, cancelSubscription, renewSubscription
} from '../controllers/subscription.controller.js';

const subscriptionRouter = Router();

// Retrieve a list of all subscriptions in the system (public access)
subscriptionRouter.get("/", getSubscriptions);

// Retrieve a single subscription by its unique ID (public access)
subscriptionRouter.get("/:id", getSubscriptionById);

// Create a new subscription for the authenticated user (requires auth)
subscriptionRouter.post("/", authorize, createSubscription);

// Update the details of an existing user's subscription by its subscription ID (e.g. plan, billing info)
subscriptionRouter.put("/user/:id", authorize, updateSubscription);

// Permanently delete a subscription record by its ID
subscriptionRouter.delete("/:id", deleteSubscription);

// Retrieve all subscriptions belonging to a specific user (requires auth)
subscriptionRouter.get("/user/:id", authorize, getUserSubscriptions);

// Cancel an active subscription without deleting it, preserving its history
subscriptionRouter.put("/:id/cancel", authorize, cancelSubscription);

// Retrieve a list of subscriptions that are due for renewal in the near future
subscriptionRouter.get("/upcoming-renewals", authorize, renewSubscription);

export default subscriptionRouter;