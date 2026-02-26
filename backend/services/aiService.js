const axios = require('axios');

const { AI_API_KEY } = process.env;

if (!AI_API_KEY) {
  console.warn('Warning: AI_API_KEY is not set. AI features will not work until it is configured.');
}

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o-mini';

async function callOpenAi(messages) {
  if (!AI_API_KEY) {
    const error = new Error('AI API key is not configured');
    error.status = 500;
    throw error;
  }

  const response = await axios.post(
    OPENAI_API_URL,
    {
      model: DEFAULT_MODEL,
      messages,
    },
    {
      headers: {
        Authorization: `Bearer ${AI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    },
  );

  const choice = response.data.choices && response.data.choices[0];
  const content = choice && choice.message && choice.message.content;

  return content || '';
}

async function improveContent({ title, content }) {
  const prompt = `
You are an assistant helping to improve technical articles.

Given the following article content, rewrite it to:
- Improve clarity
- Fix grammar
- Keep the same technical meaning
- Make it slightly more concise

Also, suggest a better title if appropriate.

Return your answer as JSON with fields: "title" and "content".

Current title: ${title || '(no title)'}

Content:
${content}
`.trim();

  const raw = await callOpenAi([
    { role: 'system', content: 'You are an expert technical editor for programming articles.' },
    { role: 'user', content: prompt },
  ]);

  try {
    const parsed = JSON.parse(raw);
    return {
      improvedTitle: parsed.title || title || '',
      improvedContent: parsed.content || content || '',
    };
  } catch (e) {
    return {
      improvedTitle: title || '',
      improvedContent: raw || content,
    };
  }
}

async function summarize({ content }) {
  const prompt = `
Summarize the following technical article in 1-3 sentences.
The summary should be suitable for showing on a card in a list of articles.

Article content:
${content}
`.trim();

  const summary = await callOpenAi([
    { role: 'system', content: 'You create concise summaries for technical programming articles.' },
    { role: 'user', content: prompt },
  ]);

  return summary;
}

async function suggestTags({ content }) {
  const prompt = `
Based on the following technical article content, suggest 3-8 relevant tags.
Return your answer as a JSON array of strings. Do not include any explanation.

Article content:
${content}
`.trim();

  const raw = await callOpenAi([
    { role: 'system', content: 'You suggest topic tags for technical articles.' },
    { role: 'user', content: prompt },
  ]);

  try {
    const tags = JSON.parse(raw);
    if (Array.isArray(tags)) {
      return tags.map((t) => String(t));
    }
  } catch (e) {
    // fall through
  }

  return [];
}

module.exports = {
  improveContent,
  summarize,
  suggestTags,
};