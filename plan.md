# Production Plan: AI SEO Operations Platform

## Final Stack Decision

Use Next.js with TypeScript as the main full-stack framework.

Chosen stack:

- App framework: Next.js
- Language: TypeScript
- UI: Tailwind CSS, shadcn/ui, lucide-react
- Charts: Recharts
- Tables: TanStack Table
- Forms: React Hook Form, Zod
- Database: PostgreSQL
- ORM: Prisma
- Auth: Clerk or Auth.js
- Background jobs: BullMQ and Redis
- Crawler: Playwright and Cheerio
- AI: OpenAI API
- Deployment: Vercel
- Database hosting: Neon or Supabase
- Redis hosting: Upstash
- Monitoring: Sentry

## Architecture Choice

Start with a Next.js modular monolith.

This means the frontend, backend routes, server actions, database access, and product logic live in one Next.js codebase, but the code is organized into clear modules so it can be extracted later if needed.

Do not start with microservices.

Do not start with a separate Express backend.

Do not start with a separate NestJS backend unless the backend becomes too large later.

## Why Next.js First

Next.js is the right first choice because this product needs:

- Auth-protected dashboard routes
- Server-side data loading
- API routes
- Server actions
- Good TypeScript support
- Strong UI ecosystem
- Easy deployment
- Fast iteration with Codex and GitHub Copilot

Express is flexible, but it requires you to create your own project structure, validation conventions, error handling, service layers, and testing patterns. That is useful later, but it slows down the first production-ready version.

NestJS is strong for a large backend, but starting there adds extra setup before the product experience is visible.

## Long-Term Backend Strategy

Use Next.js for MVP and V1.

Extract to NestJS later only if one of these becomes true:

- API surface becomes very large
- Multiple frontend clients need the same backend
- Crawler workers need independent scaling
- Team grows and backend ownership needs stricter boundaries
- Complex integrations make the Next.js backend difficult to maintain

Until then, keep backend logic modular inside Next.js.

## Recommended Project Structure

```text
src/
  app/
    (auth)/
    (dashboard)/
      overview/
      site-audit/
      pages/
      issues/
      recommendations/
      reports/
      settings/
    api/
      projects/
      crawls/
      recommendations/
      reports/
  components/
    app-shell/
    dashboard/
    seo/
    tables/
    charts/
    forms/
    ui/
  lib/
    auth/
    db/
    validation/
    crawler/
    seo-rules/
    recommendations/
    reports/
    queue/
    security/
    utils/
  server/
    projects/
    crawls/
    pages/
    issues/
    recommendations/
    reports/
  jobs/
    crawl.job.ts
    report.job.ts
  types/
prisma/
  schema.prisma
```

## Backend Best Practices Inside Next.js

Keep route handlers thin.

API routes should:

- authenticate the user
- validate input
- call a server service
- return a response

API routes should not contain crawler logic, scoring logic, report generation, or AI prompt construction directly.

Use service modules for business logic:

```text
server/projects/project.service.ts
server/crawls/crawl.service.ts
server/issues/issue.service.ts
server/recommendations/recommendation.service.ts
```

Use library modules for reusable domain logic:

```text
lib/crawler/
lib/seo-rules/
lib/recommendations/
lib/security/
```

## API Design

Use REST-style API routes for the first version.

Suggested routes:

```text
POST /api/projects
GET /api/projects
GET /api/projects/:projectId
PATCH /api/projects/:projectId
DELETE /api/projects/:projectId

POST /api/projects/:projectId/crawls
GET /api/projects/:projectId/crawls
GET /api/crawls/:crawlId
GET /api/crawls/:crawlId/pages
GET /api/crawls/:crawlId/issues

POST /api/crawls/:crawlId/recommendations
GET /api/projects/:projectId/recommendations
GET /api/projects/:projectId/reports
```

## Data Model

Core Prisma models:

```text
User
Organization
OrganizationMember
Project
Crawl
CrawledPage
SeoIssue
Recommendation
Report
```

Important database rules:

- Add `createdAt` and `updatedAt` to core models
- Scope project data by `organizationId`
- Scope crawl/page/issue data by `projectId`
- Add indexes for `organizationId`, `projectId`, `crawlId`, and `url`
- Never trust frontend user IDs
- Always check membership before returning data

## Crawler Architecture

Do not run crawling directly inside a normal request.

Correct flow:

```text
User clicks Run Audit
Next.js API validates request
API creates Crawl record
API adds crawl job to BullMQ
Worker processes crawl
Worker stores pages and issues
Frontend polls crawl status
Dashboard updates when complete
```

Crawler rules:

- Limit pages per crawl
- Limit max depth
- Set request timeout
- Follow only internal links
- Block private and internal IPs
- Respect robots.txt later
- Store failed URLs
- Store status code and response time

Extract from each page:

- URL
- status code
- title
- meta description
- canonical
- H1 tags
- H2 tags
- word count
- internal links
- external links
- images without alt text
- robots meta
- response time

