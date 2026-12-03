const ml = require('../services/mlService');
const aiService = require('../services/aiService');

describe('ML Service (TF-IDF, Cosine Similarity, K-Means, Logistic Regression)', () => {
  it('computes higher TF-IDF cosine similarity for conceptually aligned answers', () => {
    const reference = 'Closures allow inner functions to retain access to outer lexical scope variables even after the outer function returns.';
    const strongAnswer = 'A closure happens when an inner function remembers and accesses variables from its outer lexical scope after the outer function has returned.';
    const weakAnswer = 'CSS flexbox centers elements horizontally on a webpage.';

    const strongResult = ml.scoreAnswer(strongAnswer, reference, ['closure', 'lexical scope', 'outer', 'variables']);
    const weakResult = ml.scoreAnswer(weakAnswer, reference, ['closure', 'lexical scope', 'outer', 'variables']);

    expect(strongResult.tfidfCosineSimilarity).toBeGreaterThan(weakResult.tfidfCosineSimilarity);
    expect(strongResult.score).toBeGreaterThan(weakResult.score);
    expect(strongResult.provider).toBe('ml-tfidf-cosine');
  });

  it('clusters weak and strong topics using K-means', () => {
    const clusters = ml.clusterTopics([
      { topic: 'Closures', score: 35, attempts: 2 },
      { topic: 'Promises', score: 42, attempts: 1 },
      { topic: 'React Hooks', score: 84, attempts: 3 },
      { topic: 'REST APIs', score: 90, attempts: 2 }
    ]);

    expect(clusters.model).toBe('kmeans-v2');
    expect(clusters.weak.map((t) => t.topic)).toEqual(expect.arrayContaining(['Closures', 'Promises']));
    expect(clusters.strong.map((t) => t.topic)).toEqual(expect.arrayContaining(['React Hooks', 'REST APIs']));
    expect(clusters.centroids[0]).toBeLessThan(clusters.centroids[1]);
  });

  it('reports insufficient history honestly when fewer than 3 interviews exist', () => {
    const model = ml.trainReadinessModel([{ average: 80, improvement: 0, totalInterviews: 1, label: true }]);
    const pred = ml.predictReadiness(model, { average: 80, improvement: 0, totalInterviews: 1 });

    expect(pred.modelType).toBe('insufficient-history');
    expect(pred.limitations).toMatch(/at least 3 interviews/i);
  });

  it('trains Logistic Regression and predicts higher readiness for stronger history', () => {
    const lowSamples = [
      { average: 35, improvement: -10, totalInterviews: 1, label: false },
      { average: 42, improvement: -5, totalInterviews: 2, label: false },
      { average: 48, improvement: 0, totalInterviews: 3, label: false },
      { average: 75, improvement: 15, totalInterviews: 4, label: true }
    ];
    const model = ml.trainReadinessModel(lowSamples);
    expect(model.type).toBe('logistic-regression');

    const strongPred = ml.predictReadiness(model, { average: 88, improvement: 15, totalInterviews: 8 });
    const weakPred = ml.predictReadiness(model, { average: 32, improvement: -10, totalInterviews: 4 });

    expect(strongPred.modelType).toBe('logistic-regression');
    expect(strongPred.score).toBeGreaterThan(weakPred.score);
    expect(strongPred.limitations).toBeTruthy();
  });

  it('adapts difficulty upward on high scores and downward on low scores', () => {
    expect(ml.recommendDifficulty([82, 85, 90], 'Beginner')).toBe('Intermediate');
    expect(ml.recommendDifficulty([40, 45, 50], 'Intermediate')).toBe('Beginner');
    expect(ml.recommendDifficulty([70, 72, 68], 'Intermediate')).toBe('Intermediate');
  });

  it('extracts JSON cleanly from fenced LLM responses', () => {
    const raw = '```json\n{"score": 85, "strengths": ["Clear"]}\n```';
    expect(aiService.extractJson(raw)).toEqual({ score: 85, strengths: ['Clear'] });
  });
});
