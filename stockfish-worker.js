// Stockfish 19 Lite single-threaded engine. Runs locally in the user's browser.
// Use unpkg first; keep the engine JS and its matching WASM on the same CDN.
const ENGINE_BASE = "https://unpkg.com/stockfish@19.0.1/bin/";

self.Module = {
  locateFile(path) {
    return ENGINE_BASE + path;
  }
};

importScripts(ENGINE_BASE + "stockfish-19-lite-single.js");
