export type CrawlTrendPoint = {
  date: string;
  pagesCrawled: number;
};

export type SeverityPoint = {
  severity: "Critical" | "High" | "Medium" | "Low";
  count: number;
};

export type RecommendationPoint = {
  id: string;
  title: string;
  impact: "High" | "Medium" | "Low";
  affectedPages: number;
};

export const mockDashboardData = {
  seoHealthScore: {
    value: 78,
    delta: 4,
  },
  pagesCrawled: 4180,
  criticalIssues: 42,
  warnings: 117,
  crawlTrend: [
    { date: "Apr 20", pagesCrawled: 560 },
    { date: "Apr 21", pagesCrawled: 610 },
    { date: "Apr 22", pagesCrawled: 640 },
    { date: "Apr 23", pagesCrawled: 710 },
    { date: "Apr 24", pagesCrawled: 680 },
    { date: "Apr 25", pagesCrawled: 760 },
    { date: "Apr 26", pagesCrawled: 820 },
  ] satisfies CrawlTrendPoint[],
  severityBreakdown: [
    { severity: "Critical", count: 42 },
    { severity: "High", count: 58 },
    { severity: "Medium", count: 73 },
    { severity: "Low", count: 26 },
  ] satisfies SeverityPoint[],
  topRecommendations: [
    {
      id: "rec-1",
      title: "Fix missing canonical tags on faceted category URLs",
      impact: "High",
      affectedPages: 31,
    },
    {
      id: "rec-2",
      title: "Shorten overlong title tags in product detail templates",
      impact: "High",
      affectedPages: 24,
    },
    {
      id: "rec-3",
      title: "Expand thin collection page intro copy above fold",
      impact: "Medium",
      affectedPages: 17,
    },
    {
      id: "rec-4",
      title: "Add descriptive alt text for hero and category images",
      impact: "Medium",
      affectedPages: 44,
    },
  ] satisfies RecommendationPoint[],
} as const;
