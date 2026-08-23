# AI Code Review System

A monorepo for an AI-powered code review system: it analyzes code (e.g. via GitHub webhooks/PRs) and produces automated review feedback using an LLM.

## Structure

- **server/** — Node.js + Express backend (ES modules). Hosts the API, GitHub webhook handling, and the core review engine.
  - `src/config` — environment/app configuration
  - `src/core` — the code review engine logic
  - `src/models` — database (Mongoose) models
  - `src/routes` — Express route definitions
  - `src/controllers` — request handlers
  - `src/middleware` — Express middleware
  - `src/utils` — shared helper utilities
- **client/** — Vite + React + React Router DOM + Tailwind CSS frontend for browsing and viewing reviews.
- **cli/** — standalone Node.js CLI tool for triggering/checking code reviews from the terminal.
- **docker-compose.yml** — placeholder for orchestrating server/client/database services.

## Status

This is scaffolding only — no business logic (routes, pages, review engine) has been implemented yet.


## Webhook test note

This is a docs-only change for Test 2 of the webhook verification.
