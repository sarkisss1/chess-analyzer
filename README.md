# Chess Analyzer

Telegram Mini App for reviewing public Chess.com games.

## Features

- Search public Chess.com profiles through a Cloudflare Worker proxy.
- Load up to 100 recent games from the latest six monthly archives.
- Show public Blitz, Rapid and Bullet ratings.
- Filter games by time control.
- Replay PGN games on an interactive board.
- Analyze every position locally in the browser with Stockfish 19 Lite (single-threaded WASM).
- Responsive layout for desktop, mobile and Telegram Mini Apps.

## Deployment

### Cloudflare Pages
- Repository: `sarkisss1/chess-analyzer`
- Production branch: `main`
- Build command: leave empty
- Build output directory: `/` (repository root)

### Cloudflare Worker
- Worker source: `worker/index.js`
- Wrangler config: `worker/wrangler.toml`
- Worker name: `chess-analyzer-bot`
- The Worker serves the Telegram webhook and proxies public Chess.com API requests at `/chess/player/...`.

The Pages app calls the Worker proxy; it does not call Chess.com directly from the browser. The proxy supplies the identifying User-Agent required by Chess.com's public API.

## Privacy and safety

- Only public Chess.com profile, rating and game archive data is read.
- No Chess.com password, login cookie, or private credential is requested.
- Stockfish runs locally in the browser; positions are not uploaded to an analysis server.

## Engine

Stockfish 19 Lite single-threaded is loaded from the official `stockfish@19.0.1` npm package via jsDelivr. The JavaScript and matching WASM file must both remain available. Stockfish.js is GPL-3.0; see the upstream package and license before redistributing modified engine binaries.

## Smoke checks

GitHub Actions checks the deployed Pages site, Worker version, the Chess.com lookup for the configured smoke-test username, and the Stockfish CDN assets after each push to `main`.
