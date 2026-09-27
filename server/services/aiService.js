const Question = require('../models/Question');
const aiProvider = require('./aiProvider');

async function generateAIResponse(prompt, system, conversationHistory = []) {
  if (!aiProvider.isEnabled()) {
    return 'AI service is not available. Please configure API keys.';
  }

  try {
    const response = await aiProvider.complete({
      system,
      prompt,
      temperature: 0.7,
      maxTokens: 1500
    });

    return response;
  } catch (error) {
    console.error('AI response generation error:', error.message);
    throw error;
  }
}

async function generateAIQuestions(role, difficulty, mode) {
  if (!aiProvider.isEnabled()) {
    return [];
  }

  const prompt = `Generate 5 ${difficulty} level interview questions for a ${role} position in ${mode} format.
  
For each question, provide:
- question: The actual question text
- type: "MCQ" or "Text"
- options: Array of options (for MCQ only)
- correctAnswer: The correct answer
- explanation: Brief explanation
- topics: Array of relevant topics
- expectedKeywords: Array of keywords expected in the answer

Return as a JSON array.`;

  try {
    const response = await aiProvider.complete({
      system: 'You are an expert technical interviewer. Generate interview questions in valid JSON format.',
      prompt,
      temperature: 0.7,
      maxTokens: 2000
    });

    const parsed = JSON.parse(response);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('AI question generation error:', error.message);
    return [];
  }
}

async function evaluateAnswer(question, answer, expectedKeywords) {
  if (!aiProvider.isEnabled()) {
    return {
      score: 50,
      accuracy: 50,
      communication: 50,
      confidence: 50,
      completeness: 50,
      missingConcepts: [],
      suggestions: ['Consider adding more detail to your answer'],
      strengths: ['Good attempt']
    };
  }

  const prompt = `Evaluate this interview answer:

Question: ${question}
Answer: ${answer}
Expected keywords: ${expectedKeywords.join(', ')}

Provide evaluation in this exact JSON format:
{
  "score": 75,
  "accuracy": 80,
  "communication": 70,
  "confidence": 75,
  "completeness": 70,
  "missingConcepts": ["concept1"],
  "suggestions": ["suggestion1"],
  "strengths": ["strength1"]
}`;

  try {
    const response = await aiProvider.complete({
      system: 'You are an expert interviewer. Evaluate answers in valid JSON format.',
      prompt,
      temperature: 0.3,
      maxTokens: 1000
    });

    return JSON.parse(response);
  } catch (error) {
    console.error('AI evaluation error:', error.message);
    return {
      score: 50,
      accuracy: 50,
      communication: 50,
      confidence: 50,
      completeness: 50,
      missingConcepts: [],
      suggestions: ['Consider adding more detail'],
      strengths: ['Good attempt']
    };
  }
}

async function generateStudyPlan({ role, weakTopics, readiness, days }) {
  if (!aiProvider.isEnabled()) {
    return generateBasicStudyPlan(role, weakTopics, readiness, days);
  }

  const prompt = `Create a ${days}-day study plan for a ${role} position.
Current readiness: ${readiness.score || 50}%
Weak topics: ${weakTopics.join(', ')}

Provide a JSON array with daily plans:
[
  {
    "day": 1,
    "topics": ["topic1", "topic2"],
    "tasks": ["task1", "task2"],
    "resources": ["resource1"]
  }
]`;

  try {
    const response = await aiProvider.complete({
      system: 'You are an expert career coach. Create study plans in valid JSON format.',
      prompt,
      temperature: 0.5,
      maxTokens: 2000
    });

    return JSON.parse(response);
  } catch (error) {
    console.error('AI study plan error:', error.message);
    return generateBasicStudyPlan(role, weakTopics, readiness, days);
  }
}

function generateBasicStudyPlan(role, weakTopics, readiness, days) {
  const plan = [];
  const topicsPerDay = Math.ceil(weakTopics.length / days);

  for (let i = 1; i <= days; i++) {
    const startIndex = (i - 1) * topicsPerDay;
    const dayTopics = weakTopics.slice(startIndex, startIndex + topicsPerDay);

    plan.push({
      day: i,
      topics: dayTopics.length > 0 ? dayTopics : ['General preparation'],
      tasks: [
        'Review documentation',
        'Practice coding problems',
        'Watch tutorial videos'
      ],
      resources: [
        'MDN Web Docs',
        'LeetCode',
        'YouTube tutorials'
      ]
    });
  }

  return plan;
}

module.exports = {
  generateAIQuestions,
  evaluateAnswer,
  generateStudyPlan,
  generateAIResponse
};
