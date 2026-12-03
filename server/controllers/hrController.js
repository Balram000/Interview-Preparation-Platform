const aiService = require('../services/aiService');
const aiProvider = require('../services/aiProvider');
const mlService = require('../services/mlService');
const Assessment = require('../models/Assessment');
const asyncHandler = require('../utils/asyncHandler');
const { AppError } = require('../middlewares/errorHandler');

const hrQuestions = [
  {
    id: 1,
    question: 'Tell me about yourself.',
    category: 'Introduction',
    tips: ['Structure as Present -> Past -> Future', 'Highlight 2 measurable technical achievements'],
    sampleAnswer: 'I am a software engineer focused on full-stack JavaScript and backend APIs. Recently I built an interview prep service using React, Node.js, and MongoDB that reduced API latency by 35%. I am excited to bring this product mindset to your engineering team.',
    followUpQuestions: ['What motivated your move into this specialization?', 'Which project are you proudest of and why?'],
    expectedKeywords: ['experience', 'project', 'skills', 'role', 'impact'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 2,
    question: 'What are your greatest strengths and weaknesses?',
    category: 'Self-Assessment',
    tips: ['Pair each strength with evidence', 'Pick a real weakness and show concrete steps you take to manage it'],
    sampleAnswer: 'My strength is debugging complex distributed issues methodically using logs and reproducible tests. A weakness I worked on is over-polishing early prototypes; I now set strict timeboxes and ship MVPs before iterating.',
    followUpQuestions: ['How have peers recognized that strength?', 'How do you measure progress on your weakness?'],
    expectedKeywords: ['strength', 'weakness', 'example', 'improve', 'team'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 3,
    question: 'Why should we hire you?',
    category: 'Motivation',
    tips: ['Connect your skills directly to the role requirements', 'Show ownership and speed of learning'],
    sampleAnswer: 'You need someone who can ship reliable MERN features quickly and maintain clean tests. Across my internships and personal projects, I have delivered end-to-end APIs, automated CI tests, and collaborated closely with designers.',
    followUpQuestions: ['What would your first 30 days look like here?'],
    expectedKeywords: ['value', 'skills', 'company', 'deliver', 'experience'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 4,
    question: 'Where do you see yourself in 3 to 5 years, and what are your career goals?',
    category: 'Career Goals',
    tips: ['Align personal growth with technical depth and team impact', 'Show commitment without sounding rigid'],
    sampleAnswer: 'Over the next 3-5 years, I aim to grow into a senior engineer who owns core backend architecture, mentors junior developers, and drives reliability standards across products.',
    followUpQuestions: ['What skills do you want to develop in the next year?'],
    expectedKeywords: ['growth', 'senior', 'impact', 'learning', 'leadership'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 5,
    question: 'Describe a time you worked effectively in a team to deliver a challenging goal.',
    category: 'Teamwork',
    tips: ['Use the STAR format (Situation, Task, Action, Result)', 'Focus on your specific contribution and communication'],
    sampleAnswer: 'During our capstone launch, frontend and backend timelines slipped. I organized daily 10-minute API contract syncs and wrote OpenAPI mocks so frontend could proceed in parallel, helping us ship two days ahead of deadline.',
    followUpQuestions: ['How did you handle differing opinions on technical decisions?'],
    expectedKeywords: ['team', 'collaborated', 'situation', 'action', 'result'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 6,
    question: 'Tell me about a time you demonstrated leadership without formal authority.',
    category: 'Leadership',
    tips: ['Highlight initiative, alignment, and mentoring', 'Quantify the team outcome'],
    sampleAnswer: 'Noticeable regressions were slipping into main due to missing tests. I introduced a lightweight Jest test template and ran a 30-minute walkthrough for teammates, raising coverage and cutting bug reports in half.',
    followUpQuestions: ['How did you get buy-in from skeptical teammates?'],
    expectedKeywords: ['initiative', 'ownership', 'team', 'result', 'mentor'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 7,
    question: 'How have you resolved a conflict or disagreement with a teammate or manager?',
    category: 'Conflict Resolution',
    tips: ['Stay objective and respectful', 'Focus on data, shared goals, and compromise'],
    sampleAnswer: 'A teammate preferred polling while I advocated WebSockets for live updates. I suggested prototyping both under realistic load; benchmarks showed SSE/WebSockets cut server load by 60%, and we aligned around the data.',
    followUpQuestions: ['What would you do differently next time?'],
    expectedKeywords: ['disagreement', 'listen', 'data', 'solution', 'compromise'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 8,
    question: 'Walk me through your most impactful technical project and the trade-offs you made.',
    category: 'Project Explanation',
    tips: ['Cover problem, architecture, your ownership, challenges, and metrics'],
    sampleAnswer: 'I built an AI interview prep platform with React, Express, MongoDB, and Groq/OpenAI fallback. To keep evaluations reliable without an external Python microservice, I implemented in-process TF-IDF and Logistic Regression models with strict unit tests.',
    followUpQuestions: ['If you rebuilt it today, what would you change?'],
    expectedKeywords: ['architecture', 'trade-off', 'challenge', 'impact', 'database'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 9,
    question: 'What are your salary expectations for this role?',
    category: 'Salary Expectations',
    tips: ['Anchor on market range and total compensation', 'Express flexibility pending full role scope'],
    sampleAnswer: 'Based on my full-stack skills, projects, and market benchmarks for this location and level, I am targeting a competitive package in line with your band, and I am open to discussing total compensation once we align on role scope.',
    followUpQuestions: ['What factors besides base salary matter most to you?'],
    expectedKeywords: ['market', 'range', 'flexible', 'compensation', 'value'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  },
  {
    id: 10,
    question: 'Why do you want to join this company specifically?',
    category: 'Company Specific',
    tips: ['Reference a real product, engineering challenge, or company value', 'Connect it to your background'],
    sampleAnswer: 'I admire your engineering focus on developer tooling and low-latency APIs. Having built full-stack developer workflows myself, I want to contribute to products that directly improve how engineers ship software.',
    followUpQuestions: ['Which of our products or engineering decisions stands out to you?'],
    expectedKeywords: ['company', 'product', 'mission', 'engineering', 'fit'],
    evaluationCriteria: ['clarity', 'relevance', 'structure', 'communication']
  }
];

exports.getHRQuestions = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filtered = category
    ? hrQuestions.filter((q) => q.category.toLowerCase() === String(category).toLowerCase())
    : hrQuestions;

  res.status(200).json({
    success: true,
    count: filtered.length,
    questions: filtered
  });
});

exports.getPracticeQuestions = asyncHandler(async (req, res) => {
  const count = Math.min(hrQuestions.length, Math.max(1, parseInt(req.query.count, 10) || 5));
  const shuffled = [...hrQuestions].sort(() => 0.5 - Math.random());

  res.status(200).json({
    success: true,
    questions: shuffled.slice(0, count)
  });
});

exports.evaluateAnswer = asyncHandler(async (req, res) => {
  const { questionId, answer } = req.body;

  if (!answer || !String(answer).trim()) {
    return res.status(400).json({ success: false, message: 'Answer is required' });
  }

  const question = hrQuestions.find((q) => q.id === parseInt(questionId, 10));
  if (!question) {
    return res.status(404).json({ success: false, message: 'HR question not found' });
  }

  const trimmed = String(answer).trim();
  let evaluation;

  if (aiProvider.isEnabled()) {
    const systemPrompt = `You are a senior HR interviewer evaluating a candidate response on clarity, relevance, STAR structure, and communication.
Return valid JSON only:
{
  "score": 80,
  "clarity": 82,
  "relevance": 85,
  "structure": 75,
  "communication": 80,
  "feedback": ["specific point 1", "specific point 2"],
  "tips": ["improvement tip 1", "improvement tip 2"],
  "followUpQuestions": ["follow up question"]
}`;

    const prompt = `Question (${question.category}): "${question.question}"
Candidate Answer: "${trimmed}"`;

    let raw;
    try {
      raw = await aiService.generateAIResponse(prompt, systemPrompt, []);
    } catch (err) {
      throw new AppError(`AI HR evaluation failed: ${err.message}`, 502);
    }

    let parsed;
    try {
      parsed = aiService.extractJson(raw);
    } catch {
      throw new AppError('AI HR evaluator returned malformed JSON. Please retry.', 502);
    }

    evaluation = {
      score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
      clarity: Math.max(0, Math.min(100, Math.round(Number(parsed.clarity) || Number(parsed.score) || 0))),
      relevance: Math.max(0, Math.min(100, Math.round(Number(parsed.relevance) || Number(parsed.score) || 0))),
      structure: Math.max(0, Math.min(100, Math.round(Number(parsed.structure) || Number(parsed.score) || 0))),
      communication: Math.max(0, Math.min(100, Math.round(Number(parsed.communication) || Number(parsed.score) || 0))),
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
      tips: Array.isArray(parsed.tips) ? parsed.tips : question.tips,
      sampleAnswer: question.sampleAnswer,
      followUpQuestions: Array.isArray(parsed.followUpQuestions) && parsed.followUpQuestions.length > 0
        ? parsed.followUpQuestions
        : question.followUpQuestions,
      provider: 'ai'
    };
  } else {
    const mlEval = mlService.scoreAnswer(trimmed, question.sampleAnswer, question.expectedKeywords);
    const hasStarCue = /\b(situation|task|action|result|when i|because|achieved|reduced|improved|\d+%)\b/i.test(trimmed);
    const structure = Math.min(100, mlEval.completeness + (hasStarCue ? 20 : 0));

    evaluation = {
      score: mlEval.score,
      clarity: mlEval.communication,
      relevance: mlEval.relevance,
      structure,
      communication: mlEval.communication,
      feedback: [
        ...mlEval.strengths,
        ...(hasStarCue ? ['Included concrete STAR-style outcomes or context'] : ['Add a specific STAR example (Situation, Task, Action, Result)'])
      ],
      tips: mlEval.suggestions.length > 0 ? mlEval.suggestions : question.tips,
      sampleAnswer: question.sampleAnswer,
      followUpQuestions: question.followUpQuestions,
      provider: 'ml-tfidf-cosine'
    };
  }

  await Assessment.create({
    user: req.user.id,
    type: 'hr_practice',
    category: question.category,
    difficulty: 'Intermediate',
    title: question.question,
    promptOrQuestion: question.question,
    submissionText: trimmed,
    score: evaluation.score,
    feedback: evaluation
  });

  res.status(200).json({
    success: true,
    evaluation
  });
});
