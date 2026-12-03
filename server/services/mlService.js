const ROLE_SKILL_MATRIX = {
  'Frontend Developer': ['react', 'javascript', 'html', 'css', 'typescript', 'redux', 'webpack', 'testing', 'accessibility'],
  'Backend Developer': ['nodejs', 'express', 'database', 'api', 'authentication', 'security', 'microservices', 'caching', 'sql'],
  'Full Stack Developer': ['react', 'nodejs', 'express', 'mongodb', 'javascript', 'database', 'api', 'html', 'css', 'git'],
  'MERN Stack': ['mongodb', 'express', 'react', 'nodejs', 'mongoose', 'jwt', 'rest', 'redux', 'tailwind'],
  'Java Developer': ['java', 'spring', 'hibernate', 'maven', 'sql', 'oop', 'multithreading', 'collections', 'jvm'],
  'Cyber Security Analyst': ['security', 'networking', 'penetration', 'encryption', 'firewall', 'compliance', 'owasp', 'tls'],
  'Data Analyst': ['python', 'sql', 'excel', 'visualization', 'statistics', 'machine learning', 'data', 'pandas'],
  'AI/ML Engineer': ['python', 'machine learning', 'tfidf', 'logistic regression', 'kmeans', 'nlp', 'deep learning', 'evaluation'],
  'HR Interview': ['communication', 'leadership', 'teamwork', 'problem-solving', 'adaptability', 'star', 'conflict'],
  'System Design': ['scalability', 'architecture', 'database', 'caching', 'load balancing', 'microservices', 'sharding'],
  'DSA Round': ['algorithms', 'data structures', 'complexity', 'arrays', 'trees', 'graphs', 'dynamic programming', 'hashing'],
  'Company Specific': ['dsa', 'system design', 'projects', 'oop', 'dbms', 'communication']
};

const PASS_MARK = 60;

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'this', 'these', 'those', 'they', 'them', 'their', 'you', 'your',
  'we', 'our', 'i', 'me', 'my', 'can', 'could', 'would', 'should', 'have', 'had',
  'do', 'does', 'did', 'not', 'but', 'if', 'into', 'about', 'when', 'where', 'which'
]);

function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function buildTfIdfVectors(documents) {
  const tokenizedDocs = documents.map(tokenize);
  const vocab = new Map();

  tokenizedDocs.forEach((tokens) => {
    tokens.forEach((token) => {
      if (!vocab.has(token)) {
        vocab.set(token, vocab.size);
      }
    });
  });

  const numDocs = tokenizedDocs.length;
  const df = new Array(vocab.size).fill(0);

  tokenizedDocs.forEach((tokens) => {
    const seen = new Set(tokens);
    seen.forEach((token) => {
      df[vocab.get(token)] += 1;
    });
  });

  const idf = df.map((count) => Math.log((numDocs + 1) / (count + 1)) + 1);

  const vectors = tokenizedDocs.map((tokens) => {
    const vec = new Array(vocab.size).fill(0);
    if (tokens.length === 0) return vec;

    const tf = new Map();
    tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));

    tf.forEach((count, token) => {
      const idx = vocab.get(token);
      vec[idx] = (count / tokens.length) * idf[idx];
    });
    return vec;
  });

  return { vectors, vocab };
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length === 0 || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
}

