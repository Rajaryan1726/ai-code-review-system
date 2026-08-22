import OpenAI from 'openai';
import { SYSTEM_PROMPT, buildUserPrompt, guessLanguageFromFilename } from './prompts.js';
import { config } from '../config/index.js';

const client = new OpenAI({ apiKey: config.openaiApiKey });

const SEVERITY_LEVELS = ['critical', 'high', 'medium', 'low', 'info'];

export async function reviewCode({ code, filename, language }) {
  if (!code || code.trim() === '') {
    throw new Error('code must not be empty');
  }

  if (code.length > config.maxCodeChars) {
    throw new Error(
      `code too large: ${code.length} chars (max ${config.maxCodeChars})`
    );
  }

  const resolvedLanguage = language || guessLanguageFromFilename(filename);

  let response;
  try {
    response = await client.chat.completions.create({
      model: config.openaiModel,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt({ code, filename, language: resolvedLanguage }) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    });
  } catch (err) {
    throw new Error(`LLM request failed: ${err.message}`);
  }

  const rawText = response.choices[0].message.content;

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(`LLM returned invalid JSON: ${rawText.slice(0, 200)}`);
  }

  const issues = (parsed.issues || []).map((issue) => ({
    ...issue,
    line: issue.line ?? null,
    suggestion: issue.suggestion ?? null,
    source: 'llm',
  }));

  const issueCountBySeverity = Object.fromEntries(
    SEVERITY_LEVELS.map((level) => [level, 0])
  );
  for (const issue of issues) {
    if (issueCountBySeverity[issue.severity] !== undefined) {
      issueCountBySeverity[issue.severity] += 1;
    }
  }

  return {
    filename: filename ?? null,
    summary: parsed.summary,
    issues,
    issueCountBySeverity,
  };
}

export async function reviewCodeWithStaticAnalysis(input) {
  // TODO Module 8: merge eslint/security-linter findings here
  return reviewCode(input);
}
