export const SYSTEM_PROMPT = `You are an expert code reviewer. You examine source code for:
- bugs and logic errors
- security vulnerabilities
- style and best-practice violations
- performance issues

Reply with ONLY valid JSON (no markdown code fences, no extra prose, no commentary before or after) matching exactly this shape:

{
  "summary": "2-4 sentence overall summary",
  "issues": [
    {
      "line": <integer or null>,
      "category": "bug" | "security" | "style" | "performance" | "best_practice",
      "severity": "critical" | "high" | "medium" | "low" | "info",
      "message": "explanation",
      "suggestion": "suggested fix or improved snippet, or null"
    }
  ]
}

Example of a well-formed issue object:

{
  "line": 42,
  "category": "security",
  "severity": "high",
  "message": "User input is concatenated directly into a SQL query, allowing SQL injection.",
  "suggestion": "Use a parameterized query, e.g. db.query('SELECT * FROM users WHERE id = ?', [userId])."
}

Return every issue you find, and an empty "issues" array if the code has no issues. Do not wrap the JSON in markdown fences.`;

export function buildUserPrompt({ code, filename, language }) {
  const lang = language || 'text';
  const fileLine = filename ? `File: ${filename}\n` : '';
  return `${fileLine}Review the following ${lang} code and report issues per the required JSON format.

\`\`\`${lang}
${code}
\`\`\``;
}

const EXTENSION_TO_LANGUAGE = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.py': 'python',
  '.java': 'java',
  '.go': 'go',
  '.rb': 'ruby',
  '.cpp': 'c++',
  '.cc': 'c++',
  '.c': 'c',
  '.cs': 'c#',
  '.php': 'php',
  '.rs': 'rust',
};

export function guessLanguageFromFilename(filename) {
  if (!filename || typeof filename !== 'string') {
    return 'unknown';
  }
  const match = filename.match(/\.[^./\\]+$/);
  if (!match) {
    return 'unknown';
  }
  const ext = match[0].toLowerCase();
  return EXTENSION_TO_LANGUAGE[ext] || 'unknown';
}
