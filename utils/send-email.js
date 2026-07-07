import transporter, { accountEmail } from "../config/nodemailer.js";
import { emailTemplates } from "./email-template.js";
import dayjs from "dayjs";

export const sendReminderEmail = async ({ to, type, subscription }) => {
    if (!to || !type)
        throw new Error('Missing required parameters');

    const template = emailTemplates.find((t) => t.label === type);

    if (!template) {
        throw new Error('Invalid email type');
    }

    const mailInfo = {
        userName: subscription.user.name,
        subscriptionName: subscription.name,
        renewalDate: dayjs(subscription.renewalDate).format('MMM D, YYYY'),
        planName: subscription.name,
        price: `${subscription.currency} ${subscription.price} (${subscription.frequency})`,
        paymentMethod: subscription.paymentMethod
    }

    const message = template.generateBody(mailInfo);
    const subject = template.generateSubject(mailInfo);

    // specifying the sender and recipient
    const mailOptions = {
        from: accountEmail,
        to: to,
        subject: subject,
        html: message
    }

    try {

        // Actual sending The destination (recipient) is specified later when you actually call 
        // sendMail() in another file (send-email.js), like this:
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
    } catch (error) {
        console.error('Error sending email:', error.message);
        throw error; // re-throw so the workflow step knows it failed and can retry
    }
}