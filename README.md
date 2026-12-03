# InterviewAI Pro

A production-oriented, full-stack MERN + AI/ML Interview Preparation Platform for technical, DSA, system design, resume, and HR interview readiness.

## Core Capabilities

- **Authentication & RBAC:** JWT authentication, bcrypt password hashing, forgot/reset password flow, profile management, rate limiting, `express-validator` input checks, and admin role guards.
- **AI Mock Interviews (`/interview`):** Configurable role/track, experience level, difficulty, Text or MCQ mode, question count, duration, 6-dimension evaluation (`technicalAccuracy`, `conceptualUnderstanding`, `relevance`, `completeness`, `communication`, `problemSolving`), missing concepts, suggested improved answers, and final reports.
- **Technical Prep Hub (`/technical-prep`):** 14 categorized tracks (`Java`, `JavaScript`, `React`, `Node.js`, `Express.js`, `MongoDB`, `MySQL`, `DBMS`, `Operating Systems`, `Computer Networks`, `OOP`, `DSA`, `System Design`, `AI/ML`) with Beginner/Intermediate/Advanced filters, explanations, examples, follow-ups, and persistent completion progress.
- **HR & Behavioral Practice (`/hr-interview`):** 10 core HR interview themes evaluated on clarity, relevance, STAR structure, and communication, with sample answers and follow-ups.
- **PDF Resume Analyzer (`/resume-analyzer`):** Secure in-memory PDF parsing (`multer` + `pdf-parse`), ATS/completeness checks, Job Description TF-IDF matching, extracted skills/projects, and project-based interview questions.
- **DSA Coding Analysis (`/coding-round`):** Java and JavaScript DSA problems evaluated via static/AI code & Big-O complexity analysis (never executing untrusted user code on the server) with persistent submission history.
- **In-Process ML Engine (`server/services/mlService.js`):** TF-IDF + Cosine Similarity answer scoring, K-means weak/strong topic clustering, Logistic Regression readiness prediction (with explicit sample-size confidence and limitations), and adaptive difficulty recommendations.
- **Personalized Study Planner (`/study-plan`):** Multi-day schedules tailored to weak topic clusters, daily study hours, weekly assessments, and completion streaks.
- **Analytics Dashboard & Admin Console (`/dashboard`, `/performance`, `/admin`):** Real MongoDB-backed Recharts visualizations, user moderation, question bank CRUD, and AI/DB health monitoring.

## Technology Stack

- **Frontend:** React 18, React Router v7, Tailwind CSS (`#4F46E5` Indigo / `#7C3AED` Violet / `#F8FAFC` Canvas), Lucide Icons, Recharts, Axios
- **Backend:** Node.js, Express.js, JWT, bcryptjs, express-validator, Helmet, express-rate-limit, Multer, pdf-parse
- **Database:** MongoDB & Mongoose (`User`, `Interview`, `Question`, `Answer`, `Resume`, `StudyPlan`, `Progress`, `Assessment`, `Performance`)
- **AI & ML:** Groq API (primary) + OpenAI API (fallback) + in-process JS ML models
- **DevOps:** Docker, Docker Compose, Nginx, GitHub Actions CI, AWS EC2 deployment

## Local Installation

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-interview-prep
JWT_SECRET=your_long_random_secret
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
GROQ_API_KEY=
OPENAI_API_KEY=
```

Seed the curated question bank and optional admin account:
```bash
npm run seed:questions
npm run seed:admin
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000`.

## Running Tests

```bash
# Backend unit, validation, ML & controller tests
cd server
npm test

# Frontend component tests & production bundle
cd client
npm test -- --watchAll=false
npm run build
```

## Documentation

- [System Architecture](docs/architecture/ARCHITECTURE.md)
- [REST API Reference](docs/api/API.md)
- [AWS EC2 + Docker Deployment Guide](docs/deployment/AWS_EC2_DEPLOYMENT.md)

## Docker Compose Quick Start

```bash
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
```

Frontend serves on `http://localhost:8080` via Nginx and proxies `/api/*` to the Express API.
