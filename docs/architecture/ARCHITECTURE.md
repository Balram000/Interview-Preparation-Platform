# InterviewAI Pro — System Architecture

## High-Level Topology

```
Browser (React 18 + Tailwind CSS + Recharts)
   │
   ▼  HTTP / JSON (/api/v1/*)
Nginx Reverse Proxy (client/nginx.conf)
   │
   ▼  Express.js REST API (server/app.js)
   ├── Auth & RBAC Middleware (JWT + bcrypt + rate limiting + express-validator)
   ├── Domain Controllers (Auth, Interviews, Questions, Evaluation, Resume, Coding, HR, StudyPlan, Analytics, Admin)
   ├── AI Service (Groq primary -> OpenAI fallback, strict JSON extraction, explicit error reporting)
   ├── ML Service (In-process TF-IDF + Cosine Similarity, 1D K-means clustering, Logistic Regression readiness)
   └── Mongoose ODM
         │
         ▼
      MongoDB (User, Interview, Question, Answer, Resume, StudyPlan, Progress, Assessment, Performance)
```

## Key Architectural Decisions

1. **In-Process ML Engine (`server/services/mlService.js`):**
   - **TF-IDF + Cosine Similarity:** Tokenizes candidate answers and reference text, builds corpus IDF weights, and scores semantic overlap without calling external Python microservices.
   - **K-means Clustering:** Separates practiced topics into weak and strong clusters (`k = 2`) to feed Study Plan generation and Dashboard recommendations.
   - **Logistic Regression Readiness:** Trains L2-regularized binary logistic regression on the candidate's historical completed interviews (`>= 3` samples required; otherwise reports `insufficient-history` baseline with explicit confidence and limitations).
2. **Honest AI Provider Handling (`server/services/aiProvider.js` & `aiService.js`):**
   - Uses Groq (`llama-3.1-8b-instant`) as primary and OpenAI (`gpt-4o-mini`) as configurable fallback.
   - Never fabricates AI evaluation scores when an enabled AI provider fails (`502` returned so the client can retry).
   - Uses deterministic TF-IDF ML evaluation only when no LLM API key is configured.
3. **Safe Code Analysis (`server/controllers/codingController.js`):**
   - Never executes untrusted user code on the Node.js application server. Performs static + AI complexity and test-case trace analysis instead.
4. **Secure In-Memory PDF Parsing (`server/routes/resume.js` & `resumeController.js`):**
   - Uses `multer.memoryStorage()` with strict `.pdf` extension + MIME type validation and 5MB cap; parses buffers via `pdf-parse` without writing uploaded files to public web directories.
