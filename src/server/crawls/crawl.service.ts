import { prisma } from "@/lib/db/prisma";
import * as cheerio from "cheerio";
import type { CreateCrawlInput } from "@/lib/validation/crawl.schema";

export async function listCrawls(projectId: string) {
  return prisma.crawl.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCrawl(crawlId: string) {
  return prisma.crawl.findUnique({ where: { id: crawlId } });
}

export async function crawlProjectHomepage(
  projectId: string,
  startUrl: string,
) {
  const crawl = await prisma.crawl.create({
    data: {
      projectId,
      status: "RUNNING",
      maxDepth: 1,
      maxPages: 1,
      startedAt: new Date(),
    },
  });

  const startedAtMs = Date.now();

  try {
    const response = await fetch(startUrl);
    const responseTimeMs = Date.now() - startedAtMs;
    const html = await response.text();

    const $ = cheerio.load(html);

    const title = $("title").first().text().trim() || null;
    const metaDescription =
      $("meta[name='description']").attr("content")?.trim() || null;
    const canonical = $("link[rel='canonical']").attr("href")?.trim() || null;

    const h1Tags = $("h1")
      .map((_, element) => $(element).text().trim())
      .get()
      .filter((text) => text.length > 0);

    const h2Tags = $("h2")
      .map((_, element) => $(element).text().trim())
      .get()
      .filter((text) => text.length > 0);

    const bodyText = $("body").text().replace(/\s+/g, " ").trim();
    const wordCount = bodyText.length > 0 ? bodyText.split(" ").length : 0;

    const startHost = new URL(startUrl).hostname;
    let internalLinks = 0;
    let externalLinks = 0;

    $("a[href]").each((_, element) => {
      const href = $(element).attr("href");
      if (!href) return;

      try {
        const resolved = new URL(href, startUrl);
        if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
          return;
        }

        if (resolved.hostname === startHost) {
          internalLinks += 1;
        } else {
          externalLinks += 1;
        }
      } catch {
        // Ignore invalid URLs found in markup.
      }
    });

    const missingAltCount = $("img").filter((_, element) => {
      const alt = $(element).attr("alt");
      return !alt || alt.trim().length === 0;
    }).length;

    await prisma.crawledPage.create({
      data: {
        crawlId: crawl.id,
        url: response.url || startUrl,
        statusCode: response.status,
        title,
        metaDescription,
        canonical,
        h1Tags,
        h2Tags,
        wordCount,
        internalLinks,
        externalLinks,
        missingAltCount,
        responseTimeMs,
      },
    });

    return prisma.crawl.update({
      where: { id: crawl.id },
      data: {
        status: response.ok ? "COMPLETED" : "FAILED",
        completedAt: new Date(),
        pageCount: 1,
        errorCount: response.ok ? 0 : 1,
      },
    });
  } catch {
    const responseTimeMs = Date.now() - startedAtMs;

    await prisma.crawledPage.create({
      data: {
        crawlId: crawl.id,
        url: startUrl,
        statusCode: null,
        title: null,
        metaDescription: null,
        canonical: null,
        h1Tags: [],
        h2Tags: [],
        wordCount: null,
        internalLinks: 0,
        externalLinks: 0,
        missingAltCount: 0,
        responseTimeMs,
      },
    });

    return prisma.crawl.update({
      where: { id: crawl.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        pageCount: 1,
        errorCount: 1,
      },
    });
  }
}

export async function createCrawl(projectId: string, input: CreateCrawlInput) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { domain: true },
  });

  if (!project) {
    throw new Error("Project not found");
  }

  return crawlProjectHomepage(projectId, input.startUrl ?? project.domain);
}
