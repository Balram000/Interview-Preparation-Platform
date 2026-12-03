const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const aiProvider = require('../services/aiProvider');
const aiService = require('../services/aiService');
const ml = require('../services/mlService');
const asyncHandler = require('../utils/asyncHandler');
const { AppError } = require('../middlewares/errorHandler');

const KNOWN_SKILLS = [
  'javascript', 'typescript', 'react', 'redux', 'next.js', 'node.js', 'nodejs',
  'express', 'mongodb', 'mongoose', 'mysql', 'postgresql', 'sql', 'java', 'spring',
  'python', 'docker', 'kubernetes', 'aws', 'git', 'ci/cd', 'html', 'css', 'tailwind',
  'rest', 'graphql', 'jwt', 'redis', 'microservices', 'dsa', 'system design', 'machine learning'
];

function extractResumeSections(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const candidateName = lines[0] && lines[0].length <= 60 && !/@|http|\d{5}/i.test(lines[0])
    ? lines[0]
    : 'Candidate';

  const lower = String(text || '').toLowerCase();
  const skills = KNOWN_SKILLS.filter((skill) => lower.includes(skill));

  const extractMatchingLines = (pattern, max = 5) =>
    lines.filter((line) => pattern.test(line)).slice(0, max);

  const education = extractMatchingLines(/\b(b\.?tech|b\.?e|b\.?sc|m\.?tech|m\.?sc|bachelor|master|university|college|gpa|cgpa)\b/i);
  const experience = extractMatchingLines(/\b(intern|engineer|developer|analyst|experience|worked|company|inc\.|ltd)\b/i);
  const projects = extractMatchingLines(/\b(project|built|developed|architected|implemented|platform|app)\b/i);
  const certifications = extractMatchingLines(/\b(certified|certification|certificate|aws|coursera|udemy|oracle)\b/i);

  return {
    candidateName,
    skills: [...new Set(skills)],
    education,
    experience,
    projects,
    certifications
  };
}

function buildMlAnalysis(resumeText, targetRole, jobDescription, extracted) {
  const fit = ml.analyzeResumeFit(resumeText, targetRole, jobDescription);
  const projectQuestions = (extracted.projects.length > 0
    ? extracted.projects.slice(0, 2).map((p) => `Walk me through the architecture, database choices, and bottlenecks you faced in: "${p.slice(0, 90)}"`)
    : [`Describe your most complex ${targetRole} project and how you tested and deployed it.`]
  );
  projectQuestions.push(`If traffic on your primary ${targetRole} project grew 10x, what would you optimize first?`);

  return {
    score: fit.fitScore,
    atsScore: fit.atsScore,
    completenessScore: fit.completenessScore,
    jdMatchScore: fit.jdMatchScore,
    roleSuitability: fit.fitScore >= 75
      ? `Strong match for ${targetRole}`
      : fit.fitScore >= 50
        ? `Moderate match for ${targetRole}; address missing skills`
        : `Early-stage fit for ${targetRole}; add role-specific projects and keywords`,
    strengths: fit.matchedSkills.length > 0
      ? fit.matchedSkills.map((skill) => `Demonstrates ${skill}`)
      : ['Includes foundational technical context'],
    weaknesses: fit.missingSkills.map((skill) => `No clear evidence of ${skill}`),
    missingSkills: fit.missingSkills,
    suggestions: [
      fit.quantifiedAchievements ? 'Strong use of quantified metrics — keep highlighting measurable impact.' : 'Add measurable outcomes (e.g., latency reduced by 35%, 10k+ requests/day).',
      fit.missingSkills.length > 0 ? `Add ${targetRole} keywords where applicable: ${fit.missingSkills.slice(0, 5).join(', ')}` : 'Core role skills are well covered.',
      'Use action verbs and highlight trade-offs in project bullet points.'
    ],
    projectImprovements: [
      'State problem, tech stack, your specific ownership, and measurable result for each project.',
      'Include links to live demos or clean GitHub repositories.'
    ],
    formatting: {
      overall: fit.presentSections.length >= 3 ? 'Good' : 'Needs work',
      issues: ['experience', 'education', 'project', 'skill']
        .filter((section) => !fit.presentSections.includes(section))
        .map((section) => `Missing a clearly labeled ${section} section`)
    },
    keywords: {
      matched: fit.matchedSkills,
      missing: fit.missingSkills
    },
    interviewQuestions: projectQuestions
  };
}

