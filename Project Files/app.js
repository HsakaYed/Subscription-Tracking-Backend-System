import express from 'express';
import { PORT } from './config/env.js';
import errorMiddleware from './middlewares/error.middleware.js';

import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import connectToDatabase from './db/mongodb.js';
import cookieParser from 'cookie-parser';
import arcjetMiddleware from './middlewares/arcjet.middleware.js';
import workflowRouter from './routes/workflow.routes.js';

const app = express();

// To parse incoming request JSON payload
app.use(express.json());

// To parse incoming requests where the data is sent as URL-encoded form data — the format browsers use 
// when you submit an HTML form.
app.use(express.urlencoded({ extended: false }));

// To parse cookie in the request header send by the client and stores it in req.cookies 
app.use(cookieParser());

// for rate-limiting/ bot request etc
app.use(arcjetMiddleware);

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/workflows', workflowRouter);

app.use(errorMiddleware);

app.get("/", (req, res) => {
    res.send('Welcome to the Subscription Tracker API');
});

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);

    // connect to mongodb database along with starting the server
    await connectToDatabase();
});

export default app;