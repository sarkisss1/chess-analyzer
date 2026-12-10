// Same-origin Stockfish asset proxy. Preserve the MIME type required by WebAssembly.instantiateStreaming.
const ALLOWED = new Set(["stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm"]);

export async function onRequestGet({ params }) {
  const name = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  if (!ALLOWED.has(name)) return new Response("Not found", { status: 404 });

  const upstream = await fetch("https://unpkg.com/stockfish@19.0.1/bin/" + name, {
    headers: { "User-Agent": "ChessAnalyzer/1.0", "Accept": name.endsWith(".wasm") ? "application/wasm" : "text/javascript" }
  });
  if (!upstream.ok) return new Response("Stockfish asset unavailable", { status: upstream.status });

  const headers = new Headers();
  headers.set("Content-Type", name.endsWith(".wasm") ? "application/wasm" : "text/javascript; charset=utf-8");
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(upstream.body, { status: 200, headers });
}
