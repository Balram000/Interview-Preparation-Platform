const Question = require('../models/Question');

// Predefined JavaScript questions
const javascriptQuestions = [
  {
    id: 1,
    category: 'JavaScript',
    difficulty: 'Beginner',
    type: 'Text',
    question: 'What is the difference between var, let, and const in JavaScript?',
    options: [],
    correctAnswer: 'var is function-scoped and can be redeclared, let is block-scoped and can be reassigned but not redeclared, const is block-scoped and cannot be reassigned or redeclared.',
    explanation: 'var has function scope and hoisting, let and const have block scope. const cannot be reassigned after declaration.',
    topics: ['Variables', 'Scope', 'ES6'],
    expectedKeywords: ['scope', 'block', 'function', 'reassign']
  },
  {
    id: 2,
    category: 'JavaScript',
    difficulty: 'Beginner',
    type: 'Text',
    question: 'What is a closure in JavaScript?',
    options: [],
    correctAnswer: 'A closure is a function that has access to variables from its outer (enclosing) scope, even after the outer function has returned.',
    explanation: 'Closures allow functions to access variables from their lexical scope, enabling data privacy and function factories.',
    topics: ['Closures', 'Functions', 'Scope'],
    expectedKeywords: ['function', 'scope', 'access', 'variables']
  },
  {
    id: 3,
    category: 'JavaScript',
    difficulty: 'Intermediate',
    type: 'Text',
    question: 'Explain the concept of "this" in JavaScript and how it changes in different contexts.',
    options: [],
    correctAnswer: '"this" refers to the object that is executing the current function. In global scope, it refers to window; in methods, it refers to the object; in arrow functions, it inherits from the enclosing scope.',
    explanation: 'The value of "this" is determined by how a function is called: call, apply, bind, or implicit binding.',
    topics: ['this', 'Context', 'Functions'],
    expectedKeywords: ['context', 'object', 'scope', 'arrow']
  },
  {
    id: 4,
    category: 'JavaScript',
    difficulty: 'Intermediate',
    type: 'Text',
    question: 'What is the difference between == and === in JavaScript?',
    options: [],
    correctAnswer: '== checks for equality with type coercion, while === checks for strict equality without type coercion.',
    explanation: '=== is preferred as it avoids unexpected type conversions and is more predictable.',
    topics: ['Operators', 'Equality', 'Type Coercion'],
    expectedKeywords: ['type', 'coercion', 'strict', 'equality']
  },
  {
    id: 5,
    category: 'JavaScript',
    difficulty: 'Advanced',
    type: 'Text',
    question: 'Explain the event loop in JavaScript and how it handles asynchronous operations.',
    options: [],
    correctAnswer: 'The event loop is a mechanism that allows JavaScript to perform non-blocking operations by offloading tasks to the browser/Node.js APIs and using a callback queue to handle results.',
    explanation: 'The event loop continuously checks the call stack and callback queue, pushing callbacks to the stack when it\'s empty.',
    topics: ['Event Loop', 'Asynchronous', 'Callbacks'],
    expectedKeywords: ['async', 'queue', 'stack', 'callback']
  },
  {
    id: 6,
    category: 'JavaScript',
    difficulty: 'Advanced',
    type: 'Text',
    question: 'What are Promises and async/await in JavaScript?',
    options: [],
    correctAnswer: 'Promises represent the eventual completion of an async operation. async/await is syntactic sugar over Promises, making async code look synchronous.',
    explanation: 'Promises have three states: pending, fulfilled, rejected. async/await makes error handling easier with try/catch.',
    topics: ['Promises', 'Async/Await', 'Asynchronous'],
    expectedKeywords: ['promise', 'async', 'await', 'resolve']
  }
];

