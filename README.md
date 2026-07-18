# Acowale CRM — Customer Feedback Platform

> A production-ready Customer Feedback Management System built with React, TypeScript, Node.js, Express, and MongoDB Atlas.

---

## 🌐 Live Links

| Service    | URL |
|------------|-----|
| Frontend   | _Deploy to Vercel → add URL here_ |
| Backend    | _Deploy to Render → add URL here_ |
| API Health | `GET /health` |

---

## 🚀 Features

### User Side
- Submit feedback with Name, Email, Category, Rating (1–5), and Comments
- Full client-side form validation with inline error messages
- Interactive star rating picker
- Success confirmation animation
- **Offline Sandbox Mode** — works fully without a backend (LocalStorage-powered with 10 seed entries)

### Admin Dashboard
- Protected by JWT Authentication (register/login)
- Total Feedback & Average Rating stats cards
- Category Distribution — custom SVG Donut Chart
- Rating Breakdown horizontal bar chart
- 7-Day Feedback Trend — custom SVG polyline area chart
- Recent Feedback list with full search, filter, sort, and pagination
- Delete individual feedback with confirmation prompt
- Responsive on all screen sizes

### Backend APIs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/feedback` | Public | Submit feedback |
| `GET` | `/api/feedback` | Admin JWT | List feedback (search/filter/sort/page) |
| `DELETE` | `/api/feedback/:id` | Admin JWT | Delete feedback |
| `GET` | `/api/analytics` | Admin JWT | Dashboard analytics aggregations |
| `POST` | `/api/auth/register` | Public | Register admin user |
| `POST` | `/api/auth/login` | Public | Login admin user |
| `GET` | `/health` | Public | Server health check |

---

## 🛠 Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| Backend   | Node.js + Express 5 + TypeScript |
| Database  | MongoDB (Mongoose ODM) |
| Auth      | JWT (jsonwebtoken + bcryptjs) |
| Charts    | Pure custom SVG (zero chart lib dependency) |
| Icons     | Lucide React |
| Testing   | Jest + ts-jest + Supertest |
| Deploy    | Vercel (frontend) + Render (backend) |

---

## 📁 Folder Structure

```
Acowale/
│
├── client/                  # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx        # Navigation + mode badge
│   │   │   ├── FeedbackForm.tsx  # User feedback submission form
│   │   │   ├── AuthModal.tsx     # Admin login/register
│   │   │   └── Dashboard.tsx     # Analytics + list view
│   │   ├── utils/
│   │   │   └── api.ts            # API calls + Sandbox Mode
│   │   ├── types.ts              # TypeScript interfaces
│   │   ├── App.tsx               # Root component
│   │   └── main.tsx
│   ├── .env
│   ├── .env.example
│   └── vite.config.ts
│
├── server/                  # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts             # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── feedbackController.ts
│   │   │   └── analyticsController.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts           # JWT protect middleware
│   │   │   ├── validate.ts       # Input validation
│   │   │   ├── rateLimiter.ts    # express-rate-limit
│   │   │   ├── errorHandler.ts   # Centralised error handling
│   │   │   └── requestLogger.ts  # Request timing logger
│   │   ├── models/
│   │   │   ├── Feedback.ts
│   │   │   └── User.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── feedbackRoutes.ts
│   │   │   └── analyticsRoutes.ts
│   │   ├── utils/
│   │   │   ├── logger.ts          # Custom console logger
│   │   │   └── appError.ts        # Operational error class
│   │   ├── tests/
│   │   │   └── feedback.test.ts   # Unit tests (Jest + Supertest)
│   │   ├── app.ts                 # Express app setup
│   │   └── server.ts              # Server entry point
│   ├── .env
│   ├── .env.example
│   ├── tsconfig.json
│   ├── jest.config.js
│   └── package.json
│
├── vercel.json
├── README.md
├── DECISIONS.md
└── TEACH_US.md
```

---

## 🏃 Running Locally

### Prerequisites
- Node.js v18+
- MongoDB (local instance or Atlas URI)

### 1. Clone & Install

```bash
# Backend
cd server
npm install
cp .env.example .env   # fill in your MONGODB_URI and JWT_SECRET

# Frontend
cd ../client
npm install
cp .env.example .env   # set VITE_API_URL to http://localhost:5000/api
```

### 2. Run Backend
```bash
cd server
npm run dev
```

### 3. Run Frontend
```bash
cd client
npm run dev
```

Frontend runs at → http://localhost:5173  
Backend runs at → http://localhost:5000  

---

## ✅ Running Tests

```bash
cd server
npm run test
```

Tests: 5 passing — health check, feedback submission, validation error handling.

---

## 🌐 Deployment

### Frontend (Vercel)
1. Push project to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Set **Root Directory** to `client`
4. Add environment variable: `VITE_API_URL=https://your-render-url.onrender.com/api`
5. Deploy

### Backend (Render)
1. Go to [render.com](https://render.com) → New Web Service
2. Set **Root Directory** to `server`
3. Build command: `npm install && npm run build`
4. Start command: `node dist/server.js`
5. Add environment variables from `.env.example`

---

## 🔒 Environment Variables

### Backend (`server/.env`)
```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=production
FRONTEND_URL=https://your-vercel-url.vercel.app
```

### Frontend (`client/.env`)
```
VITE_API_URL=https://your-render-url.onrender.com/api
```
