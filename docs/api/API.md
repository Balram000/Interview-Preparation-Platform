# InterviewAI Pro — REST API Reference (`/api/v1`)

> All `/api/v1/*` routes are also mirrored at `/api/*` for backward compatibility. Protected endpoints require `Authorization: Bearer <jwt>`.

## Health
- `GET /api/v1/health` — Returns service, MongoDB connection state, and AI provider enablement status.

## Auth (`/api/v1/auth`) & Users (`/api/v1/users`)
- `POST /api/v1/auth/register` — Register user (`name`, `email`, `password`, optional `targetRole`, `experienceLevel`).
- `POST /api/v1/auth/login` — Authenticate and return JWT + serialized user.
- `POST /api/v1/auth/logout` — Protected logout acknowledgement.
- `POST /api/v1/auth/forgot-password` — Generate password reset token (15-min expiry).
- `POST /api/v1/auth/reset-password/:token` — Reset password using token.
- `GET /api/v1/auth/me` & `GET /api/v1/users/profile` — Fetch current user.
- `PUT /api/v1/auth/profile` & `PUT /api/v1/users/profile` — Update `name`, `targetRole`, `experienceLevel`, `bio`.
- `PUT /api/v1/auth/password` — Change password (`currentPassword`, `newPassword`).
- `DELETE /api/v1/auth/account` — Delete current user account.

## Mock Interviews (`/api/v1/interviews`) & Evaluation (`/api/v1/evaluation`)
- `POST /api/v1/interviews` — Create mock session (`role`, `category`, `experienceLevel`, `difficulty`, `mode`, `questionCount`, `requestedDuration`, `useAI`).
- `PUT /api/v1/interviews/:id/start` — Transition interview to `in_progress`.
- `PUT /api/v1/interviews/:id/questions/:questionId` — Submit answer and receive 6-dimension evaluation (`technicalAccuracy`, `conceptualUnderstanding`, `relevance`, `completeness`, `communication`, `problemSolving`).
- `PUT /api/v1/interviews/:id/complete` — Finalize interview, calculate overall score, and update `Performance`.
- `GET /api/v1/interviews` & `GET /api/v1/interviews/:id` — Paginated history & detailed report.
- `POST /api/v1/evaluation/answer` & `GET /api/v1/evaluation/history` — Standalone answer evaluation & history.

## Technical Question Bank (`/api/v1/questions`)
- `GET /api/v1/questions` — Filterable/paginated questions (`category`, `difficulty`, `type`, `search`, `page`, `limit`).
- `GET /api/v1/questions/categories` — Protected overview across 14 technical categories with user progress.
- `POST /api/v1/questions/:id/complete` — Toggle question completion in `Progress`.
- `POST /api/v1/questions/practice-submit` — Submit technical practice answer and persist score.
- `POST /api/v1/questions`, `PUT /api/v1/questions/:id`, `DELETE /api/v1/questions/:id` — Admin-only question management.

## HR Interview (`/api/v1/hr`)
- `GET /api/v1/hr/questions` — List all 10 HR & behavioral themes (protected).
- `GET /api/v1/hr/practice?count=5` — Randomized practice set (protected).
- `POST /api/v1/hr/evaluate` — Evaluate answer on clarity, relevance, structure, communication; persists to `Assessment`.

## Resume Analyzer (`/api/v1/resume`)
- `POST /api/v1/resume/analyze` — Accepts `multipart/form-data` (`resume` PDF <= 5MB) or JSON (`resumeText`, `targetRole`, `jobDescription`). Returns extracted profile, ATS/completeness/JD match scores, suggestions, and project interview questions.
- `GET /api/v1/resume/history`, `GET /api/v1/resume/:id`, `DELETE /api/v1/resume/:id` — User-owned saved resume analyses.

## Coding Practice & Analysis (`/api/v1/coding`)
- `GET /api/v1/coding` — List Java/JavaScript DSA problems (`difficulty`).
- `POST /api/v1/coding/analyze` (or `/submit`) — Static/AI complexity & edge-case analysis (no server-side code execution).
- `GET /api/v1/coding/history` — User's saved coding analysis submissions.

## Study Plans (`/api/v1/study-plans`)
- `POST /api/v1/study-plans` — Generate personalized daily plan (`targetRole`, `durationDays`, `dailyHours`, `skillLevel`).
- `GET /api/v1/study-plans` — Get active plan, weekly progress, and streak.
- `PATCH /api/v1/study-plans/:planId/tasks/:taskId` — Toggle task completion and update streak.

## Analytics (`/api/v1/analytics`) & ML (`/api/v1/ml`)
- `GET /api/v1/analytics/overview` — Full DB-backed dashboard & performance analytics payload.
- `POST /api/v1/ml/score-answer` (`/score`) — TF-IDF + Cosine Similarity scoring.
- `POST /api/v1/ml/resume-match` (`/match-resume`) — Skill-matrix + TF-IDF JD similarity.
- `GET /api/v1/ml/readiness` — Logistic Regression readiness prediction with confidence & limitations.
- `GET /api/v1/ml/recommendations` — K-means weak/strong clusters & adaptive difficulty.
- `GET /api/v1/ml/study-plan` — Ephemeral ML-seeded study schedule.

## Admin (`/api/v1/admin`) — Role `admin` required
- `GET /api/v1/admin/stats` — Platform counts, category stats, DB & AI provider health.
- `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id`, `DELETE /api/v1/admin/users/:id` — Paginated user moderation.
- `GET /api/v1/admin/questions` — Paginated question management.
