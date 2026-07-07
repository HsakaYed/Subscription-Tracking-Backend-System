import dayjs from 'dayjs'
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { serve } = require("@upstash/workflow/express");
import subscriptionModel from "../models/subscription.model.js";
import { sendReminderEmail } from '../utils/send-email.js';

const REMINDERS = [7, 5, 2, 1, 0.01];

export const sendReminders = serve(async (context) => {

    // console.log("NEW subs");

    //   The workflow extracts the provided subscription ID from the context payload
    const { subscriptionId } = context.requestPayload;

    /* 
      It queries the MongoDB database to fetch the corresponding subscription details and populates the 
      data with the specific user's name and email address. Below the method gets invoked with the default
      variable value.
    */
    const subscription = await fetchSubscription(context, subscriptionId);

    if (!subscription || subscription.status !== 'active') {
        // workflow ends
        return;
    }

    console.log(subscription.user.email);
    const renewalDate = dayjs(subscription.renewalDate);
    console.log(renewalDate);

    if (renewalDate.isBefore(dayjs())) {
        console.log(`Renewal date has passed for subscription ${subscriptionId}. Stopping workflow.`);
        // workflow ends
        return;
    }
    for (const daysBefore of REMINDERS) {
        const reminderDate = renewalDate.subtract(daysBefore, 'day');

        if (reminderDate.isAfter(dayjs())) {
            // console.log('Sleep Until called');
            await sleepUntilReminder(context, `sleep-${daysBefore}-days-before`, reminderDate);
        }
        // ✅ Re-fetch subscription state after waking up, and pass the new label to avoid mismatch
        // because "get subscription" step already cached by upstash, seeing it again will create
        // confusion as the next expected step is to "get subscription after ${daysBefore}" then 
        // trigger the reminder email, and again sleep and cache and then again wake up follow the
        // same steps

        // Bascially the below steps will be followed
        /* 
          'get subscription' → 'sleep-7-days-before' → 'get subscription after 7 days' → '7 days before reminder' → 
          'sleep-5-days-before' → 'get subscription after 5 days' → '5 days before reminder' → 'sleep-2-days-before' → 
          'get subscription after 2 days' → '2 days before reminder' → 'sleep-1-days-before' → 'get subscription after 1 days' → 
          '1 days before reminder' → 'sleep-0.01-days-before' → 'get subscription after 0.01 days' → '0.01 days before reminder'
        */
        const updatedSubscription = await fetchSubscription(context, subscriptionId,
            `get subscription after ${daysBefore} days`  /* unique per iteration ✅ */);

        // user could cancel the subscription after wake-up, so better check before triggering
        // the reminder
        if (!updatedSubscription || updatedSubscription.status !== 'active') {
            console.log(`Subscription ${subscriptionId} is no longer active. Stopping.`);
            return;
        }

        if (dayjs.isSame(reminderDate, 'day')) {
            console.log('Trigger called');
            await triggerReminder(context, `${daysBefore} days before reminder`, subscription);
        }
    }
});

// To this — accept a dynamic label
const fetchSubscription = async (context, subscriptionId, label = 'get subscription') => {
    return await context.run(label, async () => {
        return subscriptionModel.findById(subscriptionId).populate('user', 'name email')
    })
}

const sleepUntilReminder = async (context, label, date) => {
    console.log(`${label} ${date}`);
    await context.sleepUntil(label, date.toDate());
}

const triggerReminder = async (context, label, subscription) => {
    return await context.run(label, async () => {
        console.log(`Triggering ${label} reminder`);

        await sendReminderEmail({
            to: subscription.user.email,
            type: label,
            subscription
        })
    })
}