# Rehavelis web

Next.js frontend (Static Export). Run inside the Dev Container.

```bash
npm run dev -- --hostname 0.0.0.0   # http://localhost:3000
npm run build                       # static export into out/
npm run lint
```

## Assessment API

- With `NEXT_PUBLIC_API_BASE_URL` set (for example in `.env.local`), the app calls the Django API:

  ```bash
  echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env.local
  ```

  Restart `npm run dev` after changing it. The API needs placeholder content
  (`uv run python manage.py seed_placeholder` in `apps/api`).
- Without it, `npm run dev` uses a development-only mock with placeholder content (D-70).
  A production build without it fails on purpose.
