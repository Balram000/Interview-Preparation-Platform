const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { protect } = require('../middlewares/auth');

/**
 * @route   POST /api/ai/chat
 * @desc    Chat with AI assistant for interview doubts
 * @access  Private
 */
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    const systemPrompt = `You are an AI interview assistant helping candidates prepare for technical interviews. 
Your role is to:
- Answer technical questions clearly and concisely
- Provide interview preparation tips
- Explain coding concepts
- Give career guidance
- Help with resume advice
- Be encouraging and supportive

Keep responses helpful, accurate, and concise (under 200 words when possible).`;

    // Check if AI service is available
    const aiProvider = require('../services/aiProvider');
    
    if (!aiProvider.isEnabled()) {
      console.log('AI service not available, using fallback responses');
      const fallbackResponse = getFallbackResponse(message.toLowerCase());
      return res.json({
        success: true,
        response: fallbackResponse
      });
    }

    const response = await aiService.generateAIResponse(
      message,
      systemPrompt,
      conversationHistory || []
    );

    res.json({
      success: true,
      response
    });
  } catch (error) {
    console.error('AI Chat Error:', error);
    // Fallback response on error
    const fallbackResponse = getFallbackResponse(req.body.message?.toLowerCase() || '');
    res.json({
      success: true,
      response: fallbackResponse
    });
  }
});

// Fallback responses when AI is not available
function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('frontend') || lowerMessage.includes('react') || lowerMessage.includes('javascript')) {
    return `For frontend interviews, focus on:
• JavaScript fundamentals (ES6+, closures, promises)
• React concepts (hooks, state management, lifecycle)
• CSS and responsive design
• Browser APIs and performance
• Build tools (Webpack, Vite)

Practice by building small projects and explaining your code choices.`
  }
  
  if (lowerMessage.includes('backend') || lowerMessage.includes('node') || lowerMessage.includes('database')) {
    return `For backend interviews, prepare for:
• Node.js and Express fundamentals
• RESTful API design
• Database concepts (SQL vs NoSQL)
• Authentication and security
• Caching and performance optimization
• Microservices architecture

Build REST APIs and practice database queries.`
  }
  
  if (lowerMessage.includes('system design') || lowerMessage.includes('scalability')) {
    return `System design interview tips:
• Understand requirements first
• Start with high-level architecture
• Consider scalability, availability, and consistency
• Discuss trade-offs
• Use real-world examples
• Practice with common patterns (load balancer, caching, database sharding)

Key topics: CAP theorem, load balancing, caching, database design.`
  }
  
  if (lowerMessage.includes('resume') || lowerMessage.includes('cv')) {
    return `Resume tips for tech interviews:
• Highlight relevant projects and technologies
• Quantify achievements (improved performance by 40%)
• Keep it 1-2 pages
• Use keywords from job description
• Include GitHub links
• Proofread carefully

Focus on impact and results, not just responsibilities.`
  }
  
  if (lowerMessage.includes('prepare') || lowerMessage.includes('tips')) {
    return `Interview preparation checklist:
• Research the company and role
• Practice common questions
• Prepare STAR stories for behavioral questions
• Review your projects thoroughly
• Practice coding problems daily
• Mock interviews with friends
• Prepare questions to ask the interviewer

Consistency is key - practice daily!`
  }
  
  return `I'm here to help with interview preparation! I can assist with:

• Technical questions (frontend, backend, full-stack)
• System design concepts
• Coding problem explanations
• Resume and career advice
• Interview strategies

Try asking about a specific topic like "React hooks", "system design", or "resume tips".`;
}

/**
 * @route   POST /api/ai/generate-coding-question
 * @desc    Generate AI coding question based on difficulty and language
 * @access  Private
 */
