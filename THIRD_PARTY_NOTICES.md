# Third-party notices

This project loads two third-party libraries on demand for its chess minigame.

## Stockfish.js 19.0.1 Lite Single

- Project: https://github.com/nmrugg/stockfish.js
- Distribution: https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-lite-single.js
- Matching WebAssembly file: `stockfish-19-lite-single.wasm` in the same CDN directory.
- License: GNU General Public License v3.0 (GPL-3.0).
- Copyright: Stockfish and Stockfish.js contributors.

The engine is not committed as a binary in this repository. The browser downloads it only when the player opens the chess challenge. The engine runs in a local Web Worker; the game sends UCI commands and FEN positions to that worker.

The upstream project publishes full, lite, and single-threaded browser builds. This project uses the lite single-threaded build because it works without cross-origin isolation headers. See the upstream README and license for complete terms:
https://github.com/nmrugg/stockfish.js

## chess.js 1.4.0

- Project: https://github.com/jhlywa/chess.js
- Distribution: https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm
- License: BSD 2-Clause.
- Copyright: © 2025 Jeff Hlywa.

The library validates legal chess moves and game-state rules. It is imported only when the chess challenge is opened. See the upstream license:
https://github.com/jhlywa/chess.js/blob/master/LICENSE

## Other game code

The perspective platformer, checkers rules/AI, Rubik's cube sticker transformations, UI, and game logic in this repository are original project code unless otherwise noted.
