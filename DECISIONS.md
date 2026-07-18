# DECISIONS.md — Technical Choices & AI Usage

## 1. Tech Stack Decisions

### Frontend: React + TypeScript + Vite + Tailwind CSS v4
- **React 19 + TypeScript**: Industry-standard component model with type safety. Functional components + hooks produce clean, predictable code.
- **Vite**: Chosen over CRA for near-instant HMR, faster cold starts, and better production bundling via Rollup.
- **Tailwind CSS v4**: Utility-first CSS with zero-runtime overhead. v4's `@import "tailwindcss"` approach eliminates separate config files and speeds up build.
- **No chart library**: All analytics charts (Donut, Bar, Line) are hand-coded in SVG. This avoids adding 50–200KB chart library bundles and gives precise visual control.

### Backend: Node.js + Express 5 + TypeScript
- **Express 5** (latest stable): Chosen for its familiar API, vast middleware ecosystem, and async-native error propagation without `try/catch` boilerplate.
- **TypeScript on the server**: Catches type errors at compile time; self-documents DTOs and controller signatures.
- **Mongoose**: Provides schema-level validation, typed models, and aggregation pipelines critical for analytics queries.

### Database: MongoDB Atlas
- **MongoDB** is document-oriented and flexible — ideal for feedback data which can have varying shapes over time.
- **Atlas** offers managed cloud hosting, connection string support, and free tier — ideal for rapid deployment.
- **Mongoose aggregation pipelines** power the analytics endpoint, computing category distributions, rating histograms, and 7-day trends server-side.

### Authentication: JWT + bcryptjs
- **JWT**: Stateless tokens are ideal for REST APIs — no server-side session storage needed.
- **bcryptjs**: Secure password hashing with configurable salt rounds (10 by default).
- The `JWT_SECRET` is mandatory in `.env`; never committed to source control.

### Security
- **express-rate-limit**: Separate rate limiters for auth routes (15 req/15min) and feedback submission (30 req/15min) protect against brute-force and spam.
- Input validation runs in middleware **before** any DB interaction — fail fast.
- CORS is configured explicitly per environment variable.

### Testing: Jest + ts-jest + Supertest
- **Jest** is the most popular Node testing framework — familiar DX and native TypeScript support via `ts-jest`.
- **Supertest** allows end-to-end HTTP-layer testing without starting a live server.
- Mongoose models are mocked in unit tests to avoid requiring an actual DB connection.

### Deployment
- **Vercel** (Frontend): Zero-config static deployment, global CDN, automatic preview URLs on PR.
- **Render** (Backend): Managed Node.js hosting with environment variable support, free SSL, and persistent services.

---

## 2. Architecture Decisions

### Offline Sandbox Mode
The frontend includes an `api.ts` module that auto-detects whether the backend is reachable (1.2s timeout fetch to `/health`). If unreachable, it silently switches to a **LocalStorage-based sandbox** with 10 pre-seeded mock feedback entries. This means:
- The app is fully demonstrable without any backend setup
- Reviewers can explore the dashboard immediately
- All CRUD operations (submit, delete, filter, paginate) work offline

### Centralised Error Handling
A single Express middleware `errorHandler.ts` intercepts all errors — Mongoose cast errors, duplicate key violations, JWT failures, and custom `AppError` instances — and returns structured JSON responses. Controllers only need to call `next(error)`.

### Custom AppError
`AppError extends Error` with `statusCode` and `isOperational` flags. This allows the error handler to distinguish between expected operational errors (e.g. 404, 400, 401) and unexpected server bugs (500).

### Request Logger Middleware
Timing each request with `res.on('finish')` provides lightweight observability without a full APM setup. Logs format: `[INFO] POST /api/feedback Status: 201 - Time: 45ms`.

---

## 3. AI Usage in this Project

This project was built with AI-assisted pair programming (Antigravity / Google DeepMind).

### What AI helped with:
- **Scaffolding**: Generating the initial folder structure, tsconfig, package.json scripts, and Express app setup.
- **Boilerplate reduction**: Writing repetitive middleware, route files, and Mongoose schemas faster.
- **TypeScript fixes**: Resolving `verbatimModuleSyntax` type-only import rules, unused variable prefixing, Express 5 wildcard route breaking changes.
- **Analytics queries**: Crafting MongoDB `$group` aggregation pipelines for category/rating distribution and daily trend.
- **SVG charts**: Generating the mathematical layout for custom Donut, Bar, and Polyline area charts without external libraries.

### What was manually decided/reviewed:
- **Architecture pattern**: Sandbox offline mode — to make the app demonstrable without infrastructure.
- **Chart type choices**: Donut for category (part-of-whole), horizontal bar for rating (ranking), area line for trends (time series).
- **All error messages and UX copy**: Reviewed for tone and clarity.
- **Security posture**: Rate limiter thresholds, CORS policy, password hashing strategy.

> **Principle**: AI was used to accelerate implementation, not to replace engineering judgment. Every file was reviewed line-by-line before being committed.
