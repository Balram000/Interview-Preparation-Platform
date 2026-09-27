require('dotenv').config();
const Groq = require('groq-sdk');
const OpenAI = require('openai');

let groqClient = null;
let openaiClient = null;

if (process.env.GROQ_API_KEY) {
  groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

if (process.env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function isEnabled() {
  return !!(groqClient || openaiClient);
}

async function complete({ system, prompt, temperature = 0.7, maxTokens = 1000 }) {
  if (groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt }
        ],
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature,
        max_tokens: maxTokens
      });
      return response.choices[0].message.content;
    } catch (error) {
      console.error('Groq API error:', error.message);
      if (openaiClient) {
        return fallbackToOpenAI(system, prompt, temperature, maxTokens);
      }
      throw error;
    }
  }

  if (openaiClient) {
    return fallbackToOpenAI(system, prompt, temperature, maxTokens);
  }

  throw new Error('No AI provider configured');
}

async function fallbackToOpenAI(system, prompt, temperature, maxTokens) {
  const response = await openaiClient.chat.completions.create({
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: prompt }
    ],
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature,
    max_tokens: maxTokens
  });
  return response.choices[0].message.content;
}

module.exports = {
  isEnabled,
  complete
};
