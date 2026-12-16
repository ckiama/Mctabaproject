# PayLink

A full-stack M-Pesa payment link generator and checkout application built with Node.js, Express, Prisma (SQLite), React, and Tailwind CSS. Create shareable payment links with custom slugs and QR codes, accept payments via Safaricom Daraja STK Push, track transaction statuses in real time, export payment records to CSV, and optionally receive email confirmations.

---

## Features

- **Shareable Payment Links**: Generate payment links with a fixed KES amount, description, and either an auto-generated 8-character slug or a custom slug (`/pay/:slug`).
- **M-Pesa STK Push Integration**: Integrates with Safaricom Daraja API (`/oauth/v1/generate` and `/mpesa/stkpush/v1/processrequest`) supporting both `sandbox` and `production` environments.
- **Phone Number Normalization**: Accepts Kenyan mobile formats (`07XXXXXXXX`, `01XXXXXXXX`, `+254XXXXXXXXX`, or `254XXXXXXXXX`) and normalizes them to `254XXXXXXXXX`.
- **Real-Time Status Polling**: Checkout page polls `/api/payments/:id/poll` every 2.5 seconds (up to 90 seconds) to show live `pending`, `completed`, `cancelled`, `failed`, or `timeout` states along with the M-Pesa receipt number.
- **Idempotent Callback Handling**: `/api/mpesa/callback` acknowledges Safaricom immediately (`200 OK`) and ignores duplicate callbacks once a payment has left the `pending` state.
- **QR Code Generation**: Generates PNG data-URL QR codes for any payment link via `/api/links/:slug/qr`.
- **Merchant Dashboard**: View summary metrics (total collected, total payment attempts, link count), copy links, view QR modals, activate/deactivate links (`PATCH /api/links/:slug/toggle`), filter payments by link, and download per-link CSV reports (`/api/links/:slug/export`).
- **Optional Email Notifications**: Sends payment confirmation emails via Nodemailer when Gmail/SMTP credentials are configured; safely skips when unconfigured.
- **Production Static Serving**: Automatically serves the built React bundle from `client/dist` when present.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend** | Node.js (CommonJS), Express 5 |
| **Database & ORM** | SQLite with Prisma (`@prisma/client` v6) |
| **Frontend** | React 19, React Router 7, Vite 6, Tailwind CSS 4 |
| **Payments** | Safaricom Daraja API (OAuth + STK Push) |
| **Utilities** | `qrcode`, `nodemailer`, `dotenv`, `cors` |
| **Testing** | Node.js built-in test runner (`node --test`) |

---

## Project Structure

```text
paylink/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── PaymentForm.jsx # M-Pesa phone input, STK Push trigger & polling UI
│   │   ├── pages/
│   │   │   ├── CreateLink.jsx  # Link creation form & QR preview
│   │   │   ├── Dashboard.jsx   # Metrics, links table, QR modal & payment history
│   │   │   └── PayPage.jsx     # Public customer checkout page (/pay/:slug)
│   │   ├── App.jsx             # Router & navigation shell
│   │   ├── index.css           # Tailwind CSS entry
│   │   └── main.jsx            # React DOM entry
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Proxies /api requests to http://localhost:3000
├── prisma/
│   ├── migrations/             # Prisma SQL migrations
│   └── schema.prisma           # PaymentLink & Payment data models
├── tests/
│   ├── links.test.js           # Payment link, QR, toggle & CSV export tests
│   ├── mpesa.test.js           # Daraja helper & phone normalization tests
│   └── server.test.js          # STK Push, callback idempotency & polling tests
├── .env.example                # Environment variable template
├── .gitignore
├── email.js                    # Optional Nodemailer payment notification helper
├── mpesa.js                    # Daraja OAuth & STK Push API helpers
├── package.json                # Root server scripts & dependencies
└── server.js                   # Express API server & production static host
```

---

## Prerequisites

- **Node.js** (v20+ recommended for native `fetch`, `node --watch`, and `node --test`)
- **npm**
- A **Safaricom Daraja** developer account (Consumer Key, Consumer Secret, Shortcode, and Passkey)
- A tunneling tool such as **ngrok** when testing M-Pesa callbacks locally

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ckiama/Paylink-1.git
cd Paylink-1
```

### 2. Install dependencies

Install backend dependencies in the root directory and frontend dependencies in `client/`:

```bash
npm install
npm --prefix client install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

#### Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | Port for the Express server |
| `APP_URL` | No | `http://localhost:5173` | Base URL encoded into generated QR codes |
| `MPESA_ENV` | No | `sandbox` | Set to `production` for live Safaricom API, otherwise uses sandbox |
| `MPESA_CONSUMER_KEY` | Yes (for STK Push) | — | Safaricom Daraja Consumer Key |
| `MPESA_CONSUMER_SECRET` | Yes (for STK Push) | — | Safaricom Daraja Consumer Secret |
| `MPESA_SHORTCODE` | Yes (for STK Push) | — | Business Shortcode (e.g. `174379` for sandbox) |
| `MPESA_PASSKEY` | Yes (for STK Push) | — | Lipa na M-Pesa Online Passkey |
| `MPESA_CALLBACK_URL` | Yes (for STK Push) | — | Public HTTPS URL pointing to `/api/mpesa/callback` |
| `MPESA_TRANSACTION_TYPE` | No | `CustomerPayBillOnline` | Daraja transaction type (e.g., `CustomerBuyGoodsOnline` for Till) |
| `EMAIL_USER` | No | — | Email account used to send payment receipts |
| `EMAIL_APP_PASSWORD` | No | — | App password for `EMAIL_USER` |
| `EMAIL_SERVICE` | No | `gmail` | Nodemailer service provider |
| `NOTIFY_EMAIL` | No | `EMAIL_USER` | Recipient email address for payment notifications |