## SEO Rules Engine

SEO rules should be deterministic TypeScript functions.

Start with:

- Missing title
- Duplicate title
- Title too short
- Title too long
- Missing meta description
- Meta description too short
- Meta description too long
- Missing H1
- Multiple H1 tags
- Missing canonical
- Broken internal link
- Thin content
- Images missing alt text
- Noindex detected

Each issue should include:

- issue type
- severity
- page URL
- explanation
- suggested fix
- estimated impact

## AI Recommendation Layer

Use AI after deterministic rules have generated structured issues.

Do not send full HTML to the AI model.

Send a compact structured summary:

- project name
- domain
- crawl summary
- health score
- issue counts by severity
- top issue examples
- top affected pages

Expected AI output:

- top actions
- priority
- business impact
- effort
- suggested fix
- related pages

Always validate AI output before saving it.

## UI Plan

Build the dashboard UI early with realistic mock data.

Required app shell:

- Left sidebar
- Top project switcher
- Date range control
- Run audit button
- Main content area
- Optional right insight panel

Main pages:

- Overview
- Site Audit
- Pages
- Issues
- Recommendations
- Reports
- Settings

Core components:

- AppShell
- SidebarNav
- TopBar
- ProjectSwitcher
- MetricCard
- HealthScoreRing
- SeverityBadge
- StatusBadge
- RecommendationCard
- EmptyState
- LoadingSkeleton
- AuditTrendChart
- SeverityBreakdownChart
- PageTable
- IssueTable

## UI Quality Rules

The UI should look like a real SaaS dashboard.

Use:

- Compact page headers
- Dense tables
- Clear filters
- Subtle borders
- Good spacing
- Loading skeletons
- Empty states
- Error states
- Responsive layouts

Avoid:

- Marketing-style hero pages inside the app
- Oversized dashboard headings
- Random gradients
- Too many cards
- Decorative UI that does not help the workflow
- One-color theme

## Codex Workflow

Use Codex for:

- Creating full pages
- Creating app architecture
- Refactoring modules
- Reviewing implementation quality
- Adding backend flows
- Connecting UI to API
- Debugging build errors

Good Codex prompt:

```text
Create a Next.js TypeScript Overview dashboard page for an SEO SaaS.

Use Tailwind, shadcn/ui, lucide-react, Recharts, and realistic mock data.

Include metric cards, health score, crawl trend chart, severity breakdown, top recommendations, loading state, empty state, and responsive layout.

Keep the UI dense and production-style. Do not create a landing page.
```

## GitHub Copilot Workflow

Use GitHub Copilot for:

- Component-level code
- Type definitions
- Zod schemas
- Prisma helper functions
- Table columns
- Small UI states
- Repetitive mapping logic
- Test cases

Good Copilot prompt:

```text
Create a SeverityBadge component that supports critical, high, medium, low, and info variants using Tailwind classes.
```

Bad Copilot prompt:

```text
Build the whole backend.
```

## Build Roadmap

### Week 1: Foundation and UI

- Create Next.js TypeScript app
- Add Tailwind CSS
- Add shadcn/ui
- Add app shell
- Add sidebar navigation
- Add overview dashboard with mock data
- Add Prisma and PostgreSQL
- Create initial data models
- Add authentication

### Week 2: Projects and Crawler

- Add organization/project model
- Add create project flow
- Add project switcher
- Add crawl creation API
- Add BullMQ and Redis
- Add crawler worker
- Store crawled pages
- Show crawl status

### Week 3: SEO Audit

- Build SEO rules engine
- Store SEO issues
- Calculate SEO health score
- Build Site Audit page
- Build Pages table
- Build Issues page
- Add filters and sorting

### Week 4: Recommendations

- Add OpenAI integration
- Generate structured recommendations
- Build Recommendations page
- Add report preview
- Improve loading, empty, and error states
- Add tests for rules and crawler parsing

### Week 5: Production Hardening

- Add input validation everywhere
- Add organization permission checks
- Add rate limiting
- Add crawler safety checks
- Add Sentry
- Add deployment config
- Deploy MVP

### Week 6+: Growth Features

- Google Search Console
- GA4
- PDF reports
- Email reports
- Stripe billing
- Team roles
- Local SEO
- AI visibility tracking

## MVP Definition

The MVP is complete when a user can:

1. Sign in
2. Create a project
3. Add a domain
4. Run an audit
5. See crawled pages
6. See SEO issues
7. See a health score
8. Generate AI recommendations
9. View a basic report

## Final Recommendation

Build the first version as a Next.js TypeScript modular monolith.

Keep backend logic cleanly separated into server services and domain libraries. Use PostgreSQL, Prisma, Redis, BullMQ, Playwright, Cheerio, and OpenAI API.

This gives you a production-ready learning path while keeping the system simple enough to build with Codex and GitHub Copilot.
