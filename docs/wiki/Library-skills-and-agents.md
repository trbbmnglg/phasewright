# Library skills and agents

## What it is

Plain Markdown skills and agents you can read, copy and adapt ([README](https://github.com/trbbmnglg/phasewright/blob/main/README.md#whats-inside)). Each skill is a folder containing a `SKILL.md` ([skills](https://github.com/trbbmnglg/phasewright/tree/main/skills)); each agent is a single Markdown file ([agents/claude](https://github.com/trbbmnglg/phasewright/tree/main/agents/claude)).

| Skill | What it does |
|---|---|
| `prompt-engineering` | Prompt techniques, an 8-part anatomy, a robustness checklist and a maturity rubric ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/prompt-engineering/SKILL.md)) |
| `planner` | Multi-perspective implementation plans: business analysis, architecture, QA, security, definition of done ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/planner/SKILL.md)) |
| `docs-generator` | Flowcharts, design docs, API docs, ERDs, changelogs and release notes ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/docs-generator/SKILL.md)) |
| `business-analyst` | Clarifies requirements and writes a testable feature spec, sized to the risk (Lean, Standard or High-risk) ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/business-analyst/SKILL.md)) |
| `refactoring` | Risk-based refactoring: classify each change, keep behavior the same and prove it; 300 lines starts a review, not a forced split ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/refactoring/SKILL.md)) |
| `error-handling` | API response shapes, validation, database errors and loading and empty states ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/error-handling/SKILL.md)) |
| `performance` | Render, fetch and query patterns for web apps ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/performance/SKILL.md)) |
| `commits` | Conventional Commits types, scopes and splitting rules ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/commits/SKILL.md)) |
| `use-case-discovery` | Design Thinking discovery: evidence to pain points, ranked use cases, user stories and metrics, with Jira and Azure DevOps import files ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/use-case-discovery/SKILL.md)) |
| `react-18` | React 18 rules: hooks, effects, state, keys, Suspense, error boundaries and what changes in 19 ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/react-18/SKILL.md)) |
| `vite-6` | Vite 6 config, env variables, dev proxy, builds and plugins, with the dev-server security floor ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/vite-6/SKILL.md)) |
| `tailwind-css-3` | Tailwind CSS 3 config, content globs, dark mode, class generation and Tailwind 4 traps ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/tailwind-css-3/SKILL.md)) |
| `react-router-7` | React Router 7 in component mode: routes, links, params and errors, with version traps ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/react-router-7/SKILL.md)) |
| `express-5` | Node 22+ with Express 5: async errors, routing syntax, validation, security headers and shutdown ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/express-5/SKILL.md)) |
| `sqlite` | SQLite with node:sqlite: prepared statements, transactions, pragmas, migrations and backups ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/sqlite/SKILL.md)) |
| `vitest-5` | Vitest 5 rules and the 4-to-5 changes: mocks, timers, environments and coverage ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/vitest-5/SKILL.md)) |
| `playwright` | Playwright 1.63 end-to-end tests: locators, assertions, fixtures, webServer, traces and flaky tests ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/playwright/SKILL.md)) |
| `testing-library` | Testing Library for React: query priority, user-event, async queries, jest-dom and fake timers ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/testing-library/SKILL.md)) |
| `eslint` | ESLint flat config for React, hooks, Testing Library and Playwright, and the move off eslintrc ([SKILL.md](https://github.com/trbbmnglg/phasewright/blob/main/skills/eslint/SKILL.md)) |

| Agent | File |
|---|---|
| `debugger` | [debugger.md](https://github.com/trbbmnglg/phasewright/blob/main/agents/claude/debugger.md) |
| `prompt-engineer` | [prompt-engineer.md](https://github.com/trbbmnglg/phasewright/blob/main/agents/claude/prompt-engineer.md) |
| `docs-writer` | [docs-writer.md](https://github.com/trbbmnglg/phasewright/blob/main/agents/claude/docs-writer.md) |

[library.json](https://github.com/trbbmnglg/phasewright/blob/main/library.json) is generated from these files and lists every item with its install steps per tool ([build-manifest.mjs](https://github.com/trbbmnglg/phasewright/blob/main/scripts/build-manifest.mjs)). The two plugins are on their own pages: [Phased shipping](Phased-shipping) and [Free resources](Free-resources).

## How to use it

In Claude Code ([Install in your tool](https://github.com/trbbmnglg/phasewright/blob/main/README.md#install-in-your-tool)):

```bash
claude plugin marketplace add trbbmnglg/phasewright
claude plugin install phasewright@phasewright
```

Or copy a skill folder into `.claude/skills/` (project) or `~/.claude/skills/` (personal), and an agent file into `.claude/agents/` or `~/.claude/agents/`. For VS Code with GitHub Copilot and for Cursor, copy a skill folder into the folder your tool reads; the README lists the paths. Every release attaches one zip per item ([Download a single item](https://github.com/trbbmnglg/phasewright/blob/main/README.md#download-a-single-item)).

## What shipped when

- [v1.0.0 Allacapan](Release-1.0.0-Allacapan), 2026-10-22: the skills and agents above, and the catalogue.
- [v1.0.1 Aparri](Release-1.0.1-Aparri), 2026-10-23: fixes item summaries that were cut off mid-word ([releases.json](https://github.com/trbbmnglg/phasewright/blob/main/releases.json)).
- [v1.2.0 Buguey](Release-1.2.0-Buguey), 2026-12-11: ten stack skills (React 18, Vite 6, Tailwind CSS 3, React Router 7, Express 5, SQLite, Vitest 5, Playwright, Testing Library, ESLint).

## Limits

- Cursor has no documented custom-agent file format, so there the agents are not used; use the matching skill ([What works where](https://github.com/trbbmnglg/phasewright/blob/main/README.md#what-works-where)).
- VS Code with GitHub Copilot and Cursor are not yet tried by the maintainer; Claude Code is, on Windows. macOS is untested.
- The Cursor marketplace files follow Cursor's published layout but are untested end to end; copying skill folders is the supported path ([cursor marketplace file](https://github.com/trbbmnglg/phasewright/blob/main/.cursor-plugin/marketplace.json)).
- Settings such as `model:` and `disable-model-invocation:` are Claude Code and Copilot features. Tools that do not know them ignore them.
- The plugins do not run in Copilot or Cursor, only the skills do ([What it will not do](https://github.com/trbbmnglg/phasewright/blob/main/README.md#what-it-will-not-do)).

## Source

- [README.md](https://github.com/trbbmnglg/phasewright/blob/main/README.md)
- [library.json](https://github.com/trbbmnglg/phasewright/blob/main/library.json)
- [skills](https://github.com/trbbmnglg/phasewright/tree/main/skills)
- [agents/claude](https://github.com/trbbmnglg/phasewright/tree/main/agents/claude)
