# Contributing to PackVision AI

1. Create a feature branch from `main` using conventional prefixes (`feat/`, `fix/`, `perf/`, `test/`, `docs/`, `ci/`).
2. Keep changes focused, modular, and free of duplicated logic or artificial filler.
3. Run verification checks before opening a PR:
   - Backend: `cd backend && python manage.py check && pytest -v`
   - Frontend: `cd frontend && npm run lint && npm test && npm run build`
4. Open a Pull Request describing what changed, why, and how it was verified.
5. Never commit secrets, `.env` files, `node_modules/`, `db.sqlite3`, or user-uploaded `media/`.
