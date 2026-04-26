import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// ─── Client setup ─────────────────────────────────────────────────────────────

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ?? "",
});
const prisma = new PrismaClient({ adapter });

// ─── Helpers ─────────────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function hoursAgo(n: number): Date {
  return new Date(Date.now() - n * 60 * 60 * 1000);
}

// ─── Seed data ────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱  Seeding database…");

  // ── User ───────────────────────────────────────────────────────────────────
  const user = await prisma.user.upsert({
    where: { email: "alex@acmedigital.io" },
    update: {},
    create: {
      email: "alex@acmedigital.io",
      name: "Alex Thompson",
    },
  });
  console.log(`   ✓ User: ${user.email}`);

  // ── Organization ──────────────────────────────────────────────────────────
  const org = await prisma.organization.upsert({
    where: { slug: "acme-digital" },
    update: {},
    create: {
      name: "Acme Digital Marketing",
      slug: "acme-digital",
    },
  });
  console.log(`   ✓ Organization: ${org.name}`);

  // ── Organization member ───────────────────────────────────────────────────
  const member = await prisma.organizationMember.upsert({
    where: {
      organizationId_userId: { organizationId: org.id, userId: user.id },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: user.id,
      role: "OWNER",
    },
  });
  console.log(`   ✓ OrganizationMember: ${user.name} as ${member.role}`);

  // ── Projects ──────────────────────────────────────────────────────────────
  const projectCorp = await prisma.project.create({
    data: {
      organizationId: org.id,
      name: "Acme Corporate Site",
      domain: "https://www.acmecorp.io",
      createdAt: daysAgo(30),
    },
  });
  const projectShop = await prisma.project.create({
    data: {
      organizationId: org.id,
      name: "Acme Shop",
      domain: "https://shop.acmecorp.io",
      createdAt: daysAgo(14),
    },
  });
  console.log(`   ✓ Projects: "${projectCorp.name}", "${projectShop.name}"`);

  // ── Crawl (completed, on the corporate site) ──────────────────────────────
  const crawl = await prisma.crawl.create({
    data: {
      projectId: projectCorp.id,
      status: "COMPLETED",
      maxDepth: 3,
      maxPages: 500,
      startedAt: hoursAgo(2),
      completedAt: hoursAgo(1),
      pageCount: 20,
      errorCount: 2,
      createdAt: daysAgo(1),
    },
  });
  console.log(
    `   ✓ Crawl: ${crawl.id} (${crawl.status}, ${crawl.pageCount} pages)`,
  );

  // ── Crawled pages ─────────────────────────────────────────────────────────
  const pagesData = [
    {
      url: "https://www.acmecorp.io/",
      statusCode: 200,
      title: "Acme Corp – Enterprise SEO Software",
      metaDescription:
        "Acme Corp helps enterprise teams scale organic search with AI-powered SEO audits, rank tracking, and actionable recommendations.",
      canonical: "https://www.acmecorp.io/",
      h1Tags: ["Enterprise SEO Software", "Grow Organic Traffic at Scale"],
      h2Tags: ["Features", "Integrations", "Pricing", "Case Studies"],
      wordCount: 1240,
      internalLinks: 18,
      externalLinks: 4,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 320,
    },
    {
      url: "https://www.acmecorp.io/about",
      statusCode: 200,
      title: "About Us | Acme Corp",
      metaDescription:
        "Learn about the team behind Acme Corp and our mission to make enterprise SEO transparent and measurable.",
      canonical: "https://www.acmecorp.io/about",
      h1Tags: ["About Acme Corp"],
      h2Tags: ["Our Mission", "The Team", "Company Values"],
      wordCount: 820,
      internalLinks: 9,
      externalLinks: 2,
      missingAltCount: 1,
      robotsMeta: "index,follow",
      responseTimeMs: 290,
    },
    {
      url: "https://www.acmecorp.io/features",
      statusCode: 200,
      title: "Features | Acme Corp",
      metaDescription: null, // missing – HIGH issue
      canonical: "https://www.acmecorp.io/features",
      h1Tags: ["Platform Features"],
      h2Tags: ["SEO Audit", "Rank Tracker", "Backlink Analyzer", "AI Copilot"],
      wordCount: 960,
      internalLinks: 14,
      externalLinks: 1,
      missingAltCount: 2,
      robotsMeta: "index,follow",
      responseTimeMs: 410,
    },
    {
      url: "https://www.acmecorp.io/pricing",
      statusCode: 200,
      title: "Pricing | Acme Corp",
      metaDescription: null, // missing – HIGH issue
      canonical: "https://www.acmecorp.io/pricing",
      h1Tags: ["Simple, Transparent Pricing"],
      h2Tags: ["Starter", "Growth", "Enterprise"],
      wordCount: 540,
      internalLinks: 7,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 265,
    },
    {
      url: "https://www.acmecorp.io/products/seo-audit-tool",
      statusCode: 200,
      title: "SEO Audit Tool | Acme Corp",
      metaDescription:
        "Run a comprehensive technical SEO audit in minutes. Discover broken links, missing tags, slow pages, and more.",
      canonical: null, // missing canonical – CRITICAL
      h1Tags: ["Technical SEO Audit Tool"],
      h2Tags: ["What We Crawl", "Issue Detection", "Export Reports"],
      wordCount: 1560,
      internalLinks: 11,
      externalLinks: 3,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 345,
    },
    {
      url: "https://www.acmecorp.io/products/rank-tracker",
      statusCode: 200,
      title: "Rank Tracker | Acme Corp",
      metaDescription:
        "Track your keyword rankings across Google and Bing. Daily updates, SERP feature detection, and competitor comparisons.",
      canonical: null, // missing canonical – CRITICAL
      h1Tags: ["Keyword Rank Tracker"],
      h2Tags: ["Daily Rank Updates", "SERP Features", "Competitor Gap"],
      wordCount: 1380,
      internalLinks: 10,
      externalLinks: 2,
      missingAltCount: 1,
      robotsMeta: "index,follow",
      responseTimeMs: 380,
    },
    {
      url: "https://www.acmecorp.io/products/backlink-analyzer",
      statusCode: 200,
      title: "Backlink Analyzer | Acme Corp",
      metaDescription: null, // missing – HIGH issue
      canonical: "https://www.acmecorp.io/products/backlink-analyzer",
      h1Tags: ["Backlink Analyzer"],
      h2Tags: [
        "Link Profile Overview",
        "Toxic Link Detection",
        "Link Opportunities",
      ],
      wordCount: 1100,
      internalLinks: 9,
      externalLinks: 5,
      missingAltCount: 3,
      robotsMeta: "index,follow",
      responseTimeMs: 2340, // slow – MEDIUM issue
    },
    {
      url: "https://www.acmecorp.io/blog",
      statusCode: 200,
      title: "Blog | Acme Corp",
      metaDescription:
        "Read the latest articles on enterprise SEO strategy, technical optimization, and content marketing.",
      canonical: "https://www.acmecorp.io/blog",
      h1Tags: [], // missing H1 – HIGH issue
      h2Tags: ["Latest Posts", "Popular Articles", "Topics"],
      wordCount: 340,
      internalLinks: 22,
      externalLinks: 0,
      missingAltCount: 4,
      robotsMeta: "index,follow",
      responseTimeMs: 295,
    },
    {
      url: "https://www.acmecorp.io/blog/how-to-improve-technical-seo",
      statusCode: 200,
      title: "How to Improve Technical SEO in 2026 | Acme Corp Blog",
      metaDescription:
        "A step-by-step guide to fixing common technical SEO issues: page speed, crawlability, structured data, and more.",
      canonical: "https://www.acmecorp.io/blog/how-to-improve-technical-seo",
      h1Tags: ["How to Improve Technical SEO in 2026"],
      h2Tags: [
        "1. Page Speed",
        "2. Crawlability",
        "3. Structured Data",
        "4. Core Web Vitals",
      ],
      wordCount: 3200,
      internalLinks: 8,
      externalLinks: 6,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 430,
    },
    {
      url: "https://www.acmecorp.io/blog/keyword-research-guide",
      statusCode: 200,
      title: "The Complete Keyword Research Guide for 2026",
      metaDescription:
        "Master keyword research with this comprehensive guide covering search intent, long-tail keywords, and competitive analysis.",
      canonical: "https://www.acmecorp.io/blog/keyword-research-guide",
      h1Tags: ["The Complete Keyword Research Guide for 2026"],
      h2Tags: [
        "What Is Keyword Research",
        "Search Intent",
        "Long-Tail Keywords",
        "Tools",
      ],
      wordCount: 4100,
      internalLinks: 10,
      externalLinks: 8,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 510,
    },
    {
      url: "https://www.acmecorp.io/blog/core-web-vitals-checklist",
      statusCode: 200,
      title: "Core Web Vitals Checklist | Acme Corp Blog",
      metaDescription: null, // missing – MEDIUM issue (blog post)
      canonical: "https://www.acmecorp.io/blog/core-web-vitals-checklist",
      h1Tags: ["Core Web Vitals Checklist"],
      h2Tags: ["LCP", "CLS", "INP", "How to Measure", "How to Fix"],
      wordCount: 2600,
      internalLinks: 7,
      externalLinks: 5,
      missingAltCount: 2,
      robotsMeta: "index,follow",
      responseTimeMs: 395,
    },
    {
      url: "https://www.acmecorp.io/case-studies",
      statusCode: 200,
      title: "Customer Case Studies | Acme Corp",
      metaDescription:
        "See how enterprise teams use Acme Corp to drive measurable organic growth. Real results from real customers.",
      canonical: "https://www.acmecorp.io/case-studies",
      h1Tags: ["Customer Success Stories"],
      h2Tags: ["E-commerce", "SaaS", "Media", "Finance"],
      wordCount: 680,
      internalLinks: 12,
      externalLinks: 0,
      missingAltCount: 6,
      robotsMeta: "index,follow",
      responseTimeMs: 305,
    },
    {
      url: "https://www.acmecorp.io/case-studies/growthco-organic-traffic",
      statusCode: 200,
      title: "How GrowthCo Increased Organic Traffic by 180% | Acme Corp",
      metaDescription:
        "GrowthCo used Acme Corp's AI-powered recommendations to fix 120+ technical issues and grow organic sessions by 180% in 6 months.",
      canonical:
        "https://www.acmecorp.io/case-studies/growthco-organic-traffic",
      h1Tags: ["How GrowthCo Grew Organic Traffic by 180%"],
      h2Tags: ["The Challenge", "The Solution", "Results", "Key Takeaways"],
      wordCount: 1800,
      internalLinks: 6,
      externalLinks: 2,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 350,
    },
    {
      url: "https://www.acmecorp.io/integrations",
      statusCode: 200,
      title: "Integrations | Acme Corp",
      metaDescription:
        "Connect Acme Corp with Google Search Console, Analytics, Salesforce, Slack, and 40+ other tools.",
      canonical: "https://www.acmecorp.io/integrations",
      h1Tags: ["Integrations"],
      h2Tags: ["Analytics", "CMS", "CRM", "Communication"],
      wordCount: 780,
      internalLinks: 10,
      externalLinks: 7,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 280,
    },
    {
      url: "https://www.acmecorp.io/docs",
      statusCode: 200,
      title: "Documentation | Acme Corp",
      metaDescription:
        "Everything you need to get started with Acme Corp. API reference, guides, and tutorials.",
      canonical: "https://www.acmecorp.io/docs",
      h1Tags: ["Documentation"],
      h2Tags: ["Getting Started", "API Reference", "Tutorials", "FAQs"],
      wordCount: 490,
      internalLinks: 30,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 260,
    },
    {
      url: "https://www.acmecorp.io/docs/getting-started",
      statusCode: 404, // broken – CRITICAL issue
      title: null,
      metaDescription: null,
      canonical: null,
      h1Tags: [],
      h2Tags: [],
      wordCount: null,
      internalLinks: 0,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: null,
      responseTimeMs: 95,
    },
    {
      url: "https://www.acmecorp.io/contact",
      statusCode: 200,
      title: "Contact Us | Acme Corp",
      metaDescription: "Get in touch with the Acme Corp team.",
      canonical: "https://www.acmecorp.io/contact",
      h1Tags: ["Contact Us"],
      h2Tags: ["Sales", "Support", "Partnerships"],
      wordCount: 180, // thin content – MEDIUM
      internalLinks: 4,
      externalLinks: 1,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 245,
    },
    {
      url: "https://www.acmecorp.io/careers",
      statusCode: 200,
      title: "Careers | Acme Corp",
      metaDescription:
        "Join the Acme Corp team. We're hiring engineers, marketers, and customer success managers.",
      canonical: "https://www.acmecorp.io/careers",
      h1Tags: ["Work at Acme Corp"],
      h2Tags: ["Open Roles", "Benefits", "Culture"],
      wordCount: 650,
      internalLinks: 5,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: "index,follow",
      responseTimeMs: 270,
    },
    {
      url: "https://www.acmecorp.io/legal/privacy-policy",
      statusCode: 200,
      title: "Privacy Policy | Acme Corp",
      metaDescription:
        "Acme Corp privacy policy. How we collect, use, and protect your data.",
      canonical: "https://www.acmecorp.io/legal/privacy-policy",
      h1Tags: ["Privacy Policy"],
      h2Tags: ["Data Collection", "Data Use", "Your Rights", "Contact"],
      wordCount: 2400,
      internalLinks: 3,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: "noindex,follow",
      responseTimeMs: 240,
    },
    {
      url: "https://www.acmecorp.io/legal/terms-of-service",
      statusCode: 200,
      title: "Terms of Service | Acme Corp",
      metaDescription:
        "Acme Corp terms of service. Read before using our platform.",
      canonical: "https://www.acmecorp.io/legal/terms-of-service",
      h1Tags: ["Terms of Service"],
      h2Tags: ["Acceptance", "Services", "Limitations", "Termination"],
      wordCount: 3100,
      internalLinks: 2,
      externalLinks: 0,
      missingAltCount: 0,
      robotsMeta: "noindex,follow",
      responseTimeMs: 235,
    },
  ];

  await prisma.crawledPage.createMany({
    data: pagesData.map((p) => ({ crawlId: crawl.id, ...p })),
  });

  // Retrieve pages by URL so we can reference their IDs in issues
  const pages = await prisma.crawledPage.findMany({
    where: { crawlId: crawl.id },
    select: { id: true, url: true },
  });
  const pageId = (url: string) => pages.find((p) => p.url === url)?.id ?? null;

  console.log(`   ✓ CrawledPages: ${pages.length}`);

  // ── SEO Issues ────────────────────────────────────────────────────────────
  await prisma.seoIssue.createMany({
    data: [
      // ── CRITICAL ──────────────────────────────────────────────────────────
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/docs/getting-started"),
        type: "BROKEN_INTERNAL_LINK",
        severity: "CRITICAL",
        title: "Internal link points to a 404 page",
        description:
          "The page /docs (and 3 other pages) link to /docs/getting-started, which returns a 404 Not Found. This creates a poor user experience and wastes crawl budget.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/products/seo-audit-tool"),
        type: "MISSING_CANONICAL",
        severity: "CRITICAL",
        title: "Missing canonical tag on product page",
        description:
          "/products/seo-audit-tool has no canonical tag. This page is accessible at multiple URLs (with and without trailing slash, and via HTTP), risking duplicate content penalties.",
      },
      // ── HIGH ──────────────────────────────────────────────────────────────
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/products/rank-tracker"),
        type: "MISSING_CANONICAL",
        severity: "HIGH",
        title: "Missing canonical tag on /products/rank-tracker",
        description:
          "/products/rank-tracker has no canonical tag. Without a canonical, search engines may index multiple URL variants, diluting ranking signals for this high-value product page.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/blog"),
        type: "MISSING_H1",
        severity: "HIGH",
        title: "Blog index page has no H1 tag",
        description:
          "The /blog index page contains no H1 element. Search engines rely on H1 to understand the primary topic of a page. This gap reduces relevance signals for SEO.",
      },
      {
        crawlId: crawl.id,
        pageId: null, // site-wide
        type: "MISSING_META_DESCRIPTION",
        severity: "HIGH",
        title: "Missing meta descriptions on 4 pages",
        description:
          "4 pages (/features, /pricing, /products/backlink-analyzer, /blog/core-web-vitals-checklist) are missing meta descriptions. Google often rewrites these with poor-quality snippets, reducing CTR from search results.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/"),
        type: "MULTIPLE_H1_TAGS",
        severity: "HIGH",
        title: "Homepage has multiple H1 tags",
        description:
          'The homepage contains 2 H1 tags ("Enterprise SEO Software" and "Grow Organic Traffic at Scale"). Only one H1 per page is recommended to avoid confusing crawlers about the page\'s primary topic.',
      },
      // ── MEDIUM ────────────────────────────────────────────────────────────
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/products/backlink-analyzer"),
        type: "SLOW_PAGE",
        severity: "MEDIUM",
        title:
          "Slow page response time (2,340 ms) on /products/backlink-analyzer",
        description:
          "The /products/backlink-analyzer page has a server response time of 2,340 ms, well above the recommended 600 ms threshold. Slow TTFB negatively affects Core Web Vitals and rankings.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/contact"),
        type: "THIN_CONTENT",
        severity: "MEDIUM",
        title: "Thin content on /contact (180 words)",
        description:
          "The /contact page has only 180 words, below the 300-word minimum recommended for indexed pages. Thin pages are less likely to rank and may be treated as low-quality by search engines.",
      },
      {
        crawlId: crawl.id,
        pageId: null,
        type: "MISSING_ALT_TEXT",
        severity: "MEDIUM",
        title: "22 images are missing alt text across 6 pages",
        description:
          "22 images across /about, /features, /products/rank-tracker, /products/backlink-analyzer, /blog, and /case-studies are missing alt attributes. This impacts accessibility (WCAG 2.1 Level A) and image SEO.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId(
          "https://www.acmecorp.io/blog/how-to-improve-technical-seo",
        ),
        type: "SLOW_PAGE",
        severity: "MEDIUM",
        title: "Slow response time on high-traffic blog post",
        description:
          "/blog/how-to-improve-technical-seo takes 430 ms to load and 510 ms for the keyword guide. These are among the highest-traffic pages; any latency above 400 ms can reduce user engagement and crawl frequency.",
      },
      {
        crawlId: crawl.id,
        pageId: null,
        type: "EXTERNAL_LINKS_NO_NOOPENER",
        severity: "MEDIUM",
        title: 'External links missing rel="noopener noreferrer"',
        description:
          '14 external links across 5 pages open without rel="noopener noreferrer". This is a security risk (reverse tabnapping) and is flagged by modern browser audits and page experience tools.',
      },
      // ── LOW ───────────────────────────────────────────────────────────────
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/legal/privacy-policy"),
        type: "NOINDEX_PAGE_LINKED",
        severity: "LOW",
        title: "Noindex pages are linked from the navigation",
        description:
          "/legal/privacy-policy and /legal/terms-of-service use robotsMeta=noindex but are linked from the site footer. While this is common for legal pages, it wastes internal link equity and should be audited.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/blog/keyword-research-guide"),
        type: "LARGE_PAGE_SIZE",
        severity: "LOW",
        title: "High word count article may benefit from content splitting",
        description:
          "/blog/keyword-research-guide has 4,100 words. Consider splitting into a content hub with sub-topics to target more specific long-tail keywords and improve internal linking.",
      },
      {
        crawlId: crawl.id,
        pageId: null,
        type: "SCHEMA_MARKUP_MISSING",
        severity: "LOW",
        title: "No structured data on product and blog pages",
        description:
          "Product pages and blog posts lack JSON-LD structured data (Product, Article, FAQ schemas). Adding schema markup can unlock rich results in SERPs, improving CTR by an estimated 15–30%.",
      },
      {
        crawlId: crawl.id,
        pageId: pageId("https://www.acmecorp.io/case-studies"),
        type: "MISSING_ALT_TEXT",
        severity: "LOW",
        title: "Customer logos on /case-studies missing alt text",
        description:
          "The /case-studies page contains 6 customer logo images without alt attributes. Alt text on logos improves accessibility and provides keyword context for brand-related searches.",
      },
    ],
  });

  const issueCount = await prisma.seoIssue.count({
    where: { crawlId: crawl.id },
  });
  console.log(`   ✓ SeoIssues: ${issueCount}`);

  // ── Recommendations ───────────────────────────────────────────────────────
  await prisma.recommendation.createMany({
    data: [
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Fix broken link to /docs/getting-started",
        description:
          "Remove or update all internal links pointing to /docs/getting-started. Either restore the missing page or redirect it to /docs using a 301 redirect in next.config.ts. This is blocking crawl budget and causing user 404 errors.",
        impact: "HIGH",
        status: "IN_PROGRESS",
        affectedPages: 4,
      },
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Add canonical tags to all product pages",
        description:
          'Add a self-referencing <link rel="canonical" href="..."> tag to /products/seo-audit-tool and /products/rank-tracker. Without canonicals, Google may index both the trailing-slash and non-trailing-slash versions separately, splitting PageRank.',
        impact: "HIGH",
        status: "PENDING",
        affectedPages: 2,
      },
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Write unique meta descriptions for all 4 uncovered pages",
        description:
          "Craft compelling 140–160 character meta descriptions for /features, /pricing, /products/backlink-analyzer, and /blog/core-web-vitals-checklist. Include target keywords and a clear value proposition to improve click-through rate from SERPs.",
        impact: "HIGH",
        status: "PENDING",
        affectedPages: 4,
      },
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Optimize server response time on /products/backlink-analyzer",
        description:
          "Profile the /products/backlink-analyzer route. The 2,340 ms TTFB suggests a slow data fetch or unoptimized component. Use Next.js `Suspense` with streaming, add Redis caching for any API calls, and enable ISR with a 60-second revalidation window.",
        impact: "MEDIUM",
        status: "PENDING",
        affectedPages: 1,
      },
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Add JSON-LD structured data to product and blog pages",
        description:
          "Implement `Product` schema on /products/* pages and `Article` schema on /blog/* posts. Add `FAQPage` schema to any page with Q&A sections. Use Google's Rich Results Test to validate. Expected impact: rich snippets in 4–6 weeks.",
        impact: "MEDIUM",
        status: "PENDING",
        affectedPages: 10,
      },
      {
        projectId: projectCorp.id,
        crawlId: crawl.id,
        title: "Add alt text to all 22 images missing descriptions",
        description:
          "Audit all <img> elements across the site using the crawl report and write descriptive alt attributes. Prioritize /case-studies (6 logo images) and /blog (4 images). Use descriptive, keyword-aware text — avoid keyword stuffing.",
        impact: "LOW",
        status: "PENDING",
        affectedPages: 6,
      },
    ],
  });

  const recCount = await prisma.recommendation.count({
    where: { projectId: projectCorp.id },
  });
  console.log(`   ✓ Recommendations: ${recCount}`);

  // ── Report ────────────────────────────────────────────────────────────────
  await prisma.report.create({
    data: {
      projectId: projectCorp.id,
      crawlId: crawl.id,
      title: "SEO Health Report – April 2026",
      summary:
        "The Acme Corporate Site crawl (April 2026) audited 20 pages and identified 14 issues: 2 critical, 4 high, 5 medium, and 3 low severity. The site health score is 62/100. Top priorities are resolving the broken /docs/getting-started link, adding canonical tags to product pages, and writing meta descriptions for the 4 pages currently missing them. Addressing just the critical and high-severity issues is projected to lift the health score to ~80.",
      healthScore: 62,
      createdAt: hoursAgo(0.5),
    },
  });

  console.log(
    `   ✓ Report: "SEO Health Report – April 2026" (health score: 62)`,
  );
  console.log("\n✅  Seed complete.");
}

main()
  .catch((err) => {
    console.error("❌  Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
