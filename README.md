# Chess Analyzer

Telegram Mini App for reviewing public Chess.com games.

## Features

- Search public Chess.com profiles through a same-origin Cloudflare Pages Function.
- Load up to 100 recent games from the latest six monthly archives.
- Show public Blitz, Rapid and Bullet ratings.
- Filter games by time control.
- Replay PGN games on the interactive board.
- Analyze every move with Stockfish 19 Lite (single-threaded WASM), with best-move suggestions, evaluation graph, move classifications and an accuracy summary.
- Responsive layout for desktop, mobile and Telegram Mini Apps.

## Deployment

### Cloudflare Pages
- Repository: `sarkisss1/chess-analyzer`
- Production branch: `main`
- Build command: leave empty
- Build output directory: repository root
- Chess.com API proxy: `functions/chess/[[path]].js`
- Stockfish asset proxy: `functions/engine/[[path]].js`

Cloudflare Pages Functions handles Chess.com requests at `/chess/player/...` and serves the Stockfish JavaScript/WASM at `/engine/...`, all on the same origin as the app. This avoids browser CORS issues and keeps the engine's worker and WASM assets together.

### Telegram bot Worker
- Worker source: `worker/index.js`
- Wrangler config: `worker/wrangler.toml`
- Worker name: `chess-analyzer-bot`

The bot Worker handles Telegram webhook updates and opens the Pages app. The frontend no longer relies on the Worker for Chess.com data.

## Privacy and safety

- Only public Chess.com profile, rating and game archive data is read.
- No Chess.com password, login cookie, or private credential is requested.
- Stockfish runs locally in the browser; positions are not uploaded to an analysis server.

## Engine

Stockfish 19 Lite single-threaded is served through the same-origin Pages Function from the official `stockfish@19.0.1` npm package. The engine is loaded directly as a Web Worker; its matching WASM file is served with the `application/wasm` MIME type. Stockfish.js is GPL-3.0; see the upstream package and license before redistributing modified engine binaries.

## Smoke checks

GitHub Actions checks the deployed Pages site, profile/stats/archive endpoints for `sark1s67`, the Stockfish JavaScript/WASM endpoints, and a real Chromium UCI + in-app first-position analysis smoke test after each push to `main`.
