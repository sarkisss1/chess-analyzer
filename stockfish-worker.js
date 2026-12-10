// Stockfish 19 Lite, single-threaded WebAssembly engine.
// The worker is same-origin; the matching WASM is loaded from the same pinned CDN release.
const STOCKFISH_BASE = "https://unpkg.com/stockfish@19.0.1/bin/";
self.Module = {
  locateFile(file) {
    return new URL(file, STOCKFISH_BASE).href;
  },
  onAbort(reason) {
    self.postMessage("error Stockfish initialization failed: " + String(reason));
  }
};
self.addEventListener("error", (event) => {
  self.postMessage("error " + (event.message || "Stockfish worker error"));
});
self.addEventListener("unhandledrejection", (event) => {
  self.postMessage("error " + String(event.reason || "Stockfish initialization rejected"));
});
importScripts(STOCKFISH_BASE + "stockfish-19-lite-single.js");