// Predefined Full Stack Developer questions
const fullStackQuestions = [
  {
    id: 7,
    category: 'Full Stack',
    difficulty: 'Beginner',
    type: 'Text',
    question: 'What is the difference between frontend and backend development?',
    options: [],
    correctAnswer: 'Frontend deals with user interface and experience (HTML, CSS, JavaScript), while backend handles server-side logic, databases, and APIs.',
    explanation: 'Frontend runs in the browser, backend runs on the server. They communicate via HTTP requests.',
    topics: ['Architecture', 'Frontend', 'Backend'],
    expectedKeywords: ['ui', 'server', 'client', 'api']
  },
  {
    id: 8,
    category: 'Full Stack',
    difficulty: 'Beginner',
    type: 'Text',
    question: 'What is REST API and how does it work?',
    options: [],
    correctAnswer: 'REST (Representational State Transfer) is an architectural style for designing networked applications using HTTP methods like GET, POST, PUT, DELETE.',
    explanation: 'REST APIs use standard HTTP methods to perform CRUD operations on resources identified by URIs.',
    topics: ['API', 'REST', 'HTTP'],
    expectedKeywords: ['http', 'methods', 'resources', 'crud']
  },
  {
    id: 9,
    category: 'Full Stack',
    difficulty: 'Intermediate',
    type: 'Text',
    question: 'Explain the difference between SQL and NoSQL databases.',
    options: [],
    correctAnswer: 'SQL databases are relational, use tables, and have fixed schemas. NoSQL databases are non-relational, use documents/key-value pairs, and have flexible schemas.',
    explanation: 'SQL examples: MySQL, PostgreSQL. NoSQL examples: MongoDB, Redis. Choose based on data structure and scalability needs.',
    topics: ['Databases', 'SQL', 'NoSQL'],
    expectedKeywords: ['relational', 'schema', 'document', 'table']
  },
  {
    id: 10,
    category: 'Full Stack',
    difficulty: 'Intermediate',
    type: 'Text',
    question: 'What is authentication vs authorization?',
    options: [],
    correctAnswer: 'Authentication verifies who a user is (login), authorization determines what they can do (permissions).',
    explanation: 'AuthN = "Who are you?", AuthZ = "What can you do?". Common methods: JWT, OAuth, sessions.',
    topics: ['Security', 'Authentication', 'Authorization'],
    expectedKeywords: ['login', 'permission', 'jwt', 'oauth']
  },
  {
    id: 11,
    category: 'Full Stack',
    difficulty: 'Advanced',
    type: 'Text',
    question: 'Explain microservices architecture and its pros/cons compared to monolithic architecture.',
    options: [],
    correctAnswer: 'Microservices break applications into small, independent services. Pros: scalability, independent deployment. Cons: complexity, network latency.',
    explanation: 'Monolithic: single codebase, easier to start. Microservices: better for large teams, complex deployments.',
    topics: ['Architecture', 'Microservices', 'Scalability'],
    expectedKeywords: ['services', 'independent', 'deployment', 'scalability']
  },
  {
    id: 12,
    category: 'Full Stack',
    difficulty: 'Advanced',
    type: 'Text',
    question: 'How do you handle state management in a full-stack application?',
    options: [],
    correctAnswer: 'Frontend state: Redux, Context API, Zustand. Backend state: Database, cache (Redis). Sync via APIs and real-time connections.',
    explanation: 'Choose based on complexity. Local state for components, global state for app-wide data, server state for persistence.',
    topics: ['State Management', 'Frontend', 'Backend'],
    expectedKeywords: ['redux', 'context', 'database', 'cache']
  }
];

exports.getQuestions = async (req, res) => {
  try {
    const { category, difficulty, type } = req.query;
    
    let questions = [...javascriptQuestions, ...fullStackQuestions];
    
    if (category) {
      questions = questions.filter(q => q.category.toLowerCase() === category.toLowerCase());
    }
    if (difficulty) {
      questions = questions.filter(q => q.difficulty === difficulty);
    }
    if (type) {
      questions = questions.filter(q => q.type === type);
    }

    res.status(200).json({
      success: true,
      count: questions.length,
      questions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createQuestion = async (req, res) => {
  try {
    const question = await Question.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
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
