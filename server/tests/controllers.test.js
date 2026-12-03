jest.mock('../models/Interview');
jest.mock('../models/Question');
jest.mock('../models/Answer');
jest.mock('../models/Performance');
jest.mock('../models/Assessment');
jest.mock('../models/Resume');
jest.mock('../models/User');
jest.mock('../models/Progress');
jest.mock('../models/StudyPlan');
jest.mock('../services/aiProvider', () => ({
  isEnabled: jest.fn(() => false),
  getStatus: jest.fn(() => ({ enabled: false, primary: { configured: false }, fallback: { configured: false } })),
  complete: jest.fn()
}));

const Interview = require('../models/Interview');
const Performance = require('../models/Performance');
const Assessment = require('../models/Assessment');
const Resume = require('../models/Resume');
const Question = require('../models/Question');
const Progress = require('../models/Progress');
const StudyPlan = require('../models/StudyPlan');
const aiProvider = require('../services/aiProvider');
const aiService = require('../services/aiService');
const interviewController = require('../controllers/interviewController');
const codingController = require('../controllers/codingController');
const hrController = require('../controllers/hrController');
const resumeController = require('../controllers/resumeController');
const mlController = require('../controllers/mlController');
const adminController = require('../controllers/adminController');
const analyticsController = require('../controllers/analyticsController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('Controller Integration & Error-State Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    aiProvider.isEnabled.mockReturnValue(false);
  });

  it('prevents submitting answers to another user interview (403)', async () => {
    Interview.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue({
        _id: 'int1',
        user: 'other-user-id',
        status: 'in_progress',
        questions: []
      })
    });

    const req = {
      params: { id: 'int1', questionId: 'q1' },
      body: { answer: 'My answer' },
      user: { id: 'user-1' }
    };
    const res = mockRes();
    const next = jest.fn();

    await interviewController.submitAnswer(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  it('does not fabricate evaluation results when enabled AI provider fails', async () => {
    aiProvider.isEnabled.mockReturnValue(true);
    aiProvider.complete.mockRejectedValue(new Error('Upstream Groq 429 rate limit'));

    await expect(
      aiService.evaluateAnswer('What is closure?', 'A function with outer scope.', ['closure'])
    ).rejects.toMatchObject({
      statusCode: 502
    });
  });

  it('produces deterministic static coding analysis (no random pass/fail) and saves Assessment', async () => {
    Assessment.create.mockResolvedValue({ _id: 'assess-1' });
    const req = {
      user: { id: 'user-1' },
      body: {
        questionId: 1,
        language: 'javascript',
        code: 'function twoSum(nums, target) { const seen = new Map(); for (let i = 0; i < nums.length; i++) { return [0, 1]; } }'
      }
    };
    const res = mockRes();
    const next = jest.fn();

    await codingController.submitCode(req, res, next);
    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.success).toBe(true);
    expect(payload.analysis.analysisMode).toBe('static-code-analysis');
    expect(payload.analysis.executionDisclaimer).toMatch(/without executing untrusted code/i);
    expect(Assessment.create).toHaveBeenCalledTimes(1);
  });

  it('rejects unsupported coding languages cleanly', async () => {
    const req = {
      user: { id: 'user-1' },
      body: { questionId: 1, language: 'ruby', code: 'def foo; end' }
    };
    const res = mockRes();
    await codingController.submitCode(req, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns all 10 HR interview categories and evaluates HR response', async () => {
    const listRes = mockRes();
    await hrController.getHRQuestions({ query: {} }, listRes, jest.fn());
    expect(listRes.json.mock.calls[0][0].questions).toHaveLength(10);

    Assessment.create.mockResolvedValue({ _id: 'hr-1' });
    const evalRes = mockRes();
    await hrController.evaluateAnswer(
      {
        user: { id: 'user-1' },
        body: {
          questionId: 1,
          answer: 'In my previous full-stack project I built a React and Node.js API that improved response time by 40%.'
        }
      },
      evalRes,
      jest.fn()
    );
    expect(evalRes.status).toHaveBeenCalledWith(200);
    const evalBody = evalRes.json.mock.calls[0][0].evaluation;
    expect(evalBody.sampleAnswer).toBeTruthy();
    expect(Array.isArray(evalBody.followUpQuestions)).toBe(true);
  });

  it('analyzes resume text with JD matching and persists Resume record', async () => {
    Resume.create.mockResolvedValue({ _id: 'res-1' });
    const req = {
      user: { id: 'user-1', targetRole: 'Full Stack Developer' },
      body: {
        targetRole: 'Full Stack Developer',
        resumeText: 'Ada Lovelace\nExperience: Software Engineer building React, Node.js, Express, MongoDB APIs serving 50000 users with 30% lower latency.\nEducation: B.Tech CS\nProjects: Interview Platform\nSkills: JavaScript, React, Node.js, Git',
        jobDescription: 'Looking for Full Stack Developer skilled in React, Node.js, MongoDB, and REST APIs.'
      }
    };
    const res = mockRes();
    await resumeController.analyzeResume(req, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.analysis.atsScore).toBeGreaterThan(0);
    expect(body.analysis.jdMatchScore).toBeGreaterThan(0);
    expect(body.analysis.interviewQuestions.length).toBeGreaterThan(0);
  });

  it('returns study plan from mlController without crashing on readiness object', async () => {
    Performance.find.mockReturnValue({ lean: jest.fn().mockResolvedValue([]) });
    Interview.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue([
            { role: 'Full Stack Developer', difficulty: 'Beginner', totalScore: 70, maxScore: 100 }
          ])
        })
      })
    });

    const req = { user: { id: 'user-1', targetRole: 'Full Stack Developer', experienceLevel: 'Beginner' }, query: { days: '7' } };
    const res = mockRes();
    const next = jest.fn();
    await mlController.getStudyPlan(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.plan).toHaveLength(7);
    expect(body.readiness.score).toBeDefined();
  });

  it('prevents admin from deleting their own account', async () => {
    const req = { params: { id: 'admin-1' }, user: { id: 'admin-1' } };
    const res = mockRes();
    await adminController.deleteUser(req, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns dashboard analytics cleanly for a user with no prior history', async () => {
    Interview.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }) });
    Performance.find.mockReturnValue({ lean: jest.fn().mockResolvedValue([]) });
    Assessment.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }) });
    Progress.find.mockReturnValue({ lean: jest.fn().mockResolvedValue([]) });
    Question.countDocuments.mockResolvedValue(50);
    StudyPlan.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });

    const req = { user: { id: 'user-1', targetRole: 'Full Stack Developer', experienceLevel: 'Beginner' } };
    const res = mockRes();
    const next = jest.fn();

    await analyticsController.getUserAnalytics(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.analytics.summary.totalInterviews).toBe(0);
    expect(body.analytics.weeklyProgress).toHaveLength(7);
  });
});
