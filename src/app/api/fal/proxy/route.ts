/**
 * Server proxy for fal.ai requests.
 *
 * The browser attaches the visitor's own fal key in an `x-fal-user-key`
 * header. We validate the shape, forward to fal.run using it as the
 * `Authorization` credential, and stream the response back. No server-side
 * FAL_KEY fallback exists. If the header is missing or malformed, we respond
 * 401 so the studio renders an "add key" card.
 */

export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set([
  "queue.fal.run",
  "fal.run",
  "rest.fal.ai",
  "v3.fal.media",
  "v3b.fal.media",
  "v2.fal.media",
  "fal.media",
]);

const KEY_SHAPE = /^fal_[A-Za-z0-9_-]{20,}$/;

function jsonError(message: string, status: number): Response {
  return new Response(JSON.stringify({ detail: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function forward(req: Request): Promise<Response> {
  const userKeyRaw = req.headers.get("x-fal-user-key")?.trim();
  if (!userKeyRaw || !KEY_SHAPE.test(userKeyRaw)) {
    return jsonError("Please add your fal API key in Settings.", 401);
  }

  const targetRaw = req.headers.get("x-fal-target-url");
  if (!targetRaw) {
    return jsonError("Missing x-fal-target-url header.", 400);
  }

  let target: URL;
  try {
    target = new URL(targetRaw);
  } catch {
    return jsonError("Invalid target URL.", 400);
  }
  if (target.protocol !== "https:" || !ALLOWED_HOSTS.has(target.hostname)) {
    return jsonError("Target host is not allowed.", 403);
  }

  const method = req.method.toUpperCase();
  if (method !== "GET" && method !== "POST" && method !== "PUT") {
    return jsonError("Method not allowed.", 405);
  }

  const contentType = req.headers.get("content-type") ?? "application/json";
  const headers: Record<string, string> = {
    Authorization: `Key ${userKeyRaw}`,
    Accept: "application/json",
  };
  if (method !== "GET") {
    headers["Content-Type"] = contentType;
  }

  const outgoing: RequestInit = {
    method,
    headers,
  };

  if (method !== "GET") {
    const body = await req.arrayBuffer();
    if (body.byteLength > 0) outgoing.body = body;
  }

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), outgoing);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upstream fetch failed";
    return jsonError(message, 502);
  }

  const responseBody = await upstream.arrayBuffer();
  return new Response(responseBody, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(req: Request) {
  return forward(req);
}

export async function POST(req: Request) {
  return forward(req);
}

export async function PUT(req: Request) {
  return forward(req);
}
