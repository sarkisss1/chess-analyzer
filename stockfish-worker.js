// Stockfish 19 Lite single-threaded engine, served through our same-origin Pages Function.
const ENGINE_BASE = new URL("/engine/", self.location.origin).href;
self.Module = {
  locateFile(path) {
    return ENGINE_BASE + path;
  },
  onAbort(reason) {
    self.postMessage("error Stockfish initialization failed: " + String(reason));
  }
};
self.addEventListener("error", event => {
  self.postMessage("error " + (event.message || "Stockfish worker error"));
});
self.addEventListener("unhandledrejection", event => {
  self.postMessage("error " + String(event.reason || "Stockfish initialization rejected"));
});
try {
  importScripts(ENGINE_BASE + "stockfish-19-lite-single.js");
} catch (error) {
  self.postMessage("error " + String(error?.message || error));
  throw error;
}
