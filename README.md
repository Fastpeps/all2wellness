# Hand

A multiplayer card game for phones, played at https://hand-card-game.vercel.app

- `index.html`: the whole game screen (home, waiting room, table, sounds, music)
- `rules.js`: what counts as a valid run or set
- `engine.js`: game logic (dealing, turns, laying down, scoring)
- `api/game.js`: the online server that keeps each game in sync
- `characters.js`: the 24 drawn characters
- `tests/`: automated checks (`node tests/server.js` runs a local copy on port 4173)

Deploy: `VERCEL_TOKEN=... python3 deploy.py`
