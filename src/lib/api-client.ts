// Typed fetch helper for calling the app's own API routes from client components.
// All API routes return { data: T } on success (see src/lib/api/response.ts).

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(path, init);
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      (body as { error?: { message?: string } })?.error?.message ??
      `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }

  return (body as { data: T }).data;
}
