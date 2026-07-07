import nodemailer from 'nodemailer'
import { EMAIL_PASSWORD } from "./env.js";

export const accountEmail = 'deyakakash@gmail.com'

// transporter object — this is Nodemailer's core object responsible for actually sending emails. 
// Think of it as a configured email client.
const transporter = nodemailer.createTransport({

    // Tells Nodemailer to use Gmail's SMTP server. Nodemailer has built-in settings for Gmail, 
    // so you don't need to manually specify the host/port.
    service: 'gmail',

    // Provides the login credentials. user is the Gmail address, and pass is typically a Gmail 
    // App Password (not your regular Gmail password — Google requires app-specific passwords 
    // for third-party access).
    auth: {
        user: accountEmail,
        pass: EMAIL_PASSWORD
    }
})

export default transporter;