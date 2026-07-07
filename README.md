# SubDub — Subscription Tracker API

A production-ready REST API for tracking and managing subscriptions, with automated email reminders before renewal dates. Built with **Express.js**, **MongoDB**, **Arcjet** for security, and **Upstash QStash** for scheduled workflow automation.

---

## 🚀 Features

- 🔐 **JWT Authentication** — Secure sign-up and sign-in with bcrypt password hashing
- 📋 **Full Subscription CRUD** — Create, read, update, delete, and cancel subscriptions
- ⏰ **Automated Email Reminders** — Upstash QStash workflows send reminder emails at 7, 5, 2, and 1 day(s) before renewal
- 🛡️ **Arcjet Protection** — Token bucket rate limiting, bot detection, and shield against common attacks (SQLi, XSS, etc.)
- 🔄 **Auto Renewal Date Calculation** — Renewal dates are auto-computed from start date and billing frequency
- ⚠️ **Global Error Handling** — Centralized error middleware with Mongoose-aware error normalization
- 🌐 **Environment-based Config** — Separate `.env` files for development and production

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Framework | Express.js v4 |
| Database | MongoDB + Mongoose v9 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` |
| Scheduled Workflows | Upstash QStash (`@upstash/workflow`) |
| Email | Nodemailer (Gmail SMTP) |
| Rate Limiting & Security | Arcjet (`@arcjet/node`) |
| Date Handling | Day.js |
| Environment Config | dotenv + `cross-env` |
| Linting | ESLint (flat config) |
| Dev Server | Nodemon |

---

## 📁 Project Structure

```
subcription-tracking-backend-system/
├── config/
│   ├── arcjet.js              # Arcjet client (shield, bot detection, token bucket)
│   ├── env.js                 # dotenv loader, exports all env variables
│   ├── nodemailer.js          # Gmail SMTP transporter
│   └── upstash.js             # Upstash QStash WorkflowClient
│
├── controllers/
│   ├── auth.controller.js     # signUp, signIn
│   ├── subscription.controller.js  # CRUD + cancel + upcoming renewals
│   ├── user.controller.js     # getUsers, getUser
│   └── workflow.controller.js # Upstash QStash reminder workflow (serve)
│
├── db/
│   └── mongodb.js             # Mongoose connection
│
├── middlewares/
│   ├── arcjet.middleware.js   # Rate limit / bot protection middleware
│   ├── auth.middleware.js     # JWT Bearer token verification
│   └── error.middleware.js    # Global error handler (CastError, duplicate key, etc.)
│
├── models/
│   ├── subscription.model.js  # Subscription schema with pre-save renewal logic
│   └── user.model.js          # User schema with email validation
│
├── routes/
│   ├── auth.routes.js         # /api/v1/auth
│   ├── subscription.routes.js # /api/v1/subscriptions
│   ├── user.routes.js         # /api/v1/users
│   └── workflow.routes.js     # /api/v1/workflows
│
├── utils/
│   ├── email-template.js      # HTML email templates + per-reminder subjects
│   └── send-email.js          # sendReminderEmail() helper
│
├── environment files/
│   ├── .env.development.local
│   └── .env.production.local
│
├── app.js                     # Express app entry point
├── eslint.config.js
└── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Upstash** account — for [QStash](https://upstash.com/docs/qstash/overall/getstarted)
- **Arcjet** account — for an API key at [app.arcjet.com](https://app.arcjet.com)
- A **Gmail** account with an [App Password](https://support.google.com/accounts/answer/185833) generated

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/subscription-tracker.git
   cd subscription-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create your environment files**

   The app loads environment variables from `environment files/.env.<NODE_ENV>.local`.

   Create the development file:
   ```bash
   mkdir "environment files"
   touch "environment files/.env.development.local"
   ```

   Populate it with the variables listed in the [Environment Variables](#-environment-variables) section below.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Run in production**
   ```bash
   npm start
   ```

---

## 🔑 Environment Variables

All variables must be defined in `environment files/.env.development.local` (or `.env.production.local` for production).

```env
# Server
PORT=5500
NODE_ENV=development
SERVER_URL=http://localhost:5500

# MongoDB
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/subtracker

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=1d

# Arcjet
ARCJET_KEY=ajkey_your_arcjet_api_key
ARCJET_ENV=development

# Upstash QStash
QSTASH_URL=https://qstash.upstash.io
QSTASH_TOKEN=your_qstash_token

# Gmail (Nodemailer)
EMAIL_PASSWORD=your_gmail_app_password
```

> **Note:** The sender email address is hardcoded in `config/nodemailer.js` as `deyakakash@gmail.com`. Update `accountEmail` in that file to match your Gmail address.

---

## 📡 API Reference

Base path: `/api/v1`

### Auth — `/api/v1/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| POST | `/sign-up` | Register a new user | ❌ |
| POST | `/sign-in` | Login and receive a JWT | ❌ |

**Sign-up request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Sign-in response:**
```json
{
  "success": true,
  "message": "User signed in successfully",
  "data": {
    "token": "<jwt>",
    "user": { ... }
  }
}
```

---

### Users — `/api/v1/users`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/` | Get all users (passwords excluded) | ✅ |
| GET | `/:id` | Get a user by ID (password excluded) | ✅ |

---

### Subscriptions — `/api/v1/subscriptions`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/` | Get all subscriptions | ❌ |
| GET | `/:id` | Get a subscription by ID | ❌ |
| POST | `/` | Create a new subscription | ✅ |
| PUT | `/user/:id` | Update a subscription by ID | ✅ |
| DELETE | `/:id` | Delete a subscription by ID | ❌ |
| GET | `/user/:id` | Get all subscriptions for a user | ✅ |
| PUT | `/:id/cancel` | Cancel an active subscription | ✅ |
| GET | `/upcoming-renewals` | Get logged-in user's upcoming renewals | ✅ |

**Create subscription request body:**
```json
{
  "name": "Netflix",
  "price": 15.99,
  "currency": "USD",
  "frequency": "monthly",
  "category": "entertainment",
  "paymentMethod": "Credit Card",
  "startDate": "2025-01-01"
}
```

> `renewalDate` is optional — if omitted, it is **automatically calculated** from `startDate` + `frequency` via a Mongoose pre-save hook.

---

### Workflows — `/api/v1/workflows`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| POST | `/subscription/reminder` | QStash workflow endpoint (internal use) | ❌ |

> This endpoint is called by Upstash QStash and should not be called directly.

---

## 🧾 Data Models

### User

| Field | Type | Rules |
|-------|------|-------|
| `name` | String | Required, 2–50 chars |
| `email` | String | Required, unique, lowercase, valid email format |
| `password` | String | Required, min 6 chars (stored as bcrypt hash) |

### Subscription

| Field | Type | Rules / Notes |
|-------|------|---------------|
| `name` | String | Required, 2–50 chars |
| `price` | Number | Required, min 0 |
| `currency` | String | `USD` \| `EUR` \| `GBP`, default `USD` |
| `frequency` | String | `daily` \| `weekly` \| `monthly` \| `yearly` |
| `category` | String | `sport`, `news`, `entertainment`, `lifestyle`, `technology`, `finance`, `politics`, `other` |
| `paymentMethod` | String | Required |
| `status` | String | `active` \| `cancelled` \| `expired`, default `active` |
| `startDate` | Date | Required |
| `renewalDate` | Date | Auto-calculated if not provided; must be after `startDate` |
| `user` | ObjectId | Ref → `User`, required, indexed |

**Pre-save behaviour:**
- If `renewalDate` is absent, it is computed from `startDate` based on `frequency` (with edge-case handling for month-end rollover and leap years).
- If the computed or provided `renewalDate` is in the past, `status` is automatically set to `expired`.

---

## 🛡️ Security — Arcjet

Every incoming request passes through `arcjetMiddleware` before reaching any route. Three rules run in `LIVE` mode:

| Rule | Behaviour |
|------|-----------|
| **Shield** | Blocks common attack patterns (SQLi, XSS, etc.) |
| **Bot Detection** | Blocks automated bots; allows search engines, monitors, preview crawlers, and testing tools (Postman, Hoppscotch) |
| **Token Bucket** | 10-token capacity, refills 5 tokens every 10 seconds per IP. Requests cost 1 token each. |

Denied requests receive:
- `429 Too Many Requests` — rate limit exceeded
- `403 Forbidden` — bot detected or access denied

---

## ⏰ Email Reminders — Upstash QStash

When a subscription is created, `workflowClient.trigger()` fires a QStash workflow targeting `/api/v1/workflows/subscription/reminder`. The workflow (`sendReminders`) then sleeps and sends reminder emails at four intervals before the renewal date:

| Trigger | Subject line |
|---------|-------------|
| 7 days before | 📅 Reminder: Your `{name}` Subscription Renews in 7 Days! |
| 5 days before | ⏳ `{name}` Renews in 5 Days – Stay Subscribed! |
| 2 days before | 🚀 2 Days Left! `{name}` Subscription Renewal |
| 1 day before | ⚡ Final Reminder: `{name}` Renews Tomorrow! |

### Workflow Logic

```
POST /api/v1/subscriptions  →  Subscription saved to MongoDB
                            →  workflowClient.trigger() fires

QStash Workflow (serve):
  ├── Fetch subscription from DB
  ├── If not active or renewalDate passed → exit
  └── For each reminder interval [7, 5, 2, 1]:
        ├── sleepUntil(renewalDate - N days)
        ├── Re-fetch subscription (checks if still active post-sleep)
        └── If active → sendReminderEmail()
```

After each sleep, the subscription is **re-fetched** to respect cancellations made while the workflow was paused. Upstash handles retries and durability automatically.

### Email Template

Emails are styled HTML, sent via **Gmail SMTP** (Nodemailer), and include:
- Subscriber name and subscription name
- Renewal date and days remaining
- Plan, price (with currency and frequency), and payment method
- Links to account settings and support

---

## 🔐 Authentication

Protected routes require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

The `authorize` middleware verifies the token, looks up the user in MongoDB, and attaches the user document to `req.user` for downstream use.

---

## 🚨 Error Handling

All unhandled errors flow to `errorMiddleware` and return a consistent JSON shape:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

Special cases handled automatically:

| Scenario | HTTP Status | Message |
|----------|:-----------:|---------|
| Invalid MongoDB ObjectId in URL | 404 | Resource not found |
| Duplicate key (e.g. email already taken) | 400 | Duplicate field value entered |
| Missing / invalid JWT | 401 | Unauthorized |
| Rate limited by Arcjet | 429 | Rate limit exceeded |
| Bot request blocked by Arcjet | 403 | Bot detected |
| Unhandled server error | 500 | Server Error |

---

## 📜 NPM Scripts

```bash
npm run dev    # Development server with nodemon (NODE_ENV=development)
npm start      # Production server (NODE_ENV=production)
```

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | JWT signing and verification |
| `bcryptjs` | Password hashing |
| `@arcjet/node` | Rate limiting, bot detection, shield |
| `@upstash/workflow` | QStash workflow client for scheduled jobs |
| `nodemailer` | Email sending via Gmail SMTP |
| `dayjs` | Date manipulation and formatting |
| `cookie-parser` | Cookie parsing middleware |
| `dotenv` | Environment variable loader |
| `cross-env` | Cross-platform NODE_ENV setting |
| `nodemon` | Auto-restart dev server on file changes |

---

## 📄 License

This project is private (`"private": true` in `package.json`).

---

> Built with Node.js · Express · MongoDB · Arcjet · Upstash QStash · Nodemailer
