// Cloudflare Pages Function: same-origin proxy for Chess.com's public API.
export async function onRequestGet({ request, params }) {
  const rawPath = Array.isArray(params.path)
    ? params.path.join("/")
    : String(params.path || "");

  const segments = rawPath.split("/").filter(Boolean);
  if (
    segments.length < 2 ||
    segments[0] !== "player" ||
    segments.some((part) => part === "." || part === ".." || !/^[a-zA-Z0-9_-]+$/.test(part))
  ) {
    return json({ error: "Invalid Chess.com API path" }, 400);
  }

  const apiPath = segments.map(encodeURIComponent).join("/");
  try {
    const upstream = await fetch("https://api.chess.com/pub/" + apiPath, {
      headers: {
        Accept: "application/json",
        "User-Agent": "ChessAnalyzer/1.0 (https://github.com/sarkisss1/chess-analyzer; contact: sarkisss1)"
      }
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        "X-Chess-Upstream-Status": String(upstream.status)
      }
    });
  } catch (error) {
    return json({
      error: "Chess.com API is temporarily unreachable",
      detail: String(error?.message || error)
    }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
