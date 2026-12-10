# Chess Analyzer

Telegram Mini App for reviewing public Chess.com games.

## Current prototype

- Search a public Chess.com username.
- Load recent games from public monthly archives.
- Filter games by time control.
- Select a game and step through its PGN moves on a board.
- Responsive layout for desktop and mobile, with Telegram Mini App expansion when opened inside Telegram.

## Deployment

This repository is intended for Cloudflare Pages. The app is a static site served from the repository root:

- Build command: leave empty
- Build output directory: `/` (root)

Cloudflare Pages should deploy automatically when changes are pushed to `main`.

## Notes

The current version is the first functional interface prototype. Stockfish engine evaluation, move classifications, accuracy calculations, and Telegram bot launch configuration are not implemented yet.

Chess.com public API data is used for public profile, stats, and game archive reads. Do not enter Chess.com passwords or private credentials into this app.
