import { prisma } from "@/lib/db/prisma";

export interface IssueQuery {
  page: number;
  limit: number;
}

export async function listIssues(crawlId: string, { page, limit }: IssueQuery) {
  const skip = (page - 1) * limit;
  const [total, items] = await prisma.$transaction([
    prisma.seoIssue.count({ where: { crawlId } }),
    prisma.seoIssue.findMany({
      where: { crawlId },
      skip,
      take: limit,
      orderBy: { severity: "asc" },
    }),
  ]);
  return { items, total, page, limit };
}
