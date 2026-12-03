const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const config = require('./config/config');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const interviewRoutes = require('./routes/interview');
const questionRoutes = require('./routes/question');
const performanceRoutes = require('./routes/performance');
const adminRoutes = require('./routes/admin');
const resumeRoutes = require('./routes/resume');
const codingRoutes = require('./routes/coding');
const hrRoutes = require('./routes/hr');
const mlRoutes = require('./routes/ml');
const aiRoutes = require('./routes/ai');
const evaluationRoutes = require('./routes/evaluation');
const studyPlanRoutes = require('./routes/studyPlan');
const analyticsRoutes = require('./routes/analytics');
const aiProvider = require('./services/aiProvider');

// Initialize Express app
const app = express();

// Request logging middleware
if (config.nodeEnv !== 'test') {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const log = `${req.method} ${req.path} ${res.statusCode} - ${duration}ms`;
      if (res.statusCode >= 400) {
        console.error(`✗ ${log}`);
      } else {
        console.log(`✓ ${log}`);
      }
    });
    next();
  });
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.nodeEnv === 'test' ? 1000 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later'
  }
});
app.use('/api', limiter);

// CORS configuration (CLIENT_URL accepts a comma-separated list of origins)
const allowedOrigins = config.clientUrl.split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

function mountApiRoutes(prefix) {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/users`, userRoutes);
  app.use(`${prefix}/interviews`, interviewRoutes);
  app.use(`${prefix}/questions`, questionRoutes);
  app.use(`${prefix}/performance`, performanceRoutes);
  app.use(`${prefix}/admin`, adminRoutes);
  app.use(`${prefix}/resume`, resumeRoutes);
  app.use(`${prefix}/coding`, codingRoutes);
  app.use(`${prefix}/hr`, hrRoutes);
  app.use(`${prefix}/ml`, mlRoutes);
  app.use(`${prefix}/ai`, aiRoutes);
  app.use(`${prefix}/evaluation`, evaluationRoutes);
  app.use(`${prefix}/study-plans`, studyPlanRoutes);
  app.use(`${prefix}/analytics`, analyticsRoutes);
}

// Versioned REST API (primary) and backward-compatible /api mount
mountApiRoutes('/api/v1');
mountApiRoutes('/api');

// Health check endpoints
const healthHandler = (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    success: true,
    status: 'ok',
    service: 'InterviewAI Pro API',
    env: config.nodeEnv,
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    aiEnabled: aiProvider.isEnabled(),
    timestamp: new Date().toISOString()
  });
};

app.get('/api/v1/health', healthHandler);
app.get('/api/health', healthHandler);

// Serve the built client from the API process in production, when present
const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
const hasClientBuild = fs.existsSync(path.join(clientBuildPath, 'index.html'));

if (!hasClientBuild) {
  app.get('/', (req, res) => res.json({ success: true, message: 'InterviewAI Pro API running' }));
}

if (hasClientBuild) {
  app.use(express.static(clientBuildPath));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

// Unmatched API routes & centralized error handling
app.use('/api', notFoundHandler);
app.use(errorHandler);

module.exports = app;
