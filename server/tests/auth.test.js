const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');

jest.mock('../models/User');
const User = require('../models/User');
const authRoutes = require('../routes/auth');
const { protect, authorize } = require('../middlewares/auth');
const { errorHandler } = require('../middlewares/errorHandler');
const config = require('../config/config');

function buildTestApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/v1/auth', authRoutes);
  app.get('/api/v1/protected', protect, (req, res) => {
    res.json({ success: true, userId: req.user._id });
  });
  app.get('/api/v1/admin-only', protect, authorize('admin'), (req, res) => {
    res.json({ success: true });
  });
  app.use(errorHandler);
  return app;
}

describe('Auth routes & middleware', () => {
  const app = buildTestApp();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects invalid registration input with 400 validation errors', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('registers a new user and returns a signed JWT', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'Intermediate',
      role: 'user',
      isActive: true,
      createdAt: new Date()
    });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'password123',
        experienceLevel: 'Intermediate'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('ada@example.com');
  });

  it('rejects unauthenticated requests to protected routes with 401', async () => {
    const res = await request(app).get('/api/v1/protected');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects expired JWT tokens with 401', async () => {
    const expiredToken = jwt.sign(
      { id: '507f1f77bcf86cd799439011' },
      config.jwtSecret,
      { expiresIn: -10 }
    );

    const res = await request(app)
      .get('/api/v1/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/expired/i);
  });

  it('rejects tokens when user no longer exists in DB', async () => {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, config.jwtSecret, { expiresIn: '1h' });
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

    const res = await request(app)
      .get('/api/v1/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(401);
  });

  it('enforces role-based authorization on admin routes', async () => {
    const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, config.jwtSecret, { expiresIn: '1h' });
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        role: 'user',
        isActive: true
      })
    });

    const res = await request(app)
      .get('/api/v1/admin-only')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('supports forgot-password and reset-password flow', async () => {
    const mockUser = {
      _id: '507f1f77bcf86cd799439011',
      email: 'ada@example.com',
      name: 'Ada',
      role: 'user',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'Beginner',
      createPasswordResetToken: jest.fn().mockReturnValue('plain-reset-token'),
      save: jest.fn().mockResolvedValue(true)
    };
    User.findOne.mockResolvedValue(mockUser);

    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'ada@example.com' });

    expect(forgotRes.statusCode).toBe(200);
    expect(forgotRes.body.resetToken).toBe('plain-reset-token');

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser)
    });

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password/plain-reset-token')
      .send({ password: 'newPassword123' });

    expect(resetRes.statusCode).toBe(200);
    expect(resetRes.body.token).toBeTruthy();
  });
});
