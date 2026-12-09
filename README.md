# EduBridge

An accessible learning companion built with Next.js, TypeScript, Prisma, and PostgreSQL. The current implementation deliberately ships working features in stages and labels unfinished workflows rather than showing sample student results or simulated AI answers.

> **Development status:** Foundation and the first learning-core workflows are implemented. This is a substantial starter product, not yet ready to onboard real children or use with real student records. See [Implemented vs. planned](#implemented-vs-planned) before deployment.

## Architecture

```text
Browser (Next.js App Router, React, TypeScript, accessible responsive UI)
    │ same-origin requests + Auth.js session
Next.js server components / route handlers
    ├── Zod validation, ownership checks, origin checks, per-user AI quotas
    ├── AI services: provider-independent OpenAI-compatible HTTP adapter
    ├── document extraction: PDF (unpdf), DOCX (Mammoth), UTF-8 TXT
    ├── private local file adapter (outside public/) — cloud adapter is a deployment task
    └── Prisma ORM ── PostgreSQL
```

Server-side secrets are not sent to the browser. Auth.js supports credential sign-in and optionally Google OAuth. Documents, notes, messages, quiz data, and related records are keyed to a user and every private API query is scoped to the authenticated user. The current document Q&A retrieves top lexical-overlap chunks; semantic embeddings/vector search are a planned improvement and are not falsely represented as active.

### Database relationships

- `User` ↔ one `UserProfile`; also owns documents, chat sessions/messages, quizzes/questions/attempts/answers, flashcards/reviews, notes, goals/progress, study sessions, notifications, achievements, and AI usage.
- `UploadedDocument` → ordered `DocumentChunk`s → optional `DocumentEmbedding`; each document belongs to one owner.
- `Quiz` → ordered `Question`s; a student `QuizAttempt` belongs to one user and quiz; `Answer` links an attempt and question.
- `Subject` categorizes materials, documents, quizzes, flashcards, notes, and progress.
- `TeacherClass` belongs to a teacher; `ClassEnrollment` joins a student and class.
- `AuditLog` records administrative actions; `AIUsageRecord` records model/token activity and supports quotas.

See `prisma/schema.prisma` and the initial migration under `prisma/migrations/` for constraints, indexes, and cascade policies.

## Implemented vs. planned

### Implemented in this repository
- Responsive public landing page and About, Features, Pricing, FAQ, Contact, Privacy, and Terms drafts.
- Auth.js credentials sign-up/sign-in, bcrypt password hashing, optional Google OAuth, session role field, and private dashboard route protection.
- Prisma schema and generated initial SQL migration; subjects seed script.
- Student dashboard counts real user records (zero for an empty account; no fabricated analytics).
- AI tutor API behind an OpenAI-compatible provider boundary, prompt/output checks, timeouts, usage records, 10/minute and 100/day per-user quotas, English/Filipino modes, four learning modes, and explicit service-unavailable responses.
- Private PDF/DOCX/TXT upload with extension/signature checks, 10 MB file cap, extraction, overlap chunking, owner-scoped listing, private disk storage outside `public/`, and user-scoped lexical RAG Q&A with source markers. Text-only PDFs; OCR is not included.
- Private study notes CRUD with ownership-scoped API queries.
- Unit tests for request validation, chunking, and origin checks.
- Docker/Compose configuration, environment template, and GitHub Actions quality workflow.

### Not yet implemented — do not advertise as complete
- Email verification, password reset/delivery, account deletion/export, and age/guardian consent flows.
- Production cloud object storage adapter, malware scanning, document retention jobs, OCR, and production-grade distributed rate limiting.
- Vector embeddings/semantic retrieval, AI summaries/reviewer notes/quiz/flashcard generation, and provider-specific cost accounting.
- Quiz authoring/timers/grading/history, flashcard review UI and SM-2 scheduling, learning goals/recommendations, persisted study timers, and real analytics charts.
- Teacher classes/material sharing/progress controls and admin moderation/settings/analytics screens.
- End-to-end/browser tests, full integration tests with a live PostgreSQL service, external error monitoring, and legal review.

## Requirements

- Node.js 20+
- npm 10+
- PostgreSQL 15+ (or Docker Compose)
- Optional AI key for live tutor/document Q&A; OpenAI-compatible Chat Completions endpoint is expected.
- Optional Google OAuth client credentials.

## Local development

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Configure environment:

   ```bash
   cp .env.example .env
   # Set DATABASE_URL and AUTH_SECRET (openssl rand -base64 32)
   ```

   For local Postgres in Docker, start the database service:

   ```bash
   docker compose up -d postgres
   ```

   The Compose default password is for local-only development; change it before any shared or deployed use.

3. Generate the Prisma client and apply the checked-in initial migration:

   ```bash
   npx prisma generate
   npm run db:deploy
   npm run db:seed
   ```

   For schema iteration in development, use `npm run db:migrate` and commit the resulting migration. Do not use `prisma db push` as a production migration strategy.

4. Start Next.js:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`. Without `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL`, AI routes return a clear setup message rather than mock answers. Without a working database, account creation and private student routes cannot operate.

### Google OAuth

Create an OAuth client in Google Cloud, set the callback URL to `http://localhost:3000/api/auth/callback/google` for local development (and the corresponding HTTPS callback for the production host), then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Never expose credentials with a `NEXT_PUBLIC_` prefix.

### AI provider

Configure `AI_BASE_URL` to the provider's API root, `AI_API_KEY` server-side, and `AI_MODEL` to a model available to that account. The current abstraction calls `${AI_BASE_URL}/chat/completions`; confirm that endpoint and the provider's privacy/data-retention terms before sending student prompts or excerpts. No provider is enabled by default.

## Commands

```bash
npm run dev            # Next.js dev server
npm run typecheck       # TypeScript validation
npm test                # Unit tests
npm run lint            # ESLint
npm run build           # Prisma generate + production build
npm run db:migrate      # Apply/create a dev migration
npm run db:deploy       # Apply checked-in migrations
npm run db:seed         # Seed public subject catalog
npm audit               # Dependency audit
```

## Docker

```bash
cp .env.example .env
# Edit AUTH_SECRET and, optionally, AI settings
docker compose up -d postgres
# Run migration from the application image after the database is healthy:
docker compose run --rm --entrypoint npx web prisma migrate deploy
docker compose up --build web
```

Uploads are stored in the `private_uploads` volume, not exposed as static web assets. Back up and encrypt both database and uploaded files. For production, move to a private object-storage adapter with short-lived signed access, malware scanning, retention/deletion lifecycle, and managed secrets. Ensure the reverse proxy/body-size limit is compatible with document uploads.

## Production deployment checklist

- Use a managed PostgreSQL instance, TLS, restricted network access, automated backups, and tested restores.
- Set a unique `AUTH_SECRET`, HTTPS `AUTH_URL`, approved OAuth redirects, and server-only AI credentials in the host's secret manager.
- Run `prisma migrate deploy` as a release job; do not use an in-memory development DB.
- Configure private durable object storage and a malware-scanning/retention pipeline before accepting real student files.
- Add email delivery and verify registration/password reset, account deletion/export, and privacy notices.
- Add durable distributed rate limits/quotas, audit review, AI provider retention controls, error monitoring, and alerting.
- Complete child/guardian consent flows, safeguarding review, privacy impact/legal review for each service jurisdiction, and accessibility checks before onboarding minors.
- Run the integration/E2E test suite against staging data, review the AI's educational quality, and conduct an independent security review.

## Roadmap

1. **Foundation (implemented, with auth lifecycle gaps):** app shell, database schema, credentials and optional Google sign-in, landing, private student overview.
2. **Learning core (partial):** tutor service and API; private PDF/DOCX/TXT ingestion and lexical RAG. Still to do: resilient background processing, cloud storage, semantic search, summaries, OCR, document deletion/retention, integration tests.
3. **Study tools (partial):** private notes. Quiz generator/attempt flows and flashcard generation/review remain to do.
4. **Personalization (planned):** goals, progress, recommendations, real analytics.
5. **Teacher/admin (planned):** classes, sharing, authorized performance, moderation, usage settings.
6. **Production readiness (partial):** Docker, CI, migration, environment docs, basic tests; still requires E2E, staging verification, observability, privacy/security review.

## Data and privacy notes

The `/privacy` and `/terms` pages are drafts, not legal advice or launch-ready contracts. Do not use this build with real student data, especially children's data, until consent, retention, deletion/export, provider processing terms, security review, and applicable local requirements are addressed. The AI can make mistakes; learners should verify important facts with trusted class materials or educators.
