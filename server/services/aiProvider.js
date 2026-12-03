require('dotenv').config();
const Groq = require('groq-sdk');
const OpenAI = require('openai');
const config = require('../config/config');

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

function getStatus() {
  return {
    enabled: isEnabled(),
    primary: {
      name: 'groq',
      configured: !!groqClient,
      model: config.groqModel
    },
    fallback: {
      name: 'openai',
      configured: !!openaiClient,
      model: config.openaiModel
    }
  };
}

async function complete({ system, prompt, messages, temperature = 0.7, maxTokens = 1200 }) {
  const chatMessages = Array.isArray(messages) && messages.length > 0
    ? messages
    : [
        { role: 'system', content: system || 'You are a helpful AI interview coach.' },
        { role: 'user', content: prompt }
      ];

  if (groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: chatMessages,
        model: config.groqModel || 'llama-3.1-8b-instant',
        temperature,
        max_tokens: maxTokens
      });
      return response.choices[0].message.content;
    } catch (error) {
      console.error('Groq API error:', error.message);
      if (openaiClient) {
        return fallbackToOpenAI(chatMessages, temperature, maxTokens);
      }
      throw error;
    }
  }

  if (openaiClient) {
    return fallbackToOpenAI(chatMessages, temperature, maxTokens);
  }

  throw new Error('No AI provider configured');
}

async function fallbackToOpenAI(chatMessages, temperature, maxTokens) {
  const response = await openaiClient.chat.completions.create({
    messages: chatMessages,
    model: config.openaiModel || 'gpt-4o-mini',
    temperature,
    max_tokens: maxTokens
  });
  return response.choices[0].message.content;
}

module.exports = {
  isEnabled,
  getStatus,
  complete
};
