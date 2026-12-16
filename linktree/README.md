# 🌿 LinkSnap - Full-Stack Link Shortener App

LinkSnap is a modern, full-stack URL shortening and analytics platform crafted with **v0-inspired styling** featuring lush hues of emerald, mint, and forest green. It allows users to turn long URLs into compact links, set custom aliases and expirations, generate QR codes, and analyze real-time click engagement.

---

## ✨ Features

### 🚀 Core Features
- **User Authentication**: Secure JWT-based registration and login with bcrypt password hashing.
- **URL Shortening**: Generates compact, URL-safe 6-character short codes using `nanoid`.
- **Fast Redirects**: Fire-and-forget redirection (`301 Moved Permanently`) that never delays user navigation.
- **Click Tracking & Metadata**: Logs timestamp, IP/User-Agent, and referrer header for every link access.
- **Interactive Dashboard**:
  - Live search and filter links by URL or code.
  - One-click copy with toast feedback.
  - Delete links with cascade cleanup of click logs.
  - Real-time click counters and timestamp badges.

### 🌟 Bonus Features
- **Custom Short Codes**: Choose custom branded aliases (e.g., `/my-portfolio`).
- **QR Code Generation**: Instantly generate downloadable QR codes for any link.
- **Link Expiration**: Set optional expiry dates/times for limited-time promotions.
- **7-Day Analytics Chart**: Interactive visual bar chart showing daily click volumes and recent referrers/devices.
- **v0-Inspired Design**: Clean modern UI with deep emerald backgrounds, glowing accents, glassmorphic cards, and smooth micro-interactions.

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express, Prisma ORM, PostgreSQL, JSON Web Tokens (JWT), Bcrypt, NanoID, QRCode
- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS v4, Lucide React
- **Deployment Ready**: Railway (Backend & PostgreSQL), Vercel (Frontend)

---

## 📂 Project Structure

```text
link-shortener/
├── server/
│   ├── prisma/
│   │   └── schema.prisma        # Database schema (User, Link, ClickEvent)
│   ├── routes/
│   │   ├── auth.js              # Register & Login endpoints
│   │   ├── links.js             # CRUD, Analytics stats & QR code endpoints
│   │   └── redirect.js          # Fast /:shortCode redirect & background tracking
│   ├── middleware/
│   │   └── auth.js              # JWT bearer token verification
│   ├── utils/
│   │   └── generateCode.js      # NanoID short code generator
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Express app entry point
└── client/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state & user session
    │   ├── pages/
    │   │   ├── Dashboard.jsx    # Main dashboard with search, metrics, QR modal & chart
    │   │   ├── Login.jsx        # Login page (emerald glassmorphism)
    │   │   └── Register.jsx     # Registration page
    │   ├── App.jsx              # Routing & route guards
    │   ├── index.css            # Tailwind CSS configuration
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Log in and receive JWT token | No |
| `GET` | `/api/links` | List user links (paginated) | Yes |
| `POST` | `/api/links` | Create a short link (with custom code & expiry) | Yes |
| `GET` | `/api/links/:id/stats` | Retrieve 7-day analytics and click logs | Yes |
| `GET` | `/api/links/:id/qr` | Generate QR code data URL | Yes |
| `DELETE` | `/api/links/:id` | Delete a shortened link | Yes |
| `GET` | `/:shortCode` | Redirect to the original URL (tracks click) | No |

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL database (local or cloud like Neon / Supabase / Railway)

### 2. Backend Setup
```bash
cd server
npm install

# Configure environment variables in server/.env
# DATABASE_URL="postgresql://user:password@localhost:5432/linkshortener?schema=public"
# JWT_SECRET="your-super-secret-jwt-key"
# PORT=5000
# CLIENT_URL="http://localhost:5173"
# BASE_URL="http://localhost:5000"

# Run Prisma migrations
npx prisma migrate dev --name init

# Start backend server
npm run dev
```

### 3. Frontend Setup
```bash
cd ../client
npm install

# Start Vite dev server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Deployment

### Backend on Railway
1. Push the repository to GitHub.
2. In Railway, create a new project and add a PostgreSQL database service.
3. Link the GitHub repo and set the root directory to `server`.
4. Configure environment variables in Railway:
   - `DATABASE_URL`: Automatic or your Railway Postgres connection string
   - `JWT_SECRET`: Random 64-char string
   - `PORT`: `5000` (or Railway default)
   - `CLIENT_URL`: `https://your-frontend.vercel.app`
   - `BASE_URL`: `https://your-backend.railway.app`
5. Railway will run the build script `npx prisma generate && npx prisma migrate deploy` and start with `node server.js`.

### Frontend on Vercel
1. In Vercel, import the GitHub repository and specify the Root Directory as `client`.
2. Add the environment variable:
   - `VITE_API_URL`: `https://your-backend.railway.app`
3. Click **Deploy**. Update `CLIENT_URL` on Railway with your actual Vercel domain.
