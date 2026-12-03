const Assessment = require('../models/Assessment');
const aiProvider = require('../services/aiProvider');
const aiService = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');
const { AppError } = require('../middlewares/errorHandler');

const codingQuestions = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Beginner',
    topics: ['Arrays', 'Hash Map'],
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' }
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Exactly one valid answer exists'],
    expectedComplexity: { time: 'O(n)', space: 'O(n)' },
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  // Your code here\n}`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[]{};\n    }\n}`
    },
    testCases: [
      { input: 'nums = [2,7,11,15], target = 9', expected: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', expected: '[1,2]' },
      { input: 'nums = [3,3], target = 6', expected: '[0,1]' }
    ]
  },
  {
    id: 2,
    title: 'Reverse String',
    difficulty: 'Beginner',
    topics: ['Strings', 'Two Pointers'],
    description: 'Write a function that reverses a character array or string using O(1) extra space when possible.',
    examples: [
      { input: 's = "hello"', output: '"olleh"' },
      { input: 's = "Hannah"', output: '"hannaH"' }
    ],
    constraints: ['1 <= s.length <= 10^5'],
    expectedComplexity: { time: 'O(n)', space: 'O(1) in-place / O(n) immutable' },
    starterCode: {
      javascript: `function reverseString(s) {\n  // Your code here\n}`,
      java: `class Solution {\n    public String reverseString(String s) {\n        // Your code here\n        return "";\n    }\n}`
    },
    testCases: [
      { input: 's = "hello"', expected: '"olleh"' },
      { input: 's = "a"', expected: '"a"' }
    ]
  },
  {
    id: 3,
    title: 'Valid Parentheses',
    difficulty: 'Intermediate',
    topics: ['Stack', 'Strings'],
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.',
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only'],
    expectedComplexity: { time: 'O(n)', space: 'O(n)' },
    starterCode: {
      javascript: `function isValid(s) {\n  const stack = [];\n  // Your code here\n}`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> stack = new ArrayDeque<>();\n        // Your code here\n        return false;\n    }\n}`
    },
    testCases: [
      { input: 's = "()"', expected: 'true' },
      { input: 's = "()[]{}"', expected: 'true' },
      { input: 's = "(]"', expected: 'false' }
    ]
  },
  {
    id: 4,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Intermediate',
    topics: ['Sliding Window', 'Hash Map'],
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3' }
    ],
    constraints: ['0 <= s.length <= 5 * 10^4'],
    expectedComplexity: { time: 'O(n)', space: 'O(min(n, alphabet))' },
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  // Sliding window with last-seen map\n}`,
      java: `import java.util.*;\n\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Sliding window with last-seen map\n        return 0;\n    }\n}`
    },
    testCases: [
      { input: 's = "abcabcbb"', expected: '3' },
      { input: 's = "bbbbb"', expected: '1' },
      { input: 's = ""', expected: '0' }
    ]
  },
  {
    id: 5,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Advanced',
    topics: ['Binary Search', 'Divide and Conquer'],
    description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays in O(log(m+n)) time.',
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.50000' }
    ],
    constraints: ['0 <= m, n <= 1000', '1 <= m + n <= 2000'],
    expectedComplexity: { time: 'O(log min(m, n))', space: 'O(1)' },
    starterCode: {
      javascript: `function findMedianSortedArrays(nums1, nums2) {\n  // Binary search partition\n}`,
      java: `class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Binary search partition\n        return 0.0;\n    }\n}`
    },
    testCases: [
      { input: 'nums1 = [1,3], nums2 = [2]', expected: '2.00000' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', expected: '2.50000' }
    ]
  },
  {
    id: 6,
    title: 'Merge K Sorted Lists',
    difficulty: 'Advanced',
    topics: ['Heap / Priority Queue', 'Linked List'],
    description: 'You are given an array of k linked-lists, each sorted in ascending order. Merge all the linked-lists into one sorted linked-list.',
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' }
    ],
    constraints: ['k == lists.length', '0 <= k <= 10^4'],
    expectedComplexity: { time: 'O(N log k)', space: 'O(k)' },
    starterCode: {
      javascript: `function mergeKLists(lists) {\n  // Min-heap or divide and conquer merge\n}`,
      java: `import java.util.*;\n\nclass Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // PriorityQueue<ListNode>\n        return null;\n    }\n}`
    },
    testCases: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', expected: '[]' }
    ]
  }
];

