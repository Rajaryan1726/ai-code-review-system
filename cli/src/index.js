#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { Command } from 'commander';
import axios from 'axios';
import chalk from 'chalk';

const SEVERITY_COLOR = {
  critical: chalk.red,
  high: chalk.red,
  medium: chalk.yellow,
  low: chalk.gray,
  info: chalk.gray,
};

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

const program = new Command();

program
  .name('ai-review')
  .description('Review a local file using the AI Code Review System API')
  .argument('<filepath>', 'path to the file to review')
  .option('--api-url <url>', 'backend API base URL', 'http://localhost:5000')
  .action(async (filepath, options) => {
    const apiKey = process.env.CLI_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      console.error(
        chalk.red(
          'CLI_API_KEY environment variable is not set. Set it to the same value as CLI_API_KEY in the server\'s .env before running ai-review.'
        )
      );
      process.exit(1);
    }

    let code;
    try {
      code = fs.readFileSync(filepath, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') {
        console.error(chalk.red(`File not found: ${filepath}`));
      } else {
        console.error(chalk.red(`Failed to read file: ${err.message}`));
      }
      process.exit(1);
    }

    const filename = path.basename(filepath);

    console.log(chalk.gray(`Reviewing ${filename}...`));

    let result;
    try {
      const res = await axios.post(
        `${options.apiUrl}/api/reviews`,
        { code, filename },
        {
          timeout: 60000,
          headers: { 'x-api-key': apiKey },
        }
      );
      result = res.data;
    } catch (err) {
      const message = err.response?.data?.error || err.message;
      console.error(chalk.red(`Review failed: ${message}`));
      process.exit(1);
    }

    console.log();
    console.log(chalk.bold('Summary:'));
    console.log(result.summary);
    console.log();

    const issues = result.issues || [];

    if (issues.length === 0) {
      console.log(chalk.green('✓ No issues found. Nice and clean.'));
      process.exit(0);
    }

    console.log(chalk.bold(`Issues (${issues.length}):`));
    for (const issue of issues) {
      const color = SEVERITY_COLOR[issue.severity] || chalk.gray;
      const lineInfo = issue.line != null ? ` (line ${issue.line})` : '';
      console.log(
        color(`[${issue.severity.toUpperCase()}]`) +
          ` ${issue.category}${lineInfo}: ${issue.message}`
      );
      if (issue.suggestion) {
        console.log(chalk.gray(`  → ${issue.suggestion}`));
      }
    }

    const counts = {};
    for (const issue of issues) {
      counts[issue.severity] = (counts[issue.severity] || 0) + 1;
    }
    const countParts = SEVERITY_ORDER.filter((s) => counts[s] > 0).map(
      (s) => `${counts[s]} ${s}`
    );
    console.log();
    console.log(`${issues.length} issues found (${countParts.join(', ')})`);

    const hasBlockingIssue = issues.some(
      (issue) => issue.severity === 'critical' || issue.severity === 'high'
    );
    process.exit(hasBlockingIssue ? 1 : 0);
  });

program.parseAsync(process.argv);
