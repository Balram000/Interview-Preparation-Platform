require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'test' ? 'test-jwt-secret-for-jest-only' : '');

if (!jwtSecret && nodeEnv === 'production') {
  console.warn('WARNING: JWT_SECRET is not set in production environment.');
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-interview-prep',
  jwtSecret,
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  nodeEnv,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  maxUploadSizeBytes: Number(process.env.MAX_UPLOAD_SIZE_BYTES) || 5 * 1024 * 1024,
  resetTokenExpireMinutes: 15
};
