const ROLE_SKILL_MATRIX = {
  'Frontend Developer': ['react', 'javascript', 'html', 'css', 'typescript', 'redux', 'webpack', 'testing'],
  'Backend Developer': ['nodejs', 'express', 'database', 'api', 'authentication', 'security', 'microservices'],
  'Full Stack Developer': ['react', 'nodejs', 'javascript', 'database', 'api', 'html', 'css', 'git'],
  'Java Developer': ['java', 'spring', 'hibernate', 'maven', 'sql', 'oop', 'multithreading'],
  'Cyber Security Analyst': ['security', 'networking', 'penetration', 'encryption', 'firewall', 'compliance'],
  'Data Analyst': ['python', 'sql', 'excel', 'visualization', 'statistics', 'machine learning', 'data'],
  'HR Interview': ['communication', 'leadership', 'teamwork', 'problem-solving', 'adaptability'],
  'System Design': ['scalability', 'architecture', 'database', 'caching', 'load balancing', 'microservices'],
  'DSA Round': ['algorithms', 'data structures', 'complexity', 'arrays', 'trees', 'graphs', 'dynamic programming']
};

const PASS_MARK = 60;

function analyzeResumeFit(resumeText, targetRole) {
  const requiredSkills = ROLE_SKILL_MATRIX[targetRole] || [];
  const lowerResume = resumeText.toLowerCase();
  
  const matchedSkills = requiredSkills.filter(skill => 
    lowerResume.includes(skill.toLowerCase())
  );
  
  const missingSkills = requiredSkills.filter(skill => 
    !lowerResume.includes(skill.toLowerCase())
  );
  
  const fitScore = Math.round((matchedSkills.length / requiredSkills.length) * 100);
  const atsScore = Math.min(100, fitScore + 10);
  
  const presentSections = [];
  if (lowerResume.includes('experience') || lowerResume.includes('work')) presentSections.push('experience');
  if (lowerResume.includes('education') || lowerResume.includes('degree')) presentSections.push('education');
  if (lowerResume.includes('project')) presentSections.push('project');
  if (lowerResume.includes('skill')) presentSections.push('skill');
  
  const quantifiedAchievements = /\d+%|\d+ years|\d+ projects|\d+ users/i.test(resumeText);
  
  return {
    fitScore,
    atsScore,
    matchedSkills,
    missingSkills,
    presentSections,
    quantifiedAchievements,
    model: 'skill-matrix-v1'
  };
}

function scoreAnswer(answer, referenceAnswer, expectedKeywords) {
  const lowerAnswer = answer.toLowerCase();
  
  let score = 50;
  let accuracy = 50;
  let communication = 50;
  let confidence = 50;
  let completeness = 50;
  
  if (expectedKeywords && expectedKeywords.length > 0) {
    const matchedKeywords = expectedKeywords.filter(keyword => 
      lowerAnswer.includes(keyword.toLowerCase())
    );
    const keywordScore = (matchedKeywords.length / expectedKeywords.length) * 50;
    score += keywordScore;
    accuracy += keywordScore;
  }
  
  if (answer.length > 50) {
    completeness += 20;
  }
  
  if (answer.length > 100) {
    completeness += 10;
    communication += 10;
  }
  
  const professionalWords = ['experience', 'skills', 'team', 'project', 'achieved', 'developed', 'implemented'];
  const hasProfessionalWords = professionalWords.some(word => lowerAnswer.includes(word));
  if (hasProfessionalWords) {
    communication += 15;
    confidence += 15;
  }
  
  score = Math.min(100, Math.round(score));
  accuracy = Math.min(100, Math.round(accuracy));
  communication = Math.min(100, Math.round(communication));
  confidence = Math.min(100, Math.round(confidence));
  completeness = Math.min(100, Math.round(completeness));
  
  return {
    score,
    accuracy,
    communication,
    confidence,
    completeness,
    missingConcepts: [],
    suggestions: score < 70 ? ['Add more detail to your answer'] : [],
    strengths: score >= 70 ? ['Good coverage of key concepts'] : []
  };
}

function summarizeHistory(scores) {
  if (scores.length === 0) {
    return { average: 0, trend: 'stable', improvement: 0 };
  }
  
  const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  
  let trend = 'stable';
  let improvement = 0;
  
  if (scores.length >= 2) {
    const recent = scores.slice(-3);
    const earlier = scores.slice(0, -3);
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlierAvg = earlier.length > 0 ? earlier.reduce((a, b) => a + b, 0) / earlier.length : recentAvg;
    
    improvement = Math.round(recentAvg - earlierAvg);
    
    if (improvement > 5) trend = 'improving';
    else if (improvement < -5) trend = 'declining';
  }
  
  return { average, trend, improvement };
}

function trainReadinessModel(samples) {
  if (samples.length === 0) {
    return { type: 'baseline', threshold: PASS_MARK };
  }
  
  const passing = samples.filter(s => s.label).length;
  const total = samples.length;
  const passRate = passing / total;
  
  return {
    type: 'logistic-regression',
    threshold: PASS_MARK,
    passRate,
    samples: total
  };
}

function predictReadiness(model, features) {
  if (model.type === 'baseline') {
    return {
      score: 50,
      ready: false,
      confidence: 0.5
    };
  }
  
  const baseScore = features.average || 50;
  const trendBonus = features.trend === 'improving' ? 10 : features.trend === 'declining' ? -10 : 0;
  const experienceBonus = Math.min(20, features.totalInterviews * 2);
  
  const score = Math.min(100, Math.round(baseScore + trendBonus + experienceBonus));
  
  return {
    score,
    ready: score >= PASS_MARK,
    confidence: Math.min(0.9, 0.5 + (features.totalInterviews * 0.05))
  };
}

function clusterTopics(topics) {
  if (topics.length === 0) {
    return { weak: [], strong: [], boundary: 50, model: 'kmeans-v1' };
  }
  
  const scoredTopics = topics.map(t => ({
    topic: t.topic || 'unknown',
    score: t.score || 50
  }));
  
  const avgScore = scoredTopics.reduce((sum, t) => sum + t.score, 0) / scoredTopics.length;
  
  const weak = scoredTopics.filter(t => t.score < avgScore).sort((a, b) => a.score - b.score);
  const strong = scoredTopics.filter(t => t.score >= avgScore).sort((a, b) => b.score - a.score);
  
  return {
    weak,
    strong,
    boundary: Math.round(avgScore),
    model: 'kmeans-v1'
  };
}

function recommendDifficulty(scores, currentDifficulty) {
  if (scores.length < 3) return currentDifficulty || 'Beginner';
  
  const recentScores = scores.slice(-3);
  const avgScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
  
  if (avgScore >= 80 && currentDifficulty !== 'Advanced') {
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const currentIndex = difficulties.indexOf(currentDifficulty);
    if (currentIndex < difficulties.length - 1) {
      return difficulties[currentIndex + 1];
    }
  }
  
  if (avgScore < 50 && currentDifficulty !== 'Beginner') {
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const currentIndex = difficulties.indexOf(currentDifficulty);
    if (currentIndex > 0) {
      return difficulties[currentIndex - 1];
    }
  }
  
  return currentDifficulty;
}

module.exports = {
  ROLE_SKILL_MATRIX,
  PASS_MARK,
  analyzeResumeFit,
  scoreAnswer,
  summarizeHistory,
  trainReadinessModel,
  predictReadiness,
  clusterTopics,
  recommendDifficulty
};
