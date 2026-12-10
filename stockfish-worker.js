// Stockfish 19 Lite single-threaded engine. Runs locally in the user's browser.
const ENGINE_BASE = "https://unpkg.com/stockfish@19.0.1/bin/";

self.postMessage("chess-analyzer-loader:starting");
self.Module = {
  locateFile(path) {
    return ENGINE_BASE + path;
  }
};

try {
  importScripts(ENGINE_BASE + "stockfish-19-lite-single.js");
  self.postMessage("chess-analyzer-loader:loaded");
} catch (error) {
  self.postMessage("chess-analyzer-loader:error:" + String(error?.message || error));
  throw error;
}