exports.analyzeResume = asyncHandler(async (req, res) => {
  const { resumeText, targetRole, jobDescription = '', resumePdf, resumeFileName } = req.body;
  const role = targetRole || req.user?.targetRole || 'Full Stack Developer';

  let extractedText = resumeText ? String(resumeText).trim() : '';
  let fileName = resumeFileName || 'pasted-resume.txt';
  let fileSize = Buffer.byteLength(extractedText, 'utf8');

  if (req.file) {
    fileName = req.file.originalname;
    fileSize = req.file.size;
    try {
      const parsedPdf = await pdfParse(req.file.buffer);
      extractedText = String(parsedPdf.text || '').trim();
    } catch (err) {
      throw new AppError('Could not read text from the uploaded PDF file. Ensure it is a valid text-based PDF.', 400);
    }
  } else if (resumePdf && !extractedText) {
    const base64Data = String(resumePdf).replace(/^data:application\/pdf;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      throw new AppError('PDF exceeds 5MB limit', 400);
    }
    fileSize = buffer.length;
    try {
      const parsedPdf = await pdfParse(buffer);
      extractedText = String(parsedPdf.text || '').trim();
    } catch (err) {
      throw new AppError('Could not extract text from uploaded PDF. Please upload a valid PDF or paste resume text.', 400);
    }
  }

  if (!extractedText || extractedText.length < 20) {
    return res.status(400).json({
      success: false,
      message: 'Please provide resume text or a readable PDF with at least 20 characters.'
    });
  }

  const deterministicExtracted = extractResumeSections(extractedText);
  const mlBaseline = buildMlAnalysis(extractedText, role, jobDescription, deterministicExtracted);

  let finalExtracted = deterministicExtracted;
  let finalAnalysis = mlBaseline;
  let source = 'ml';

  if (aiProvider.isEnabled()) {
    const prompt = `Analyze this resume for a ${role} role${jobDescription ? ` against the following Job Description:\n${jobDescription.slice(0, 1500)}` : ''}.

Resume Text:
${extractedText.slice(0, 5000)}

Return strictly valid JSON in this exact schema:
{
  "extractedData": {
    "candidateName": "string",
    "skills": ["skill1"],
    "education": ["degree/school"],
    "experience": ["role/company summary"],
    "projects": ["project summary"],
    "certifications": ["cert"]
  },
  "analysis": {
    "score": 82,
    "atsScore": 78,
    "completenessScore": 85,
    "jdMatchScore": ${jobDescription ? 75 : null},
    "roleSuitability": "Clear suitability summary",
    "strengths": ["strength 1"],
    "weaknesses": ["weakness 1"],
    "missingSkills": ["missing skill 1"],
    "suggestions": ["suggestion 1"],
    "projectImprovements": ["project improvement 1"],
    "formatting": { "overall": "Good", "issues": [] },
    "keywords": { "matched": ["kw1"], "missing": ["kw2"] },
    "interviewQuestions": ["Question based on candidate projects 1", "Question 2"]
  }
}`;

    try {
      const raw = await aiProvider.complete({
        system: 'You are an expert ATS specialist and engineering hiring manager. Respond with valid JSON only.',
        prompt,
        temperature: 0.25,
        maxTokens: 1800
      });
      const parsed = aiService.extractJson(raw);
      if (parsed && parsed.analysis) {
        finalExtracted = {
          ...deterministicExtracted,
          ...(parsed.extractedData || {})
        };
        finalAnalysis = {
          ...mlBaseline,
          ...parsed.analysis,
          jdMatchScore: jobDescription ? (parsed.analysis.jdMatchScore ?? mlBaseline.jdMatchScore) : null
        };
        source = 'ai';
      }
    } catch (err) {
      console.error('AI resume analysis failed, falling back to TF-IDF ML analysis:', err.message);
    }
  }

  const savedResume = await Resume.create({
    user: req.user.id,
    fileName,
    fileSize,
    targetRole: role,
    jobDescription: String(jobDescription || '').slice(0, 2000),
    rawTextPreview: extractedText.slice(0, 600),
    extractedData: finalExtracted,
    analysis: finalAnalysis,
    source
  });

  res.status(200).json({
    success: true,
    resumeId: savedResume._id,
    extractedData: finalExtracted,
    analysis: finalAnalysis,
    source
  });
});

exports.getResumeHistory = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.status(200).json({
    success: true,
    count: resumes.length,
    resumes
  });
});

exports.getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id).lean();
  if (!resume) {
    return res.status(404).json({ success: false, message: 'Resume record not found' });
  }
  if (resume.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.status(200).json({ success: true, resume });
});

exports.deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) {
    return res.status(404).json({ success: false, message: 'Resume record not found' });
  }
  if (resume.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  await resume.deleteOne();
  res.status(200).json({ success: true, message: 'Resume analysis deleted' });
});
