<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <img src="docs/assets/logo-light.svg" alt="Diaphane" width="320">
  </picture>
</p>

<h3 align="center">Make tech readable for your clients</h3>

<p align="center">
  Diaphane turns a developer's tasks and documents into explanations a non-technical client understands:<br>
  what is moving, why, and what comes next. Nothing is published without the developer's approval.
</p>

<p align="center">
  <img alt="Status: private beta" src="https://img.shields.io/badge/status-private%20beta-1944F4">
  <img alt="Languages: French and English" src="https://img.shields.io/badge/languages-FR%20%C2%B7%20EN-161617">
  <a href="https://github.com/JSharles/diaphane/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/JSharles/diaphane/actions/workflows/ci.yml/badge.svg"></a>
</p>

---

## Why Diaphane

For a client who doesn't work in tech, a software project often feels opaque and a little intimidating: jargon in every update, progress that's hard to see, and no clear answer to "why is this taking so long?". A weekly email or access to the board says *where* things stand. It rarely says *why*.

Diaphane sits between the developer's tools and the client. It reads what the developer really works with (documents, Notion pages, the task board) and writes it again for the client, in their language and at their level, without inventing anything.

**Built for** freelance developers who work for non-technical clients, and for the clients who want to follow their project without learning a new tool.

## How it works

```
  Your tools                    Diaphane                         Your client reads
 ─────────────          ──────────────────────────          ──────────────────────
  Notion pages    ──▶    Reference document (AI)      ──▶    Project sections
  PDF · Word · images    + your sections and settings        Roadmap
  GitHub Projects ──▶    + your approval              ──▶    Current task
```

1. **Connect.** Sign in with GitHub, connect Notion in one click, or drop files (PDF, Word, images). Your tools stay the source; Diaphane never replaces them.
2. **Understand.** The AI writes a single reference document from all your sources, and lists the points the sources leave open. You answer or correct it with notes.
3. **Shape.** You define the sections your client reads (a name, a brief, and editorial settings: length, teaching level, technical familiarity, tone).
4. **Approve.** Nothing reaches your client until you approve it. Approval publishes atomically, in the client's language.

## Features

**For the developer**

- **One reference document, written by the AI.** Every source is read again from the original on each rewrite: nothing is extracted, indexed or made up. Unclear points are published as unclear.
- **Sections you design.** No fixed template. Each section is composed from the reference document only, then reviewed and approved by you.
- **A roadmap that keeps your edits.** Steps and sub-steps with a free-text "when". Recomposing it never overwrites the steps you wrote, and the "we are here" marker moves without a new approval.
- **The current task, explained live.** Cards in an "In progress" column of your GitHub Projects board are rewritten for the client (title, why, impact, status). Project progress is computed from the board.
- **Client invitations by email.** Single-use links that expire after seven days.

**For the client**

- A read-only space, in French or English, written for them: the project, its sections, the roadmap, the current task, the team and the meeting link.
- No account to configure, no tool to learn, no jargon.

## Tech stack

| Layer | Choice |
| --- | --- |
| Web app | [Next.js](https://nextjs.org) (App Router), React, Tailwind CSS, shadcn/ui, next-intl, TanStack Query |
| API | [NestJS](https://nestjs.com), [Prisma](https://www.prisma.io), PostgreSQL |
| AI | Durable generation operations, provider-agnostic routing (Anthropic first, OpenAI as an optional fallback) |
| Integrations | GitHub (OAuth sign-in and Projects board), Notion (public connection) |
| Storage and email | Cloudflare R2 for uploaded files, Resend for emails |
| Tooling | pnpm workspaces, Turborepo, Vitest, Jest, Knip, GitHub Actions |
| Hosting | Railway |

## Getting started

### Prerequisites

- Node.js `>=22`
- [pnpm](https://pnpm.io) `11.15.0` (pinned through `devEngines` in `package.json`; pnpm offers to install it if it's missing)
- Docker, for the local PostgreSQL database

### Run it locally

```bash
# 1. Install dependencies
pnpm install

# 2. Start PostgreSQL
docker compose up -d

# 3. Configure the apps
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Apply the database migrations
pnpm --filter api prisma:deploy

# 5. Start the web app and the API in watch mode
pnpm dev
```

The web app runs on [localhost:3000](http://localhost:3000) and the API on [localhost:3001](http://localhost:3001).

Each variable in `apps/api/.env.example` is documented inline. To sign in as a developer, you need a GitHub OAuth App (its callback URL is `http://localhost:3001/auth/github/callback`). AI features need an `ANTHROPIC_API_KEY`. Without a Resend key, the API still runs: invitation links can be copied by hand, and outside production password-reset links are printed in the API logs.

### Scripts

Run from the repository root; Turborepo fans each one out to every app that defines it.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start all apps in watch mode |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all apps |
| `pnpm typecheck` | Type-check all apps |
| `pnpm test` | Run all tests |
| `pnpm test:cov` | Run all tests with the coverage gate used in CI |
| `pnpm knip` | Find unused files, exports and dependencies |

To target one app: `pnpm --filter web dev` or `pnpm --filter api dev`.

## Project structure

```
apps/
  web/       Next.js app: landing page, developer workspace, client reading space
  api/       NestJS API: auth, connections, AI generation, publishing
packages/    Shared code across apps
docs/        Product spec, decisions and assets
```

## Documentation

- [`docs/PRODUCT.md`](docs/PRODUCT.md): what the product is and the decisions behind it (in French)
- [`CONTEXT.md`](CONTEXT.md): the domain vocabulary
- [`apps/web/DESIGN.md`](apps/web/DESIGN.md): the visual system (Cobalt brand, Lait and Graphite themes)
- [`AGENTS.md`](AGENTS.md): conventions for AI coding agents working in this repository

## License

Private. All rights reserved.