router.post('/generate-coding-question', protect, async (req, res) => {
  try {
    const { difficulty, language } = req.body;

    if (!difficulty) {
      return res.status(400).json({
        success: false,
        message: 'Difficulty is required'
      });
    }

    // Fallback questions when AI is not available
    const fallbackQuestions = {
      Beginner: {
        title: 'Array Sum',
        description: 'Write a function that calculates the sum of all elements in an array.',
        examples: [
          { input: '[1, 2, 3, 4, 5]', output: '15' },
          { input: '[10, -5, 7]', output: '12' }
        ],
        constraints: ['Array length <= 1000', 'Values can be negative'],
        starterCode: {
          javascript: `function arraySum(arr) {
  // Your code here
  return 0;
}`,
          python: `def array_sum(arr):
    # Your code here
    return 0`,
          java: `class Solution {
    public int arraySum(int[] arr) {
        // Your code here
        return 0;
    }
}`
        }
      },
      Intermediate: {
        title: 'Find Duplicates',
        description: 'Write a function that finds all duplicate elements in an array.',
        examples: [
          { input: '[1, 2, 3, 2, 4, 5, 1]', output: '[1, 2]' },
          { input: '[1, 2, 3]', output: '[]' }
        ],
        constraints: ['Array length <= 1000', 'Return unique duplicates'],
        starterCode: {
          javascript: `function findDuplicates(arr) {
  // Your code here
  return [];
}`,
          python: `def find_duplicates(arr):
    # Your code here
    return []`,
          java: `class Solution {
    public List<Integer> findDuplicates(int[] arr) {
        // Your code here
        return new ArrayList<>();
    }
}`
        }
      },
      Advanced: {
        title: 'Longest Increasing Subsequence',
        description: 'Find the length of the longest strictly increasing subsequence in an array.',
        examples: [
          { input: '[10, 9, 2, 5, 3, 7, 101, 18]', output: '4' },
          { input: '[0, 1, 0, 3, 2, 3]', output: '4' }
        ],
        constraints: ['Array length <= 2500', 'Values can be negative'],
        starterCode: {
          javascript: `function lengthOfLIS(nums) {
  // Your code here
  return 0;
}`,
          python: `def length_of_lis(nums):
    # Your code here
    return 0`,
          java: `class Solution {
    public int lengthOfLIS(int[] nums) {
        // Your code here
        return 0;
    }
}`
        }
      }
    };

    // Check if AI service is available
    const aiProvider = require('../services/aiProvider');
    if (!aiProvider.isEnabled()) {
      console.log('AI service not available, using fallback question');
      const fallback = fallbackQuestions[difficulty] || fallbackQuestions.Beginner;
      return res.json({
        success: true,
        title: fallback.title,
        description: fallback.description,
        difficulty: difficulty,
        examples: fallback.examples,
        constraints: fallback.constraints,
        starterCode: fallback.starterCode
      });
    }

    const systemPrompt = `You are an expert coding interview question generator. Generate a ${difficulty} level coding problem for ${language || 'JavaScript'}.

Return the response in this exact JSON format:
{
  "title": "Problem title",
  "description": "Detailed problem description",
  "difficulty": "${difficulty}",
  "examples": [
    {"input": "example input", "output": "example output"}
  ],
  "constraints": ["constraint 1", "constraint 2"],
  "starterCode": {
    "javascript": "// starter code in JavaScript",
    "python": "# starter code in Python",
    "java": "// starter code in Java"
  }
}

Make sure the response is valid JSON only, no extra text.`;

    const prompt = `Generate a ${difficulty} level coding interview question for ${language || 'JavaScript'}. Include examples, constraints, and starter code.`;

    const response = await aiService.generateAIResponse(prompt, systemPrompt, []);

    // Parse the AI response to extract JSON
    let questionData;
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        questionData = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback to predefined questions
        const fallback = fallbackQuestions[difficulty] || fallbackQuestions.Beginner;
        questionData = fallback;
      }
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      const fallback = fallbackQuestions[difficulty] || fallbackQuestions.Beginner;
      questionData = fallback;
    }

    res.json({
      success: true,
      ...questionData
    });
  } catch (error) {
    console.error('AI Question Generation Error:', error);
    // Fallback to predefined questions on error
    const fallbackQuestions = {
      Beginner: {
        title: 'Array Sum',
        description: 'Write a function that calculates the sum of all elements in an array.',
        examples: [{ input: '[1, 2, 3]', output: '6' }],
        constraints: ['Array length <= 1000'],
        starterCode: {
          javascript: 'function arraySum(arr) { return 0; }',
          python: 'def array_sum(arr): return 0',
          java: 'public int arraySum(int[] arr) { return 0; }'
        }
      },
      Intermediate: {
        title: 'Find Duplicates',
        description: 'Write a function that finds all duplicate elements in an array.',
        examples: [{ input: '[1, 2, 3, 2]', output: '[2]' }],
        constraints: ['Array length <= 1000'],
        starterCode: {
          javascript: 'function findDuplicates(arr) { return []; }',
          python: 'def find_duplicates(arr): return []',
          java: 'public List<Integer> findDuplicates(int[] arr) { return new ArrayList<>(); }'
        }
      },
      Advanced: {
        title: 'Longest Increasing Subsequence',
        description: 'Find the length of the longest strictly increasing subsequence.',
        examples: [{ input: '[10, 9, 2, 5, 3]', output: '2' }],
        constraints: ['Array length <= 2500'],
        starterCode: {
          javascript: 'function lengthOfLIS(nums) { return 0; }',
          python: 'def length_of_lis(nums): return 0',
          java: 'public int lengthOfLIS(int[] nums) { return 0; }'
        }
      }
    };

    const fallback = fallbackQuestions[difficulty] || fallbackQuestions.Beginner;
    res.json({
      success: true,
      ...fallback
    });
  }
});

module.exports = router;
