import { NextResponse } from "next/server";
import type { ZodIssue } from "zod";

function json<T>(data: T, status: number): NextResponse {
  return NextResponse.json(data, { status });
}

export function ok<T>(data: T): NextResponse {
  return json({ data }, 200);
}

export function created<T>(data: T): NextResponse {
  return json({ data }, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function badRequest(message: string): NextResponse {
  return json({ error: { message } }, 400);
}

export function unauthorized(): NextResponse {
  return json({ error: { message: "Authentication required" } }, 401);
}

export function forbidden(): NextResponse {
  return json({ error: { message: "Insufficient permissions" } }, 403);
}

export function notFound(resource = "Resource"): NextResponse {
  return json({ error: { message: `${resource} not found` } }, 404);
}

export function validationError(issues: ZodIssue[]): NextResponse {
  return json(
    {
      error: {
        message: "Validation failed",
        issues: issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
    },
    422,
  );
}

export function serverError(err: unknown): NextResponse {
  const message =
    process.env.NODE_ENV === "development" && err instanceof Error
      ? err.message
      : "Internal server error";
  return json({ error: { message } }, 500);
}
