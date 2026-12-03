const mcq = (question, options, correctIndex, explanation, topics, example = '', followUpQuestions = []) => ({
  type: 'MCQ',
  question,
  options: options.map((option, index) => ({ option, isCorrect: index === correctIndex })),
  correctAnswer: options[correctIndex],
  explanation,
  example,
  followUpQuestions,
  topics,
  expectedKeywords: topics
});

const text = (question, expectedKeywords, explanation, topics, example = '', followUpQuestions = []) => ({
  type: 'Text',
  question,
  expectedKeywords,
  explanation,
  example,
  followUpQuestions,
  topics
});

const technicalBank = {
  'MERN Stack': {
    Beginner: [
      mcq(
        'In the MERN stack, which component acts as the server-side web application framework?',
        ['MongoDB', 'Express.js', 'React', 'Node.js'],
        1,
        'Express.js provides routing, middleware, and HTTP utilities on top of Node.js.',
        ['mern', 'express', 'architecture'],
        'app.get("/api/users", userController.list);'
      ),
      text(
        'Explain how data flows in a MERN application from React UI to MongoDB and back.',
        ['react', 'http', 'express', 'mongoose', 'mongodb'],
        'React triggers an Axios/fetch request to an Express route, which delegates to a controller and Mongoose model to query MongoDB and returns JSON.',
        ['mern', 'rest api', 'data flow'],
        'React -> Axios POST /api/v1/interviews -> Express router -> Mongoose.create() -> JSON response',
        ['How do you handle authentication tokens across this flow?', 'Where should input validation live?']
      )
    ],
    Intermediate: [
      mcq(
        'How do you avoid CORS errors when a React dev server on port 3000 calls an Express API on port 5000?',
        ['Disable HTTPS', 'Configure cors() middleware with allowed origin', 'Store JWT in cookies only', 'Use MongoDB Atlas'],
        1,
        'Configuring CORS headers on Express (`Access-Control-Allow-Origin`) or proxying via dev server resolves cross-origin blocks.',
        ['cors', 'express', 'security']
      ),
      text(
        'How would you structure authentication and protected routes in a MERN app?',
        ['jwt', 'bcrypt', 'middleware', 'protected route', 'authorization'],
        'Hash passwords with bcrypt, issue signed JWTs on login, attach them via Authorization Bearer headers, verify in Express middleware, and guard React routes with AuthContext.',
        ['mern', 'jwt', 'authentication'],
        'router.get("/me", protect, getMe);',
        ['What are the trade-offs between localStorage and HttpOnly cookies for JWTs?']
      )
    ],
    Advanced: [
      text(
        'How do you optimize a MERN application experiencing slow MongoDB queries and React re-render bottlenecks?',
        ['index', 'lean', 'projection', 'memoization', 'pagination'],
        'Add compound MongoDB indexes, use `.lean()` and field projections, paginate queries, and use React.memo/useMemo/virtualization on the frontend.',
        ['mern', 'performance', 'mongodb'],
        'schema.index({ user: 1, createdAt: -1 }); Model.find(q).lean().limit(20);',
        ['How would you verify whether a MongoDB index is actually used?']
      )
    ]
  },

  'AI/ML Engineer': {
    Beginner: [
      mcq(
        'What does TF-IDF measure in text processing?',
        ['Neural network depth', 'Term importance relative to a document corpus', 'Gradient descent step size', 'Database index cardinality'],
        1,
        'TF-IDF weights words that appear frequently in a document but rarely across the rest of the corpus.',
        ['tfidf', 'nlp', 'vectorization']
      ),
      text(
        'Explain the difference between supervised and unsupervised learning with examples.',
        ['labeled', 'classification', 'regression', 'clustering', 'unsupervised'],
        'Supervised learning trains on labeled pairs (e.g., Logistic Regression for readiness), while unsupervised learning finds structure in unlabeled data (e.g., K-means clustering).',
        ['machine learning', 'supervised', 'unsupervised'],
        'Logistic Regression (labeled pass/fail) vs K-means (grouping weak topics)',
        ['When would you choose Logistic Regression over a tree model?']
      )
    ],
    Intermediate: [
      text(
        'Why is cosine similarity preferred over Euclidean distance for comparing TF-IDF text vectors?',
        ['cosine similarity', 'magnitude', 'length', 'angle', 'sparse'],
        'Cosine similarity measures the angle between vectors, making it invariant to document length so longer answers do not automatically look distant.',
        ['cosine similarity', 'nlp', 'tfidf'],
        'cos(A, B) = (A · B) / (||A|| ||B||)',
        ['How do stop words affect cosine similarity?']
      )
    ],
    Advanced: [
      text(
        'How do you design a reliable LLM evaluation pipeline with structured JSON output and fallback handling?',
        ['prompt', 'json', 'validation', 'fallback', 'latency'],
        'Use deterministic low-temperature prompts, strict JSON extraction and schema validation, provider fallback (e.g., Groq to OpenAI), and explicit failure reporting rather than fabricated scores.',
        ['llm', 'prompt engineering', 'reliability'],
        'Primary Groq -> Fallback OpenAI -> Explicit 503 if unavailable',
        ['How do you prevent prompt injection from user answers?']
      )
    ]
  },

  'Company Specific': {
    Beginner: [
      text(
        'How should you research a company before a campus placement or product-company interview?',
        ['product', 'tech stack', 'values', 'recent news', 'role'],
        'Study the company products, engineering blog, core tech stack, job description requirements, and align your project examples to their scale and domain.',
        ['company research', 'placement', 'preparation'],
        'Connect your caching or API project directly to the company backend requirements.',
        ['What thoughtful questions can you ask the interviewer at the end?']
      )
    ],
    Intermediate: [
      text(
        'How do product-based company interviews differ from service-based placement rounds?',
        ['dsa', 'problem solving', 'system design', 'fundamentals', 'projects'],
        'Product companies heavily weight DSA problem-solving, time/space complexity, and system design, whereas service/placement rounds balance CS fundamentals, language basics, and project walkthroughs.',
        ['placement', 'dsa', 'system design']
      )
    ],
    Advanced: [
      text(
        'Walk through a production trade-off you made in a project and how you would scale it 100x.',
        ['trade-off', 'bottleneck', 'caching', 'database', 'monitoring'],
        'State the initial constraint, why you chose a simpler approach first, where it breaks at 100x load, and the concrete scaling steps (indexing, caching, async queues, observability).',
        ['architecture', 'trade-offs', 'scalability']
      )
    ]
  },

  Java: {
    Beginner: [
      mcq(
        'Which keyword prevents a Java class from being subclassed?',
        ['static', 'final', 'abstract', 'private'],
        1,
        'Declaring a class `final` prevents inheritance; `final` on a method prevents overriding.',
        ['java', 'oop', 'keywords']
      ),
      text(
        'Explain the difference between JDK, JRE, and JVM.',
        ['jvm', 'bytecode', 'jre', 'jdk', 'compiler'],
        'JVM executes Java bytecode, JRE bundles JVM plus core libraries to run apps, and JDK includes JRE plus development tools like `javac`.',
        ['java', 'jvm', 'basics'],
        'javac App.java -> App.class (bytecode) -> JVM',
        ['Why is Java considered platform-independent?']
      )
    ],
    Intermediate: [
      mcq(
        'Why should `hashCode()` always be overridden whenever `equals()` is overridden in Java?',
        ['To speed up garbage collection', 'To satisfy hash-based collection contracts', 'To enable multithreading', 'To allow static binding'],
        1,
        'HashMap and HashSet require equal objects to produce identical hashCodes.',
        ['java', 'collections', 'hashcode']
      ),
      text(
        'How does `HashMap` work internally in Java 8+?',
        ['bucket', 'hashcode', 'equals', 'collision', 'red-black tree'],
        'Keys are hashed into array buckets; collisions form linked lists that convert to balanced red-black trees once bucket size exceeds the treeify threshold (8).',
        ['java', 'hashmap', 'data structures'],
        'Map<String, Integer> counts = new HashMap<>();',
        ['Why is String a popular HashMap key?']
      )
    ],
    Advanced: [
      text(
        'Explain Java memory areas (Heap, Stack, Metaspace) and how Garbage Collection works.',
        ['heap', 'stack', 'metaspace', 'garbage collection', 'generational'],
        'Each thread has a stack for frames/primitives; objects live on the generational Heap (Young/Old) collected via mark-sweep/G1GC; class metadata resides in Metaspace.',
        ['java', 'jvm', 'memory management'],
        '-Xms512m -Xmx2g -XX:+UseG1GC',
        ['How would you diagnose a memory leak in a Java service?']
      )
    ]
  },

  JavaScript: {
    Beginner: [
      mcq(
        'What is the result of `typeof null` in JavaScript?',
        ['"null"', '"undefined"', '"object"', '"boolean"'],
        2,
        'Due to a historical JS specification quirk, `typeof null` evaluates to `"object"`.',
        ['javascript', 'types', 'fundamentals']
      ),
      text(
        'Explain closures in JavaScript with a practical use case.',
        ['closure', 'lexical scope', 'outer function', 'encapsulation', 'state'],
        'A closure is a function bundled with its lexical environment, retaining access to outer variables after the outer function returns—useful for private counters or debouncing.',
        ['javascript', 'closures', 'scope'],
        'const makeCounter = () => { let c = 0; return () => ++c; };',
        ['How can closures accidentally cause memory leaks?']
      )
    ],
    Intermediate: [
      text(
        'Compare `Promise.all`, `Promise.allSettled`, and `Promise.race`.',
        ['promise', 'reject', 'fulfilled', 'settled', 'concurrent'],
        '`Promise.all` short-circuits on the first rejection, `allSettled` waits for all outcomes, and `race` settles with the first settled promise.',
        ['javascript', 'promises', 'async'],
        'await Promise.allSettled([fetchA(), fetchB()]);',
        ['How does `Promise.any` differ from `Promise.race`?']
      )
    ],
    Advanced: [
      text(
        'Explain the JavaScript event loop, call stack, microtask queue, and macrotask queue.',
        ['call stack', 'microtask', 'macrotask', 'event loop', 'promise'],
        'Synchronous frames execute on the call stack; when empty, the event loop drains all microtasks (Promises, queueMicrotask) before taking the next macrotask (setTimeout, I/O).',
        ['javascript', 'event loop', 'concurrency'],
        'Promise.resolve().then(...) runs before setTimeout(..., 0)',
        ['Can starving the microtask queue freeze the browser UI?']
      )
    ]
  },

  React: {
    Beginner: [
      mcq(
        'Why should list items in React have a unique, stable `key` prop?',
        ['For CSS styling', 'To help reconciliation identify moved, added, or removed items', 'To enable Redux', 'To prevent XSS'],
        1,
        'Stable keys allow React diffing to preserve component state and minimize DOM updates.',
        ['react', 'keys', 'reconciliation']
      ),
      text(
        'Explain the difference between props and state in React.',
        ['props', 'state', 'immutable', 'component', 're-render'],
        'Props are read-only inputs passed from parent to child, while state is mutable data owned and updated inside a component via hooks.',
        ['react', 'props', 'state'],
        'const [count, setCount] = useState(0);',
        ['What does lifting state up mean?']
      )
    ],
    Intermediate: [
      text(
        'When should you use `useCallback` and `useMemo`, and when do they hurt?',
        ['memoization', 'referential equality', 'dependencies', 'overhead', 'render'],
        'Use them to stabilize references passed to memoized children or avoid expensive recalculations; overusing them adds memory and dependency-comparison overhead.',
        ['react', 'hooks', 'performance'],
        'const filtered = useMemo(() => items.filter(...), [items]);',
        ['How does React.memo interact with useCallback?']
      )
    ],
    Advanced: [
      text(
        'Explain React Fiber and concurrent rendering.',
        ['fiber', 'scheduling', 'priority', 'interruptible', 'reconciliation'],
        'React Fiber breaks rendering work into incremental units so high-priority updates (typing, clicks) can interrupt low-priority background renders.',
        ['react', 'fiber', 'architecture'],
        'useTransition() marks state updates as non-urgent.',
        ['What problem does `useTransition` solve in large dashboards?']
      )
    ]
  },

  'Node.js': {
    Beginner: [
      mcq(
        'Which core Node.js module is used to read and write files?',
        ['http', 'path', 'fs', 'os'],
        2,
        'The `fs` (and `fs/promises`) module handles filesystem operations.',
        ['nodejs', 'fs', 'modules']
      ),
      text(
        'Why is Node.js well-suited for I/O-intensive APIs but not CPU-heavy tasks?',
        ['single threaded', 'event loop', 'non-blocking', 'cpu', 'worker threads'],
        'Node.js handles concurrent I/O via a single-threaded non-blocking event loop (libuv); heavy CPU loops block the loop unless offloaded to Worker Threads.',
        ['nodejs', 'event loop', 'architecture'],
        'Use worker_threads or job queues for image/video encoding.',
        ['How do Streams reduce memory usage when serving large files?']
      )
    ],
    Intermediate: [
      text(
        'How do Node.js Streams work and what is backpressure?',
        ['stream', 'buffer', 'pipe', 'backpressure', 'chunk'],
        'Streams process data in chunks rather than buffering entire payloads; backpressure pauses the readable source when the writable consumer is slower.',
        ['nodejs', 'streams', 'performance'],
        'readable.pipe(writable);',
        ['Why prefer `stream.pipeline` over `.pipe()`?']
      )
    ],
    Advanced: [
      text(
        'How do `process.nextTick`, `setImmediate`, and `cluster` / Worker Threads differ in Node.js?',
        ['nexttick', 'setimmediate', 'worker threads', 'cluster', 'event loop'],
        '`nextTick` runs before the next event-loop phase, `setImmediate` runs in the check phase; `cluster` spawns processes sharing a port while Worker Threads share memory.',
        ['nodejs', 'concurrency', 'scaling'],
        'cluster.fork() across os.cpus().length',
        ['When would you choose Worker Threads over Cluster?']
      )
    ]
  },

  'Express.js': {
    Beginner: [
      mcq(
        'What is the signature of a standard Express error-handling middleware?',
        ['(req, res)', '(req, res, next)', '(err, req, res, next)', '(err, next)'],
        2,
        'Express identifies error-handling middleware by its 4-parameter signature `(err, req, res, next)`.',
        ['express', 'middleware', 'error handling']
      ),
      text(
        'Explain how Express middleware works and the purpose of `next()`.',
        ['middleware', 'request', 'response', 'next', 'pipeline'],
        'Middleware functions execute sequentially on the request-response cycle; calling `next()` passes control to the next middleware or `next(err)` jumps to error handling.',
        ['express', 'middleware', 'routing'],
        'app.use(helmet()); app.use("/api/v1/auth", authRoutes);',
        ['What happens if a middleware neither sends a response nor calls `next()`?']
      )
    ],
    Intermediate: [
      text(
        'How do you implement centralized validation and rate limiting in an Express API?',
        ['express-validator', 'rate limit', 'middleware', 'status code', 'sanitization'],
        'Use `express-rate-limit` per IP/route group, `express-validator` chains before controllers, and a shared validation middleware returning 400 structured errors.',
        ['express', 'security', 'validation'],
        'router.post("/login", authLimiter, loginValidation, validate, login);',
        ['Why use stricter rate limits on auth routes than read routes?']
      )
    ],
    Advanced: [
      text(
        'How do you structure a production Express server for graceful shutdown and observability?',
        ['sigterm', 'server.close', 'health check', 'logging', 'error handler'],
        'Handle `SIGTERM`/`SIGINT` by calling `server.close()`, draining DB connections, exposing `/health` readiness probes, and centralizing structured error responses.',
        ['express', 'production', 'reliability'],
        'process.on("SIGTERM", () => server.close(() => mongoose.connection.close()));',
        ['Why should error stack traces be hidden in production responses?']
      )
    ]
  },

  MongoDB: {
    Beginner: [
      mcq(
        'Which MongoDB operator updates only specified fields without replacing the entire document?',
        ['$push', '$set', '$match', '$lookup'],
        1,
        '`$set` updates specified fields while preserving all other fields in the document.',
        ['mongodb', 'crud', 'operators']
      ),
      text(
        'When should you embed subdocuments vs. reference another collection in MongoDB?',
        ['embed', 'reference', 'one-to-many', 'document size', 'lookup'],
        'Embed data that is bounded and frequently read together; reference across collections when relationships are unbounded, many-to-many, or independently updated.',
        ['mongodb', 'schema design', 'modeling'],
        'Embed questions inside Interview; reference User via ObjectId.',
        ['What is MongoDB’s maximum BSON document size?']
      )
    ],
    Intermediate: [
      text(
        'Explain the MongoDB Aggregation Pipeline and common stages like `$match`, `$group`, and `$project`.',
        ['aggregation', 'match', 'group', 'project', 'pipeline'],
        'Aggregation processes documents through sequential stages: `$match` filters early (using indexes), `$group` computes aggregates, and `$project` shapes output fields.',
        ['mongodb', 'aggregation', 'analytics'],
        'Interview.aggregate([{ $match: { status: "completed" } }, { $group: { _id: "$role", avg: { $avg: "$totalScore" } } }])',
        ['Why should `$match` always appear as early as possible in a pipeline?']
      )
    ],
    Advanced: [
      text(
        'Explain the ESR (Equality, Sort, Range) rule for designing MongoDB compound indexes.',
        ['esr', 'compound index', 'equality', 'sort', 'range'],
        'Order compound index keys with Equality filters first, Sort fields second, and Range predicates last to minimize scanned keys and avoid in-memory sorts.',
        ['mongodb', 'indexing', 'performance'],
        'interviewSchema.index({ user: 1, status: 1, createdAt: -1 });',
        ['How do you inspect index usage using `.explain("executionStats")`?']
      )
    ]
  },

  MySQL: {
    Beginner: [
      mcq(
        'Which SQL JOIN returns all rows from the left table and matching rows from the right table?',
        ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'],
        1,
        '`LEFT JOIN` preserves all rows from the left table, filling unmatched right columns with NULL.',
        ['mysql', 'sql', 'joins']
      ),
      text(
        'What is the difference between `WHERE` and `HAVING` in MySQL?',
        ['where', 'having', 'group by', 'aggregate', 'filter'],
        '`WHERE` filters individual rows before grouping, whereas `HAVING` filters grouped rows after `GROUP BY` and aggregate functions.',
        ['mysql', 'sql', 'aggregation'],
        'SELECT role, AVG(score) FROM interviews GROUP BY role HAVING AVG(score) > 70;',
        ['Can a query contain both WHERE and HAVING?']
      )
    ],
    Intermediate: [
      text(
        'How do B-Tree indexes speed up MySQL queries and when can an index hurt performance?',
        ['b-tree', 'index', 'write overhead', 'selectivity', 'scan'],
        'B-Tree indexes allow O(log n) lookups and range scans instead of full table scans, but slow down INSERT/UPDATE/DELETE operations and waste storage if overused.',
        ['mysql', 'indexes', 'optimization'],
        'CREATE INDEX idx_user_created ON interviews(user_id, created_at);',
        ['What is a covering index?']
      )
    ],
    Advanced: [
      text(
        'Explain MySQL InnoDB transaction isolation levels and how MVCC prevents dirty reads.',
        ['innodb', 'mvcc', 'isolation', 'repeatable read', 'phantom'],
        'InnoDB defaults to REPEATABLE READ using Multi-Version Concurrency Control (MVCC) undo logs for consistent snapshots and gap locks to prevent phantom reads.',
        ['mysql', 'transactions', 'concurrency'],
        'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;',
        ['What is the difference between optimistic and pessimistic locking?']
      )
    ]
  },

  DBMS: {
    Beginner: [
      mcq(
        'Which ACID property guarantees that committed transactions survive power failures?',
        ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        3,
        'Durability ensures committed writes persist via write-ahead logs even after crashes.',
        ['dbms', 'acid', 'transactions']
      ),
      text(
        'Explain database normalization (1NF, 2NF, 3NF) and why denormalization is sometimes used.',
        ['normalization', '1nf', '2nf', '3nf', 'redundancy'],
        '1NF ensures atomic values, 2NF removes partial dependencies, and 3NF removes transitive dependencies to eliminate update anomalies; denormalization trades storage for faster reads.',
        ['dbms', 'normalization', 'schema'],
        'Splitting User and Interview tables prevents duplicating user names on every interview.',
        ['What is BCNF?']
      )
    ],
    Intermediate: [
      text(
        'Compare primary keys, candidate keys, and foreign keys.',
        ['primary key', 'candidate key', 'foreign key', 'referential integrity', 'unique'],
        'Candidate keys uniquely identify rows; one is chosen as the primary key (non-null, unique). Foreign keys reference another table’s key to enforce referential integrity.',
        ['dbms', 'keys', 'relational']
      )
    ],
    Advanced: [
      text(
        'Explain Write-Ahead Logging (WAL) and Two-Phase Locking (2PL) in DBMS internals.',
        ['wal', 'two-phase locking', 'deadlock', 'recovery', 'serializability'],
        'WAL records changes in durable logs before modifying data pages for crash recovery; 2PL acquires locks in a growing phase and releases in a shrinking phase to ensure conflict serializability.',
        ['dbms', 'internals', 'concurrency']
      )
    ]
  },

  'Operating Systems': {
    Beginner: [
      mcq(
        'Which scheduling algorithm can cause starvation for long processes if short jobs keep arriving?',
        ['Round Robin', 'FCFS', 'Shortest Job First (SJF)', 'FIFO'],
        2,
        'SJF prioritizes short bursts, which can indefinitely delay long CPU-bound jobs without aging.',
        ['os', 'scheduling', 'cpu']
      ),
      text(
        'Explain the difference between a process and a thread.',
        ['process', 'thread', 'memory space', 'context switch', 'shared'],
        'A process is an isolated execution unit with its own virtual memory space, while threads share a process’s heap/code while maintaining separate stacks and registers.',
        ['os', 'processes', 'threads'],
        'Node.js Worker Threads share an address space; Cluster spawns separate processes.',
        ['Why is switching between threads faster than switching between processes?']
      )
    ],
    Intermediate: [
      text(
        'What are the four Coffman conditions required for a deadlock to occur?',
        ['mutual exclusion', 'hold and wait', 'no preemption', 'circular wait', 'deadlock'],
        'Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait simultaneously; breaking any one prevents deadlock.',
        ['os', 'deadlock', 'concurrency'],
        'Always acquire Lock A before Lock B to break Circular Wait.',
        ['How does deadlock avoidance (Banker’s algorithm) differ from prevention?']
      )
    ],
    Advanced: [
      text(
        'Explain virtual memory, paging, TLB, and page faults.',
        ['virtual memory', 'paging', 'tlb', 'page fault', 'mmu'],
        'Virtual addresses are translated by the MMU via page tables cached in the TLB; accessing an unmapped page triggers a page fault handled by the OS.',
        ['os', 'memory', 'paging'],
        'Thrashing occurs when the working set exceeds physical RAM.',
        ['How does copy-on-write work during `fork()`?']
      )
    ]
  },

  'Computer Networks': {
    Beginner: [
      mcq(
        'Which transport-layer protocol provides reliable, ordered, connection-oriented delivery?',
        ['UDP', 'TCP', 'ICMP', 'ARP'],
        1,
        'TCP uses a three-way handshake, sequence numbers, ACKs, and congestion control for reliable delivery.',
        ['networking', 'tcp', 'protocols']
      ),
      text(
        'Walk through what happens when you type a URL into a browser and press Enter.',
        ['dns', 'tcp', 'tls', 'http', 'server'],
        'The browser resolves the domain via DNS, opens a TCP connection (plus TLS handshake for HTTPS), sends an HTTP request, and renders the server’s HTML/JSON response.',
        ['networking', 'http', 'dns'],
        'DNS -> TCP SYN/SYN-ACK/ACK -> TLS -> GET / -> 200 OK',
        ['Where do CDNs and browser caches short-circuit this flow?']
      )
    ],
    Intermediate: [
      text(
        'Compare HTTP/1.1, HTTP/2, and HTTP/3.',
        ['multiplexing', 'head-of-line', 'quic', 'udp', 'header compression'],
        'HTTP/2 introduces multiplexing and HPACK over one TCP connection; HTTP/3 moves to QUIC over UDP to eliminate TCP head-of-line blocking.',
        ['networking', 'http', 'performance']
      )
    ],
    Advanced: [
      text(
        'Explain how TLS 1.3 handshake establishes an encrypted session and verifies identity.',
        ['tls', 'certificate', 'diffie-hellman', 'symmetric', 'asymmetric'],
        'TLS 1.3 uses ephemeral Diffie-Hellman key exchange in 1-RTT to derive symmetric session keys while verifying the server’s X.509 certificate chain.',
        ['networking', 'security', 'tls']
      )
    ]
  },

  OOP: {
    Beginner: [
      mcq(
        'Which OOP principle exposes only essential features while hiding internal implementation details?',
        ['Inheritance', 'Abstraction', 'Polymorphism', 'Overloading'],
        1,
        'Abstraction hides implementation complexity behind clean interfaces.',
        ['oop', 'abstraction', 'design']
      ),
      text(
        'Explain the four pillars of Object-Oriented Programming with brief examples.',
        ['encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'class'],
        'Encapsulation bundles data and methods with access control; Abstraction exposes clean interfaces; Inheritance reuses behavior; Polymorphism allows one interface for multiple implementations.',
        ['oop', 'pillars', 'software design'],
        'PaymentProcessor interface implemented by StripeProcessor and RazorpayProcessor.',
        ['When should you prefer composition over inheritance?']
      )
    ],
    Intermediate: [
      text(
        'Explain the SOLID principles and why the Dependency Inversion Principle improves testability.',
        ['single responsibility', 'open closed', 'liskov', 'interface segregation', 'dependency inversion'],
        'SOLID guides modular design; Dependency Inversion relies on abstractions rather than concrete classes, allowing unit tests to inject mocks easily.',
        ['oop', 'solid', 'architecture']
      )
    ],
    Advanced: [
      text(
        'Compare Strategy, Factory, and Singleton design patterns and pitfalls of Singleton.',
        ['strategy', 'factory', 'singleton', 'coupling', 'testing'],
        'Strategy swaps algorithms at runtime, Factory centralizes object creation, and Singleton restricts a class to one instance—which can introduce hidden global state and complicate testing.',
        ['oop', 'design patterns', 'architecture']
      )
    ]
  },

  DSA: {
    Beginner: [
      mcq(
        'Which data structure follows Last-In-First-Out (LIFO) ordering?',
        ['Queue', 'Stack', 'Heap', 'Trie'],
        1,
        'A Stack pushes and pops elements from the same top end in LIFO order.',
        ['dsa', 'stack', 'data structures']
      ),
      text(
        'Explain time complexity and Big-O notation with examples of O(1), O(log n), and O(n).',
        ['big o', 'time complexity', 'constant', 'logarithmic', 'linear'],
        'Big-O describes upper-bound growth as input size `n` increases: array indexing is O(1), binary search is O(log n), and single-pass array scan is O(n).',
        ['dsa', 'complexity', 'algorithms'],
        'Binary search halves the search space each step -> O(log n).',
        ['What is amortized O(1) time in dynamic arrays?']
      )
    ],
    Intermediate: [
      text(
        'Compare BFS and DFS graph traversals and when to use each.',
        ['bfs', 'dfs', 'queue', 'stack', 'shortest path'],
        'BFS explores level-by-level using a Queue and finds unweighted shortest paths; DFS explores deeply via Stack/recursion and suits cycle detection and topological sorting.',
        ['dsa', 'graphs', 'traversal']
      )
    ],
    Advanced: [
      text(
        'Explain Dynamic Programming: overlapping subproblems, optimal substructure, memoization vs tabulation.',
        ['dynamic programming', 'memoization', 'tabulation', 'subproblem', 'optimal substructure'],
        'DP solves problems built from overlapping optimal subproblems—top-down memoization caches recursive calls, while bottom-up tabulation fills an iterative table.',
        ['dsa', 'dynamic programming', 'optimization']
      )
    ]
  },

  'AI/ML': {
    Beginner: [
      mcq(
        'Which evaluation metric is best for imbalanced binary classification where false negatives are costly?',
        ['Accuracy alone', 'Recall / F1-score', 'R-squared', 'Silhouette score'],
        1,
        'Accuracy can be misleading on imbalanced classes; Recall and F1 capture minority-class performance.',
        ['ai/ml', 'metrics', 'classification']
      ),
      text(
        'Explain overfitting vs underfitting and how to prevent overfitting.',
        ['overfitting', 'underfitting', 'regularization', 'cross validation', 'generalization'],
        'Overfitting memorizes training noise and fails on unseen data; prevent it with train/test splits, cross-validation, L1/L2 regularization, and simpler models.',
        ['ai/ml', 'generalization', 'regularization'],
        'Logistic Regression uses L2 penalty to keep weights small.',
        ['What is the bias-variance trade-off?']
      )
    ],
    Intermediate: [
      text(
        'Explain how K-means clustering works and how you choose K.',
        ['k-means', 'centroid', 'euclidean', 'convergence', 'elbow'],
        'K-means initializes K centroids, assigns points to nearest centroids, recomputes centroid means until convergence; K can be chosen via elbow method or silhouette score.',
        ['ai/ml', 'clustering', 'k-means'],
        'Partitioning topic scores into Weak and Strong clusters with K=2.',
        ['Why is K-means sensitive to initialization and feature scaling?']
      )
    ],
    Advanced: [
      text(
        'Derive or explain Logistic Regression: sigmoid function, log-loss, and gradient descent.',
        ['sigmoid', 'log loss', 'gradient descent', 'probability', 'binary'],
        'Logistic Regression maps a linear combination through the sigmoid `1 / (1 + e^-z)` to output probabilities in (0,1), trained by minimizing binary cross-entropy via gradient descent.',
        ['ai/ml', 'logistic regression', 'optimization'],
        'P(y=1|x) = sigmoid(w·x + b)',
        ['Why must linear weights be regularized when training on small datasets?']
      )
    ]
  }
};

module.exports = technicalBank;