### 4. Set up the database

Run Prisma migrations to create the SQLite database (`prisma/dev.db`) and generate the Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
```

For active schema development, you can also use:

```bash
npm run prisma:migrate
npm run prisma:studio
```

---

## Running the Application

### Development Mode

Start the backend server (with auto-reload) and the Vite React dev server in two terminals:

```bash
# Terminal 1: Express API server on http://localhost:3000
npm run dev

# Terminal 2: Vite frontend dev server on http://localhost:5173
npm run client:dev
```

Vite proxies all `/api/*` requests to `http://localhost:3000`.

#### Testing M-Pesa Callbacks Locally with ngrok

Safaricom Daraja requires a publicly reachable HTTPS callback URL. Expose port `3000` with ngrok:

```bash
ngrok http 3000
```

Then update `.env` with the HTTPS forwarding URL:

```env
MPESA_CALLBACK_URL=https://<your-subdomain>.ngrok-free.app/api/mpesa/callback
```

Restart the backend server after updating `.env`.

### Production Build

Build the React client into `client/dist` and run the single Express server (which serves both `/api/*` and the frontend):

```bash
npm run client:build
npm start
```

Set `APP_URL` in `.env` to your public domain so QR codes encode the production checkout URL.

---

## Frontend Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` or `/dashboard` | `Dashboard` | Overview cards, links table, QR modal, active toggle, CSV export, and payment history |
| `/create` | `CreateLink` | Form to create a new payment link with optional custom slug and instant QR preview |
| `/pay/:slug` | `PayPage` | Customer-facing checkout page with M-Pesa phone input and live status polling |

---

## API Reference

### Health

- **`GET /api/health`**
  - Returns server status, whether Daraja credentials are configured, and `MPESA_ENV`.

### Payment Links

- **`POST /api/links`**
  - Body: `{ "amount": 500, "description": "Order #101", "slug": "order-101" }` (`slug` is optional; random 8-char alphanumeric slug generated if omitted).
  - Returns the created link with `url: "/pay/<slug>"`.
- **`GET /api/links`**
  - Returns all payment links ordered newest-first, including `totalPayments`, `completedPayments`, and `totalCollected`.
- **`GET /api/links/:slug`**
  - Returns details for an active link (`404` if missing, `410` if deactivated).
- **`PATCH /api/links/:slug/toggle`**
  - Body (optional): `{ "active": false }`. Toggles `active` when omitted.
- **`GET /api/links/:slug/qr`**
  - Returns `{ qr, url }` where `qr` is a PNG base64 data URL pointing to `${APP_URL}/pay/${slug}`.
- **`GET /api/links/:slug/export`**
  - Downloads an RFC 4180-escaped CSV (`payments-<slug>.csv`) of all payments for that link.

### M-Pesa & Payments

- **`POST /api/mpesa/stkpush`**
  - Body: `{ "phoneNumber": "0712345678", "amount": 500, "linkSlug": "order-101", "accountReference": "...", "transactionDesc": "..." }`
  - Validates phone number and link status, triggers Daraja STK Push, and persists a `pending` `Payment` record.
- **`POST /api/mpesa/callback`**
  - Webhook called by Safaricom Daraja. Responds `200` immediately, updates payment status (`completed`, `cancelled` for `ResultCode === 1032`, or `failed`), stores `mpesaReceiptNumber` and `transactionDate`, and triggers optional email notification.
- **`GET /api/payments`**
  - Lists all payments ordered newest-first. Supports `?linkSlug=<slug>` filtering.
- **`GET /api/payments/:id`** / **`GET /api/payments/:id/poll`**
  - Returns a single payment record with its linked `slug` and `description`.

---

## Database Schema

Defined in `prisma/schema.prisma` (SQLite at `prisma/dev.db`):

- **`PaymentLink`**: `id`, `slug` (unique), `amount`, `description`, `active` (default `true`), `payments[]`, `createdAt`, `updatedAt`
- **`Payment`**: `id`, `checkoutRequestId` (unique), `merchantRequestId`, `phoneNumber`, `amount`, `accountReference`, `transactionDesc`, `status` (`pending` | `completed` | `failed` | `cancelled`), `resultCode`, `resultDesc`, `mpesaReceiptNumber`, `transactionDate`, `paymentLinkId`, `createdAt`, `updatedAt`

---

## Running Tests

The test suite uses Node's built-in test runner (`node --test`) with mocked dependencies so it runs without network calls or live Daraja credentials:

```bash
npm test
```

---

## License

ISC
