import { z } from "zod";

export const createCrawlSchema = z.object({
  startUrl: z.string().url().optional(),
  maxDepth: z.number().int().min(1).max(10).optional(),
  maxPages: z.number().int().min(1).max(50000).optional(),
});

export type CreateCrawlInput = z.infer<typeof createCrawlSchema>;