function staticCodeAnalysis(question, code, language) {
  const trimmed = String(code || '').trim();
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('//'));
  const hasLoop = /\b(for|while)\b/.test(trimmed);
  const nestedLoops = /(for|while)[\s\S]{0,160}(for|while)/.test(trimmed);
  const usesHash = /\b(Map|Set|HashMap|HashSet|new Map|new Set)\b/.test(trimmed);
  const usesStackOrQueue = /\b(stack|ArrayDeque|PriorityQueue|push|pop)\b/i.test(trimmed);
  const hasReturn = /\breturn\b/.test(trimmed);
  const isStub = lines.length <= 3 || /Your code here/i.test(trimmed);

  let estimatedTime = question.expectedComplexity?.time || 'O(n)';
  if (nestedLoops) estimatedTime = 'O(n^2) (nested loop detected)';
  else if (!hasLoop && !usesHash) estimatedTime = 'O(1) or incomplete';

  const score = isStub
    ? 15
    : Math.min(95, (hasReturn ? 35 : 10) + (hasLoop ? 25 : 10) + ((usesHash || usesStackOrQueue) ? 25 : 10) + (nestedLoops ? -10 : 10));

  const issues = [];
  if (isStub) issues.push('Submission looks like an unimplemented starter template.');
  if (!hasReturn) issues.push('No `return` statement found.');
  if (nestedLoops) issues.push('Nested loops detected; check whether a hash map, stack, or two-pointer approach can avoid O(n^2).');

  return {
    analysisMode: 'static-code-analysis',
    executionDisclaimer: 'Code is evaluated via static/AI analysis without executing untrusted code on the server.',
    language,
    score,
    estimatedTimeComplexity: estimatedTime,
    estimatedSpaceComplexity: usesHash || usesStackOrQueue ? 'O(n)' : 'O(1)',
    expectedComplexity: question.expectedComplexity,
    strengths: [
      ...(hasReturn ? ['Includes explicit return path'] : []),
      ...(usesHash || usesStackOrQueue ? ['Uses an auxiliary data structure (Map/Set/Stack/Queue)'] : [])
    ],
    issues,
    testCaseReview: (question.testCases || []).map((tc, index) => ({
      testCase: index + 1,
      input: tc.input,
      expected: tc.expected,
      status: isStub ? 'incomplete' : 'needs-verification',
      note: isStub ? 'Implement function logic first' : 'Verify edge-case handling against this case'
    }))
  };
}

exports.getCodingQuestions = asyncHandler(async (req, res) => {
  const { difficulty } = req.query;
  const filtered = difficulty
    ? codingQuestions.filter((q) => q.difficulty === difficulty)
    : codingQuestions;

  res.status(200).json({
    success: true,
    questions: filtered
  });
});

exports.getCodingQuestion = asyncHandler(async (req, res) => {
  const question = codingQuestions.find((q) => q.id === parseInt(req.params.id, 10));
  if (!question) {
    return res.status(404).json({ success: false, message: 'Coding question not found' });
  }
  res.status(200).json({ success: true, question });
});

exports.submitCode = asyncHandler(async (req, res) => {
  const { questionId, code, language = 'javascript', customTitle, customDescription, customTestCases } = req.body;

  if (!code || !String(code).trim()) {
    return res.status(400).json({ success: false, message: 'Code is required' });
  }
  if (!['javascript', 'java'].includes(String(language).toLowerCase())) {
    return res.status(400).json({ success: false, message: 'Supported languages for coding analysis are JavaScript and Java' });
  }

  const question = codingQuestions.find((q) => q.id === parseInt(questionId, 10)) || {
    id: questionId,
    title: customTitle || 'Custom DSA Problem',
    difficulty: 'Intermediate',
    description: customDescription || 'Analyze submitted DSA solution',
    expectedComplexity: { time: 'Optimal', space: 'Optimal' },
    testCases: Array.isArray(customTestCases) ? customTestCases : []
  };

  let analysis;

  if (aiProvider.isEnabled()) {
    const prompt = `Perform a rigorous static code analysis (do not claim live execution) of this ${language} solution for "${question.title}".
Problem: ${question.description}
Test Cases: ${JSON.stringify(question.testCases)}
Candidate Code:
${String(code).slice(0, 4000)}

Return strictly valid JSON:
{
  "score": 85,
  "estimatedTimeComplexity": "O(n)",
  "estimatedSpaceComplexity": "O(n)",
  "strengths": ["strength"],
  "issues": ["bug or edge case if any"],
  "testCaseReview": [
    { "testCase": 1, "input": "...", "expected": "...", "status": "likely-pass", "note": "brief trace reason" }
  ]
}
Allowed status values: "likely-pass", "likely-fail", "incomplete".`;

    try {
      const raw = await aiProvider.complete({
        system: 'You are a senior algorithms interviewer performing static code review. Return valid JSON only.',
        prompt,
        temperature: 0.2,
        maxTokens: 1400
      });
      const parsed = aiService.extractJson(raw);
      analysis = {
        analysisMode: 'ai-code-analysis',
        executionDisclaimer: 'Analyzed statically via AI code review (arbitrary user code is never executed directly on the server).',
        language,
        score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
        estimatedTimeComplexity: parsed.estimatedTimeComplexity || 'Unknown',
        estimatedSpaceComplexity: parsed.estimatedSpaceComplexity || 'Unknown',
        expectedComplexity: question.expectedComplexity,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        issues: Array.isArray(parsed.issues) ? parsed.issues : [],
        testCaseReview: Array.isArray(parsed.testCaseReview) ? parsed.testCaseReview : []
      };
    } catch (err) {
      throw new AppError(`AI code analysis failed: ${err.message}`, 502);
    }
  } else {
    analysis = staticCodeAnalysis(question, code, language);
  }

  const saved = await Assessment.create({
    user: req.user.id,
    type: 'coding_analysis',
    category: 'DSA',
    difficulty: question.difficulty || 'Intermediate',
    title: question.title,
    language,
    promptOrQuestion: question.description,
    submissionText: String(code).slice(0, 8000),
    score: analysis.score,
    metrics: {
      estimatedTimeComplexity: analysis.estimatedTimeComplexity,
      estimatedSpaceComplexity: analysis.estimatedSpaceComplexity,
      analysisMode: analysis.analysisMode
    },
    feedback: analysis
  });

  res.status(200).json({
    success: true,
    submissionId: saved._id,
    analysis
  });
});

exports.getSubmissionHistory = asyncHandler(async (req, res) => {
  const submissions = await Assessment.find({
    user: req.user.id,
    type: 'coding_analysis'
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.status(200).json({
    success: true,
    count: submissions.length,
    submissions
  });
});
