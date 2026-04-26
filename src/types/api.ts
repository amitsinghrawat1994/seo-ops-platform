// ─── Shared domain types mirroring Prisma model output ───────────────────────
// Dates are serialised to ISO strings by JSON.stringify.

export type Project = {
  id: string;
  organizationId: string;
  name: string;
  domain: string;
  createdAt: string;
  updatedAt: string;
};

export type Crawl = {
  id: string;
  projectId: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  maxDepth: number;
  maxPages: number;
  startedAt: string | null;
  completedAt: string | null;
  pageCount: number;
  errorCount: number;
  createdAt: string;
  updatedAt: string;
};

export type SeoIssue = {
  id: string;
  crawlId: string;
  pageId: string | null;
  type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type CrawledPage = {
  id: string;
  crawlId: string;
  url: string;
  statusCode: number | null;
  title: string | null;
  metaDescription: string | null;
  canonical: string | null;
  h1Tags: string[];
  h2Tags: string[];
  wordCount: number | null;
  internalLinks: number;
  externalLinks: number;
  missingAltCount: number;
  robotsMeta: string | null;
  responseTimeMs: number | null;
  createdAt: string;
};

export type Recommendation = {
  id: string;
  projectId: string;
  crawlId: string | null;
  title: string;
  description: string;
  impact: "HIGH" | "MEDIUM" | "LOW";
  status: "PENDING" | "IN_PROGRESS" | "DONE" | "DISMISSED";
  affectedPages: number;
  createdAt: string;
  updatedAt: string;
};

export type Report = {
  id: string;
  projectId: string;
  crawlId: string | null;
  title: string;
  summary: string | null;
  healthScore: number | null;
  createdAt: string;
  updatedAt: string;
};

// ─── Chart / aggregate types ──────────────────────────────────────────────────

export type CrawlTrendPoint = {
  date: string;
  pagesCrawled: number;
};

export type SeverityPoint = {
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  count: number;
};

// ─── Paginated wrapper ────────────────────────────────────────────────────────

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};
