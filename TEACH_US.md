# TEACH_US.md — Architecture Walkthrough

## How This Application Works

---

## 1. System Overview

```
[Browser] ──► React Frontend (Vite + Tailwind) ──► Express Backend (Node.js)
                   │                                        │
               LocalStorage                           MongoDB Atlas
             (Sandbox Mode)                          (Live Mode DB)
```

The frontend detects if the backend is running. If yes → live API mode. If no → **Sandbox Mode** using LocalStorage with 10 pre-seeded feedbacks.

---

## 2. Frontend Architecture

### Components Tree
```
App.tsx (root state + routing)
├── Header.tsx          — Tab navigation, sandbox badge, auth controls
├── FeedbackForm.tsx    — Public feedback submission form  
├── AuthModal.tsx       — Admin login / register panel
└── Dashboard.tsx       — Protected analytics + feedback list view
    ├── Stat Cards      (4 summary metrics)
    ├── SVG Donut Chart (category distribution)
    ├── SVG Bar Chart   (rating breakdown)
    ├── SVG Line Chart  (7-day trend)
    └── Feedback Table  (search, filter, sort, paginate, delete)
```

### State Flow
```
App.tsx manages:
  - isSandbox: boolean         (set once on mount by health probe)
  - adminToken: string | null  (persisted in localStorage)
  - adminName: string | null   (displayed in header)
  - feedbacks: Feedback[]      (fetched on dashboard mount)
  - analytics: AnalyticsData   (fetched on dashboard mount)
  - params: query filters      (drive re-fetches via useEffect)
```

### API Module (utils/api.ts)
All HTTP calls are centralised in a single module. The module:
1. Tries to reach `GET /health` with a 1.2s timeout
2. Sets `isSandboxMode = true/false` accordingly
3. Wraps every function to redirect to LocalStorage if sandbox is active

This means **the same API call functions work in both modes** — the component layer never knows the difference.

---

## 3. Backend Architecture

### Request Lifecycle
```
Incoming HTTP Request
  └─► CORS middleware
  └─► express.json() parser
  └─► requestLogger (timing start)
  └─► Rate Limiter (IP-based)
  └─► Route Handler
        └─► Validation Middleware (validateFeedback / validateLogin)
        └─► Auth Middleware (protect — JWT verify)
        └─► Controller (business logic + DB query)
              └─► Mongoose Model (MongoDB)
  └─► Response sent
  └─► requestLogger logs method + status + time
  └─► errorHandler (if next(err) called)
        └─► Normalises error type
        └─► Returns structured { status, message } JSON
```

### Controller Pattern
Each controller is an async function that:
1. Reads from `req.body` or `req.params` or `req.query`
2. Calls a Mongoose method
3. Sends `res.json()` on success
4. Calls `next(error)` on failure — never `res.status(500).send()`

### Analytics Pipeline (MongoDB Aggregation)
The `/api/analytics` endpoint runs **three parallel aggregation pipelines**:
```js
// 1. Overall stats
$group({ _id: null, avgRating: { $avg: '$rating' }, total: { $sum: 1 } })

// 2. Category distribution
$group({ _id: '$category', count: { $sum: 1 } })

// 3. Rating distribution
$group({ _id: '$rating', count: { $sum: 1 } })

// 4. Daily trend (last 7 days)
$match({ createdAt: { $gte: sevenDaysAgo } })
$group({ _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } })
```

---

## 4. Authentication Flow

```
1. Admin registers → POST /api/auth/register
   - Validate name/email/password
   - Hash password with bcrypt (10 rounds)
   - Save User document in MongoDB
   - Return JWT token (7d expiry)

2. Admin logs in → POST /api/auth/login
   - Find user by email (with password field selected)
   - Compare plain password vs stored hash via bcrypt.compare()
   - Return JWT token

3. Admin accesses dashboard
   - FE: stores token in localStorage
   - FE: sends Authorization: Bearer <token> header on all protected requests
   - BE: protect middleware extracts + verifies JWT
   - BE: loads user from DB by decoded id
   - BE: attaches user to req.user → passes to controller
```

---

## 5. Custom SVG Charts — No External Library

All charts are **hand-coded SVG** rendered in React JSX. Key techniques:

### Donut Chart
- Uses `<circle>` with `strokeDasharray` and `strokeDashoffset` to draw arc segments
- Calculates each segment's stroke length: `(count / total) * circumference`
- Accumulates offset per segment to position them sequentially around the ring

### Rating Bar Chart
- Calculates width percentage: `(count / maxCount) * 100`
- Uses Tailwind transition for animated bar fill on mount

### 7-Day Trend Line
- Maps each data point `{date, count}` to `{x, y}` pixel coordinates
- `x = index * (svgWidth / (points - 1))` for even horizontal spacing
- `y = svgHeight - (count/maxCount) * usableHeight` (inverted for SVG coordinate system)
- `<polyline>` draws the line; `<polygon>` fills the area below with gradient

---

## 6. Sandbox Mode — How It Works

When the backend is offline:
```
detectSandbox() → fetch('/health') times out after 1.2s
→ isSandboxMode = true

submitFeedback() → creates object in localStorage['acowale_feedbacks']
getFeedbacks()   → reads + filters + sorts + paginates localStorage array in-memory  
getAnalytics()   → computes all distributions fresh from localStorage array
deleteFeedback() → removes item from localStorage array
loginUser()      → returns mock JWT token, stores in localStorage
```

The sandbox is seeded with **10 realistic feedback entries** covering all categories (bug, feature_request, billing, other) and all star ratings (1–5), giving a representative dataset on first load.

---

## 7. Deployment Architecture

```
GitHub
  ├── /client  → Vercel (auto-builds on push to main)
  │              CDN-serves static assets globally
  │              VITE_API_URL env var points to Render
  │
  └── /server  → Render (Node.js web service)
                 npm run build → node dist/server.js
                 MONGODB_URI, JWT_SECRET set as env vars in dashboard
```

**Zero downtime**: Vercel and Render both support rolling deploys. No manual server management needed.

---

## 8. Security Layers

| Threat | Mitigation |
|--------|-----------|
| Password theft | bcrypt hashing (10 rounds) |
| Token forgery | JWT HS256 signed with secret key |
| Brute force login | Rate limit 15 req / 15 min per IP |
| Feedback spam | Rate limit 30 req / 15 min per IP |
| Invalid input | Server-side validation middleware before DB |
| Mongo injection | Mongoose typed schema rejects unexpected fields |
| CORS exploits | Origin whitelist from FRONTEND_URL env var |
| Stack exposure | Error stack only included in `NODE_ENV=development` responses |
