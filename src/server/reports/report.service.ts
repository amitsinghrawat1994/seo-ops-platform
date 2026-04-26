import { prisma } from "@/lib/db/prisma";

export async function listReports(projectId: string) {
  return prisma.report.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });
}
