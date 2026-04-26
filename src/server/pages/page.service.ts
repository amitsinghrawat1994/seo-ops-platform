import { prisma } from "@/lib/db/prisma";

export interface PageQuery {
  page: number;
  limit: number;
}

export async function listPages(crawlId: string, { page, limit }: PageQuery) {
  const skip = (page - 1) * limit;
  const [total, items] = await prisma.$transaction([
    prisma.crawledPage.count({ where: { crawlId } }),
    prisma.crawledPage.findMany({
      where: { crawlId },
      skip,
      take: limit,
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return { items, total, page, limit };
}
