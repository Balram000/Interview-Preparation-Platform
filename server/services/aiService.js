const aiProvider = require('./aiProvider');
const mlService = require('./mlService');
const { AppError } = require('../middlewares/errorHandler');

/**
 * Safely parses JSON from LLM outputs that may include markdown fences or preamble text.
 */
function extractJson(rawText) {
  if (typeof rawText !== 'string') {
    throw new Error('AI response is not a string');
  }

  const trimmed = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const arrayStart = trimmed.indexOf('[');
    const arrayEnd = trimmed.lastIndexOf(']');
    const objStart = trimmed.indexOf('{');
    const objEnd = trimmed.lastIndexOf('}');

    if (arrayStart !== -1 && arrayEnd > arrayStart && (objStart === -1 || arrayStart < objStart)) {
      return JSON.parse(trimmed.slice(arrayStart, arrayEnd + 1));
    }
    if (objStart !== -1 && objEnd > objStart) {
      return JSON.parse(trimmed.slice(objStart, objEnd + 1));
    }
    throw new Error('Could not parse JSON from AI response');
  }
}

async function generateAIResponse(prompt, system, conversationHistory = []) {
  if (!aiProvider.isEnabled()) {
    throw new AppError('AI provider is not configured on the server.', 503);
  }

  const historyMessages = Array.isArray(conversationHistory)
    ? conversationHistory
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))
    : [];

  return aiProvider.complete({
    messages: [
      { role: 'system', content: system },
      ...historyMessages,
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    maxTokens: 1500
  });
}

async function generateAIQuestions(role, difficulty, mode, count = 5) {
  if (!aiProvider.isEnabled()) {
    return [];
  }

  const safeCount = Math.min(15, Math.max(1, Number(count) || 5));
  const prompt = `Generate ${safeCount} ${difficulty} level interview questions for a ${role} position in ${mode} format.

For each question, provide:
- question: The actual question text
- type: "${mode === 'MCQ' ? 'MCQ' : 'Text'}"
- options: Array of 4 strings (for MCQ only, empty array for Text)
- correctAnswer: The exact correct option string (for MCQ) or ideal reference answer (for Text)
- explanation: Concise explanation
- example: Practical example or snippet (string)
- followUpQuestions: Array of 2 short follow-up questions
- topics: Array of 2-3 relevant topic strings
- expectedKeywords: Array of 3-5 keywords expected in a strong answer

Return strictly as a valid JSON array.`;

  try {
    const response = await aiProvider.complete({
      system: 'You are an expert technical interviewer. Respond with valid JSON array only, without markdown wrappers.',
      prompt,
      temperature: 0.6,
      maxTokens: 2500
    });

    const parsed = extractJson(response);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('AI question generation error:', error.message);
    return [];
  }
}

