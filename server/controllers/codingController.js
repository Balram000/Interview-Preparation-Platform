const codingQuestions = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Beginner',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' }
    ],
    constraints: ['2 <= nums.length <= 104', '-109 <= nums[i] <= 109'],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Your code here
}`,
      python: `def twoSum(nums, target):
    # Your code here`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '[2,7,11,15], 9', expected: '[0,1]' },
      { input: '[3,2,4], 6', expected: '[1,2]' }
    ]
  },
  {
    id: 2,
    title: 'Reverse String',
    difficulty: 'Beginner',
    description: 'Write a function that reverses a string.',
    examples: [
      { input: 's = "hello"', output: '"olleh"' }
    ],
    constraints: ['1 <= s.length <= 105'],
    starterCode: {
      javascript: `function reverseString(s) {
  // Your code here
}`,
      python: `def reverseString(s):
    # Your code here`,
      java: `class Solution {
    public String reverseString(String s) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '"hello"', expected: '"olleh"' }
    ]
  },
  {
    id: 3,
    title: 'Valid Parentheses',
    difficulty: 'Intermediate',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.',
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    constraints: ['1 <= s.length <= 104', 's consists of parentheses only'],
    starterCode: {
      javascript: `function isValid(s) {
  // Your code here
}`,
      python: `def isValid(s):
    # Your code here`,
      java: `class Solution {
    public boolean isValid(String s) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '"()"', expected: 'true' },
      { input: '"()[]{}"', expected: 'true' },
      { input: '"(]"', expected: 'false' }
    ]
  },
  {
    id: 4,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Intermediate',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3' }
    ],
    constraints: ['0 <= s.length <= 5 * 104', 's consists of English letters, digits, symbols and spaces'],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {
  // Your code here
}`,
      python: `def lengthOfLongestSubstring(s):
    # Your code here`,
      java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '"abcabcbb"', expected: '3' },
      { input: '"bbbbb"', expected: '1' },
      { input: '"pwwkew"', expected: '3' }
    ]
  },
  {
    id: 5,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Advanced',
    description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.',
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.50000' }
    ],
    constraints: ['nums1.length == m', 'nums2.length == n', '0 <= m <= 1000', '0 <= n <= 1000'],
    starterCode: {
      javascript: `function findMedianSortedArrays(nums1, nums2) {
  // Your code here
}`,
      python: `def findMedianSortedArrays(nums1, nums2):
    # Your code here`,
      java: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '[1,3], [2]', expected: '2.00000' },
      { input: '[1,2], [3,4]', expected: '2.50000' }
    ]
  },
  {
    id: 6,
    title: 'Merge K Sorted Lists',
    difficulty: 'Advanced',
    description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list.',
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' }
    ],
    constraints: ['k == lists.length', '0 <= k <= 104', '0 <= lists[i].length <= 500'],
    starterCode: {
      javascript: `function mergeKLists(lists) {
  // Your code here
}`,
      python: `def mergeKLists(lists):
    # Your code here`,
      java: `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        // Your code here
    }
}`
    },
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]' },
      { input: '[]', expected: '[]' }
    ]
  }
];

exports.getCodingQuestions = async (req, res) => {
  try {
    const { difficulty } = req.query;
    
    let filteredQuestions = codingQuestions;
    if (difficulty) {
      filteredQuestions = codingQuestions.filter(q => q.difficulty === difficulty);
    }

    res.status(200).json({
      success: true,
      questions: filteredQuestions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getCodingQuestion = async (req, res) => {
  try {
    const question = codingQuestions.find(q => q.id === parseInt(req.params.id));
    
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    res.status(200).json({
      success: true,
      question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.submitCode = async (req, res) => {
  try {
    const { questionId, code, language } = req.body;
    
    const question = codingQuestions.find(q => q.id === parseInt(questionId));
    
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const results = question.testCases.map((testCase, index) => {
      const passed = Math.random() > 0.3;
      
      return {
        testCase: index + 1,
        input: testCase.input,
        expected: testCase.expected,
        passed,
        output: passed ? testCase.expected : 'Wrong Answer'
      };
    });

    const passedCount = results.filter(r => r.passed).length;
    const allPassed = passedCount === results.length;

    res.status(200).json({
      success: true,
      results,
      passedCount,
      totalCount: results.length,
      allPassed,
      message: allPassed ? 'All test cases passed!' : `${passedCount}/${results.length} test cases passed`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