function computeTextSimilarity(textA, textB) {
  const { vectors } = buildTfIdfVectors([textA || '', textB || '']);
  return cosineSimilarity(vectors[0], vectors[1]);
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Evaluates a candidate answer against a reference answer and expected keywords
 * using TF-IDF vectorization + Cosine Similarity.
 */
function scoreAnswer(answer, referenceAnswer = '', expectedKeywords = []) {
  const trimmed = String(answer || '').trim();
  const lowerAnswer = trimmed.toLowerCase();
  const tokens = tokenize(trimmed);

  const referenceCorpus = [referenceAnswer, ...(expectedKeywords || [])].filter(Boolean).join(' ');
  const { vectors } = buildTfIdfVectors([trimmed, referenceCorpus || trimmed]);
  const tfidfCosineSimilarity = referenceCorpus ? cosineSimilarity(vectors[0], vectors[1]) : 0;

  const keywords = Array.isArray(expectedKeywords) ? expectedKeywords.filter(Boolean) : [];
  const matchedKeywords = keywords.filter((kw) => lowerAnswer.includes(String(kw).toLowerCase()));
  const missingKeywords = keywords.filter((kw) => !lowerAnswer.includes(String(kw).toLowerCase()));
  const keywordCoverage = keywords.length > 0 ? matchedKeywords.length / keywords.length : 0;

  const lengthFactor = Math.min(1, tokens.length / 25);
  const structureIndicators = ['because', 'example', 'for instance', 'trade-off', 'complexity', 'therefore', 'first', 'second'];
  const structureHits = structureIndicators.filter((w) => lowerAnswer.includes(w)).length;
  const structureFactor = Math.min(1, structureHits / 2);

  const technicalAccuracy = clampScore(
    (keywordCoverage * 60) + (tfidfCosineSimilarity * 40)
  );
  const conceptualUnderstanding = clampScore(
    (tfidfCosineSimilarity * 55) + (keywordCoverage * 35) + (structureFactor * 10)
  );
  const relevance = clampScore(
    (tfidfCosineSimilarity * 50) + (keywordCoverage * 50)
  );
  const completeness = clampScore(
    (lengthFactor * 45) + (keywordCoverage * 40) + (tfidfCosineSimilarity * 15)
  );
  const communication = clampScore(
    25 + (lengthFactor * 45) + (structureFactor * 30)
  );
  const problemSolving = clampScore(
    20 + (structureFactor * 35) + (tfidfCosineSimilarity * 25) + (keywordCoverage * 20)
  );

  const overall = clampScore(
    technicalAccuracy * 0.25 +
    conceptualUnderstanding * 0.20 +
    relevance * 0.20 +
    completeness * 0.15 +
    communication * 0.10 +
    problemSolving * 0.10
  );

  const strengths = [];
  if (matchedKeywords.length > 0) {
    strengths.push(`Covered key concepts: ${matchedKeywords.slice(0, 4).join(', ')}`);
  }
  if (tfidfCosineSimilarity >= 0.35) {
    strengths.push(`Strong semantic alignment with reference answer (cosine similarity ${(tfidfCosineSimilarity * 100).toFixed(0)}%)`);
  }
  if (tokens.length >= 25) {
    strengths.push('Provided a sufficiently detailed explanation');
  }
  if (structureHits > 0) {
    strengths.push('Used reasoning or concrete examples to support the answer');
  }

  const weaknesses = [];
  const suggestions = [];
  if (missingKeywords.length > 0) {
    weaknesses.push(`Missed core terms: ${missingKeywords.slice(0, 4).join(', ')}`);
    suggestions.push(`Incorporate and explain: ${missingKeywords.slice(0, 4).join(', ')}`);
  }
  if (tokens.length < 15) {
    weaknesses.push('Response is too brief for an interview setting');
    suggestions.push('Expand with a concise definition, how it works internally, and a practical example');
  }
  if (structureHits === 0) {
    suggestions.push('Include a concrete example or trade-off to strengthen problem-solving clarity');
  }

  return {
    score: overall,
    accuracy: technicalAccuracy,
    technicalAccuracy,
    conceptualUnderstanding,
    relevance,
    completeness,
    communication,
    problemSolving,
    confidence: communication,
    tfidfCosineSimilarity,
    keywordCoverage: Number(keywordCoverage.toFixed(4)),
    matchedKeywords,
    missingConcepts: missingKeywords,
    weaknesses,
    suggestions: suggestions.length > 0 ? suggestions : ['Good coverage; consider adding complexity or edge-case notes'],
    strengths: strengths.length > 0 ? strengths : ['Attempted the question directly'],
    suggestedAnswer: referenceAnswer || '',
    recommendedTopics: missingKeywords.slice(0, 3),
    provider: 'ml-tfidf-cosine'
  };
}

function analyzeResumeFit(resumeText, targetRole, jobDescription = '') {
  const requiredSkills = ROLE_SKILL_MATRIX[targetRole] || ROLE_SKILL_MATRIX['Full Stack Developer'];
  const lowerResume = String(resumeText || '').toLowerCase();

  const matchedSkills = requiredSkills.filter((skill) => lowerResume.includes(skill.toLowerCase()));
  const missingSkills = requiredSkills.filter((skill) => !lowerResume.includes(skill.toLowerCase()));

  const fitScore = requiredSkills.length > 0
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 50;

  const presentSections = [];
  if (/\b(experience|employment|work history|internship)\b/i.test(resumeText)) presentSections.push('experience');
  if (/\b(education|university|college|b\.?tech|b\.?sc|degree)\b/i.test(resumeText)) presentSections.push('education');
  if (/\b(project|projects)\b/i.test(resumeText)) presentSections.push('project');
  if (/\b(skill|skills|technologies|tech stack)\b/i.test(resumeText)) presentSections.push('skill');
  if (/\b(certification|certifications|certificate)\b/i.test(resumeText)) presentSections.push('certification');

  const quantifiedAchievements = /\d+%|\d+\s*(years|yrs|months|projects|users|requests|ms|x)\b/i.test(resumeText);
  const completenessScore = Math.min(100, Math.round((presentSections.length / 4) * 80 + (quantifiedAchievements ? 20 : 0)));
  const atsScore = Math.min(100, Math.round(fitScore * 0.65 + completenessScore * 0.35));

  let jdMatchScore = null;
  if (jobDescription && jobDescription.trim().length > 10) {
    const sim = computeTextSimilarity(resumeText, jobDescription);
    jdMatchScore = Math.min(100, Math.round(sim * 130));
  }

  return {
    fitScore,
    atsScore,
    completenessScore,
    jdMatchScore,
    matchedSkills,
    missingSkills,
    presentSections,
    quantifiedAchievements,
    model: 'tfidf-skill-matrix-v2'
  };
}

function summarizeHistory(scores) {
  if (!Array.isArray(scores) || scores.length === 0) {
    return { average: 0, trend: 'stable', improvement: 0 };
  }

  const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

  let trend = 'stable';
  let improvement = 0;

  if (scores.length >= 2) {
    const windowSize = Math.min(3, Math.floor(scores.length / 2)) || 1;
    const recent = scores.slice(-windowSize);
    const earlier = scores.slice(0, -windowSize);
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlierAvg = earlier.length > 0 ? earlier.reduce((a, b) => a + b, 0) / earlier.length : recentAvg;

    improvement = Math.round(recentAvg - earlierAvg);

    if (improvement > 5) trend = 'improving';
    else if (improvement < -5) trend = 'declining';
  }

  return { average, trend, improvement };
}

function sigmoid(z) {
  const clamped = Math.max(-30, Math.min(30, z));
  return 1 / (1 + Math.exp(-clamped));
}

function extractReadinessFeatures(features) {
  const avgNorm = (Number(features.average) || 0) / 100;
  const trendNorm = Math.max(0, Math.min(1, ((Number(features.improvement) || 0) + 50) / 100));
  const volumeNorm = Math.min(1, (Number(features.totalInterviews) || 0) / 10);
  return [avgNorm, trendNorm, volumeNorm];
}

/**
 * Trains a binary Logistic Regression classifier via L2-regularized gradient descent
 * on the candidate's actual historical interview samples.
 */
function trainReadinessModel(samples) {
  if (!Array.isArray(samples) || samples.length < 3) {
    return {
      type: 'insufficient-history',
      threshold: PASS_MARK,
      weights: [0, 0, 0],
      bias: 0,
      samples: Array.isArray(samples) ? samples.length : 0,
      hasBothClasses: false
    };
  }

  const labels = samples.map((s) => (s.label ? 1 : 0));
  const positives = labels.filter((l) => l === 1).length;
  const hasBothClasses = positives > 0 && positives < labels.length;

  const X = samples.map(extractReadinessFeatures);
  const weights = [0.5, 0.2, 0.1];
  let bias = -0.3;
  const lr = 0.25;
  const l2 = 0.01;
  const epochs = 250;

  for (let epoch = 0; epoch < epochs; epoch += 1) {
    const gradW = [0, 0, 0];
    let gradB = 0;

    for (let i = 0; i < X.length; i += 1) {
      const x = X[i];
      const z = x[0] * weights[0] + x[1] * weights[1] + x[2] * weights[2] + bias;
      const pred = sigmoid(z);
      const err = pred - labels[i];

      gradW[0] += err * x[0];
      gradW[1] += err * x[1];
      gradW[2] += err * x[2];
      gradB += err;
    }

    for (let j = 0; j < weights.length; j += 1) {
      weights[j] -= lr * ((gradW[j] / X.length) + l2 * weights[j]);
    }
    bias -= lr * (gradB / X.length);
  }

  return {
    type: 'logistic-regression',
    threshold: PASS_MARK,
    weights: weights.map((w) => Number(w.toFixed(4))),
    bias: Number(bias.toFixed(4)),
    passRate: Number((positives / labels.length).toFixed(4)),
    samples: labels.length,
    hasBothClasses
  };
}

/**
 * Predicts interview readiness with explicit confidence and sample-size limitations.
 */
function predictReadiness(model, features) {
  const totalInterviews = Number(features.totalInterviews) || 0;
  const average = Number(features.average) || 0;

  if (!model || model.type !== 'logistic-regression' || totalInterviews < 3) {
    const heuristicScore = totalInterviews === 0 ? 0 : clampScore(average);
    const confidence = totalInterviews === 0 ? 0.1 : Math.min(0.45, 0.15 + totalInterviews * 0.1);
    return {
      score: heuristicScore,
      probability: Number((heuristicScore / 100).toFixed(3)),
      ready: totalInterviews > 0 && heuristicScore >= PASS_MARK,
      confidence: Number(confidence.toFixed(2)),
      modelType: 'insufficient-history',
      sampleCount: totalInterviews,
      limitations: totalInterviews === 0
        ? 'No completed interviews yet. Complete at least 3 interviews to train your personal Logistic Regression readiness model.'
        : `Only ${totalInterviews} completed interview(s) recorded. Logistic Regression requires at least 3 interviews; showing baseline average until more data is collected.`
    };
  }

  const x = extractReadinessFeatures(features);
  const z = x[0] * model.weights[0] + x[1] * model.weights[1] + x[2] * model.weights[2] + model.bias;
  const logisticProb = sigmoid(z);
  // Blend personal logistic probability with actual average when single-class history exists
  const blendedProb = model.hasBothClasses
    ? logisticProb
    : 0.5 * logisticProb + 0.5 * (average / 100);

  const score = clampScore(blendedProb * 100);
  const confidence = Math.min(0.88, 0.4 + totalInterviews * 0.04 + (model.hasBothClasses ? 0.12 : 0));

  return {
    score,
    probability: Number(blendedProb.toFixed(3)),
    ready: score >= PASS_MARK,
    confidence: Number(confidence.toFixed(2)),
    modelType: 'logistic-regression',
    sampleCount: totalInterviews,
    limitations: model.hasBothClasses
      ? `Trained on your ${totalInterviews} completed interview(s). Reflects platform practice scores only and not external hiring outcomes.`
      : `Trained on ${totalInterviews} interview(s), all in one outcome class (${average >= PASS_MARK ? 'passing' : 'below pass mark'}); confidence improves once varied sessions are recorded.`
  };
}

/**
 * 1D/2D K-means clustering (k = 2) separating topics into Weak and Strong clusters.
 */
function clusterTopics(topics) {
  if (!Array.isArray(topics) || topics.length === 0) {
    return { weak: [], strong: [], boundary: PASS_MARK, centroids: [0, 0], iterations: 0, model: 'kmeans-v2' };
  }

  // Aggregate duplicate topic entries by average score
  const aggregated = new Map();
  topics.forEach((entry) => {
    const name = String(entry.topic || 'unknown').trim();
    const score = Number(entry.score);
    const validScore = Number.isFinite(score) ? score : 50;
    const attempts = Number(entry.attempts) || 1;

    if (!aggregated.has(name)) {
      aggregated.set(name, { topic: name, totalScore: validScore * attempts, attempts });
    } else {
      const prev = aggregated.get(name);
      prev.totalScore += validScore * attempts;
      prev.attempts += attempts;
    }
  });

  const scoredTopics = Array.from(aggregated.values()).map((item) => ({
    topic: item.topic,
    score: Math.round(item.totalScore / item.attempts),
    attempts: item.attempts
  }));

  if (scoredTopics.length === 1) {
    const only = scoredTopics[0];
    const isWeak = only.score < PASS_MARK;
    return {
      weak: isWeak ? [only] : [],
      strong: isWeak ? [] : [only],
      boundary: PASS_MARK,
      centroids: [only.score, only.score],
      iterations: 0,
      model: 'kmeans-v2'
    };
  }

  // Deterministic initialization at min and max scores
  const scores = scoredTopics.map((t) => t.score);
  let cWeak = Math.min(...scores);
  let cStrong = Math.max(...scores);

  if (cWeak === cStrong) {
    const isWeak = cWeak < PASS_MARK;
    return {
      weak: isWeak ? scoredTopics : [],
      strong: isWeak ? [] : scoredTopics,
      boundary: PASS_MARK,
      centroids: [cWeak, cStrong],
      iterations: 1,
      model: 'kmeans-v2'
    };
  }

  let assignments = new Array(scoredTopics.length).fill(0);
  let iterations = 0;

  for (let iter = 0; iter < 25; iter += 1) {
    iterations += 1;
    let changed = false;

    for (let i = 0; i < scoredTopics.length; i += 1) {
      const s = scoredTopics[i].score;
      const cluster = Math.abs(s - cWeak) <= Math.abs(s - cStrong) ? 0 : 1;
      if (cluster !== assignments[i]) {
        assignments[i] = cluster;
        changed = true;
      }
    }

    const cluster0 = scoredTopics.filter((_, idx) => assignments[idx] === 0);
    const cluster1 = scoredTopics.filter((_, idx) => assignments[idx] === 1);

    if (cluster0.length > 0) {
      cWeak = cluster0.reduce((sum, t) => sum + t.score, 0) / cluster0.length;
    }
    if (cluster1.length > 0) {
      cStrong = cluster1.reduce((sum, t) => sum + t.score, 0) / cluster1.length;
    }

    if (!changed) break;
  }

  const weak = scoredTopics
    .filter((_, idx) => assignments[idx] === 0)
    .sort((a, b) => a.score - b.score);
  const strong = scoredTopics
    .filter((_, idx) => assignments[idx] === 1)
    .sort((a, b) => b.score - a.score);

  return {
    weak,
    strong,
    boundary: Math.round((cWeak + cStrong) / 2),
    centroids: [Math.round(cWeak), Math.round(cStrong)],
    iterations,
    model: 'kmeans-v2'
  };
}

function recommendDifficulty(scores, currentDifficulty = 'Beginner') {
  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const current = levels.includes(currentDifficulty) ? currentDifficulty : 'Beginner';

  if (!Array.isArray(scores) || scores.length < 2) return current;

  const recentScores = scores.slice(-3);
  const avgScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
  const currentIndex = levels.indexOf(current);

  if (avgScore >= 78 && currentIndex < levels.length - 1) {
    return levels[currentIndex + 1];
  }
  if (avgScore < 55 && currentIndex > 0) {
    return levels[currentIndex - 1];
  }
  return current;
}

function recommendDifficultyWithReason(scores, currentDifficulty = 'Beginner') {
  const nextDifficulty = recommendDifficulty(scores, currentDifficulty);
  const recentScores = Array.isArray(scores) ? scores.slice(-3) : [];
  const avgScore = recentScores.length > 0
    ? Math.round(recentScores.reduce((a, b) => a + b, 0) / recentScores.length)
    : 0;

  let reason = `Maintaining ${nextDifficulty} level based on current practice history.`;
  if (nextDifficulty !== currentDifficulty && recentScores.length >= 2) {
    reason = avgScore >= 78
      ? `Recent average (${avgScore}%) exceeds 78%; stepping up to ${nextDifficulty}.`
      : `Recent average (${avgScore}%) is below 55%; stepping back to ${nextDifficulty} for revision.`;
  }

  return { nextDifficulty, recentAverage: avgScore, reason };
}

module.exports = {
  ROLE_SKILL_MATRIX,
  PASS_MARK,
  tokenize,
  buildTfIdfVectors,
  cosineSimilarity,
  computeTextSimilarity,
  analyzeResumeFit,
  scoreAnswer,
  summarizeHistory,
  trainReadinessModel,
  predictReadiness,
  clusterTopics,
  recommendDifficulty,
  recommendDifficultyWithReason
};
