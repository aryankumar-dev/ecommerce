# ShopEase — Full-Stack E-Commerce Platform

A full-stack e-commerce web application with customer, seller, and admin roles, built with Next.js 14, Express.js, MongoDB, and Stripe.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, Axios, react-hot-toast
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JWT (stored in `localStorage`)
- **Payments:** Stripe Checkout + webhooks

## Project Structure

```
/backend    → Express API server (port 5000)
/frontend   → Next.js app (port 3000)
```

## Prerequisites

- Node.js 18+
- A MongoDB connection string (local or Atlas)
- A Stripe account (test mode keys are fine)
- Stripe CLI (optional, for testing webhooks locally): https://stripe.com/docs/stripe-cli

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
CLIENT_URL=http://localhost:3000
```

Run the server:

```bash
npm run dev     # with nodemon
# or
npm start
```

The API will be available at `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

Fill in `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

Run the app:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### 3. Stripe webhook (local development)

Use the Stripe CLI to forward webhook events to your local backend:

```bash
stripe listen --forward-to localhost:5000/api/payment/webhook
```

Copy the webhook signing secret it prints into `backend/.env` as `STRIPE_WEBHOOK_SECRET`.

## User Roles

- **Customer** — browse products, add to cart, checkout, view own orders, leave reviews.
- **Seller** — manage own products (add/edit/delete), view and update status of orders containing their products.
- **Admin** — view platform-wide stats, manage all users (activate/deactivate), view all products and orders.

Choose a role at registration (`customer` or `seller`). Admin accounts must be created manually by setting `role: 'admin'` directly in the database, since there is no public sign-up path for admins.

## API Overview

All responses follow the shape `{ success, data, message }`.

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| PUT | `/api/auth/profile` | Authenticated |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Seller |
| PUT | `/api/products/:id` | Seller (own) |
| DELETE | `/api/products/:id` | Seller (own) |
| POST | `/api/products/:id/review` | Authenticated |
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/my` | Authenticated |
| GET | `/api/orders/:id` | Owner / seller / admin |
| POST | `/api/payment/create-checkout-session` | Authenticated |
| POST | `/api/payment/webhook` | Stripe |
| GET | `/api/seller/products` | Seller |
| GET | `/api/seller/orders` | Seller |
| PUT | `/api/seller/orders/:id/status` | Seller |
| GET | `/api/admin/users` | Admin |
| PUT | `/api/admin/users/:id` | Admin |
| GET | `/api/admin/products` | Admin |
| GET | `/api/admin/orders` | Admin |
| GET | `/api/admin/stats` | Admin |

## Payment Flow

1. Customer fills out shipping details at `/checkout` and submits.
2. Frontend creates an order via `POST /api/orders`, then requests a Stripe Checkout session via `POST /api/payment/create-checkout-session`.
3. Customer is redirected to Stripe's hosted checkout page.
4. On success, Stripe sends a `checkout.session.completed` event to `POST /api/payment/webhook`.
5. The backend verifies the webhook signature and marks the order `isPaid: true`.
6. Customer is redirected back to `/dashboard/customer` with a success message.

## Notes

- Product images are provided as comma-separated URLs when creating/editing a product (no file upload is implemented).
- Order tax is a flat 8% and shipping is $10, free over $100 — configurable in `backend/routes/orders.js`.