function clampMetric(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

/**
 * Evaluates an interview answer using the configured AI provider across 6 dimensions.
 * Never fabricates evaluation results when an enabled AI provider fails.
 */
async function evaluateAnswer(questionText, answer, expectedKeywords = [], referenceAnswer = '', options = {}) {
  const { allowMlWhenUnconfigured = true } = options;

  if (!aiProvider.isEnabled()) {
    if (!allowMlWhenUnconfigured) {
      throw new AppError('AI provider is not configured. Please set GROQ_API_KEY or OPENAI_API_KEY.', 503);
    }
    return mlService.scoreAnswer(answer, referenceAnswer, expectedKeywords);
  }

  const prompt = `Evaluate this interview answer objectively.

Question: ${questionText}
Reference Answer (if available): ${referenceAnswer || 'N/A'}
Expected Keywords: ${(expectedKeywords || []).join(', ') || 'N/A'}
Candidate Answer: ${answer}

Score each dimension from 0 to 100 and return strictly valid JSON in this format:
{
  "score": 78,
  "technicalAccuracy": 80,
  "conceptualUnderstanding": 76,
  "relevance": 85,
  "completeness": 72,
  "communication": 80,
  "problemSolving": 75,
  "strengths": ["strength 1"],
  "weaknesses": ["weakness 1"],
  "missingConcepts": ["concept 1"],
  "suggestedAnswer": "Concise ideal answer...",
  "recommendedTopics": ["topic 1"]
}`;

  let rawResponse;
  try {
    rawResponse = await aiProvider.complete({
      system: 'You are a strict senior technical interviewer. Return valid JSON only.',
      prompt,
      temperature: 0.2,
      maxTokens: 1200
    });
  } catch (error) {
    throw new AppError(`AI evaluation failed: ${error.message}`, 502);
  }

  let parsed;
  try {
    parsed = extractJson(rawResponse);
  } catch (error) {
    throw new AppError('AI provider returned malformed evaluation JSON. Please retry.', 502);
  }

  const mlStats = mlService.scoreAnswer(answer, referenceAnswer, expectedKeywords);
  const technicalAccuracy = clampMetric(parsed.technicalAccuracy ?? parsed.accuracy ?? parsed.score);
  const conceptualUnderstanding = clampMetric(parsed.conceptualUnderstanding ?? parsed.score);
  const relevance = clampMetric(parsed.relevance ?? parsed.score);
  const completeness = clampMetric(parsed.completeness ?? parsed.score);
  const communication = clampMetric(parsed.communication ?? parsed.score);
  const problemSolving = clampMetric(parsed.problemSolving ?? parsed.score);
  const score = clampMetric(
    parsed.score ??
    (technicalAccuracy + conceptualUnderstanding + relevance + completeness + communication + problemSolving) / 6
  );

  return {
    score,
    accuracy: technicalAccuracy,
    technicalAccuracy,
    conceptualUnderstanding,
    relevance,
    completeness,
    communication,
    problemSolving,
    confidence: communication,
    tfidfCosineSimilarity: mlStats.tfidfCosineSimilarity,
    keywordCoverage: mlStats.keywordCoverage,
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
    missingConcepts: Array.isArray(parsed.missingConcepts) ? parsed.missingConcepts : [],
    suggestions: Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0
      ? parsed.weaknesses
      : (Array.isArray(parsed.suggestions) ? parsed.suggestions : []),
    suggestedAnswer: typeof parsed.suggestedAnswer === 'string' ? parsed.suggestedAnswer : (referenceAnswer || ''),
    recommendedTopics: Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : [],
    provider: 'ai'
  };
}

async function generateStudyPlan({ role, weakTopics = [], readiness = {}, days = 7, dailyHours = 2, skillLevel = 'Intermediate' }) {
  if (!aiProvider.isEnabled()) {
    return generateBasicStudyPlan({ role, weakTopics, days, dailyHours, skillLevel });
  }

  const readinessScore = typeof readiness?.score === 'number' ? readiness.score : 50;
  const prompt = `Create a ${days}-day structured interview study plan for a ${skillLevel} ${role} candidate.
Daily available study time: ${dailyHours} hours.
Current readiness score: ${readinessScore}%.
Weak topics to prioritize: ${weakTopics.length > 0 ? weakTopics.join(', ') : 'Core role fundamentals'}.

Return strictly a valid JSON array of daily plans (length ${days}):
[
  {
    "day": 1,
    "title": "Day focus title",
    "topics": ["topic1", "topic2"],
    "tasks": [
      { "title": "Task description", "type": "dsa", "durationMinutes": 45 },
      { "title": "Task description", "type": "technical", "durationMinutes": 45 }
    ],
    "resources": ["Resource name"],
    "isWeeklyAssessment": false
  }
]
Allowed task types: "dsa", "technical", "hr", "mock", "assessment", "revision".`;

  try {
    const response = await aiProvider.complete({
      system: 'You are an expert technical career coach. Return strictly a valid JSON array.',
      prompt,
      temperature: 0.4,
      maxTokens: 2500
    });

    const parsed = extractJson(response);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return generateBasicStudyPlan({ role, weakTopics, days, dailyHours, skillLevel });
  } catch (error) {
    console.error('AI study plan error:', error.message);
    return generateBasicStudyPlan({ role, weakTopics, days, dailyHours, skillLevel });
  }
}

function generateBasicStudyPlan({ role, weakTopics = [], days = 7, dailyHours = 2, skillLevel = 'Intermediate' }) {
  const plan = [];
  const totalMinutes = Math.max(30, Math.round(Number(dailyHours || 2) * 60));
  const fallbackTopics = weakTopics.length > 0
    ? weakTopics
    : [role, 'DSA & Problem Solving', 'System & API Design', 'HR & Behavioral'];

  for (let day = 1; day <= days; day += 1) {
    const topic = fallbackTopics[(day - 1) % fallbackTopics.length];
    const isWeeklyAssessment = day % 7 === 0 || day === days;

    const tasks = isWeeklyAssessment
      ? [
          { title: `Weekly ${role} Mock Interview (${skillLevel})`, type: 'mock', durationMinutes: Math.round(totalMinutes * 0.5) },
          { title: `Weekly Assessment & Weak-Topic Review: ${topic}`, type: 'assessment', durationMinutes: Math.round(totalMinutes * 0.5) }
        ]
      : [
          { title: `Technical Revision: ${topic}`, type: 'technical', durationMinutes: Math.round(totalMinutes * 0.4) },
          { title: `Solve 2 ${skillLevel} DSA Problems`, type: 'dsa', durationMinutes: Math.round(totalMinutes * 0.4) },
          { title: 'Practice 1 HR Behavioral Answer (STAR format)', type: 'hr', durationMinutes: Math.max(15, Math.round(totalMinutes * 0.2)) }
        ];

    plan.push({
      day,
      title: isWeeklyAssessment ? `Day ${day}: Weekly Assessment` : `Day ${day}: ${topic}`,
      topics: [topic],
      tasks,
      resources: ['InterviewAI Pro Question Bank', 'Curated Technical Notes', 'Coding Practice Studio'],
      isWeeklyAssessment
    });
  }

  return plan;
}

module.exports = {
  extractJson,
  generateAIQuestions,
  evaluateAnswer,
  generateStudyPlan,
  generateBasicStudyPlan,
  generateAIResponse
};
