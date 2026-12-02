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
- A production build without it calls the API on the same domain (`/api/v1/...`),
  as CloudFront routes `/api/*` to the backend (D-78). Production builds must not
  set it. `.env.local` also applies to `npm run build`, so a local build made with
  it calls `localhost:8000`.

## Body regions

Each region the app can draw has one config in `src/features/regions/` (D-91): its
shapes on the whole-body map, the closer view (crop and side per view), and the
artwork shapes of each pain location key. Region names, pain location keys, and
labels come from the backend. A region shows on the map only when the backend
offers it and a config exists.

## Public pages

`/en/learn/<key>/` (region overview and condition pages) and `/en/sources/` are
built from the database at `next build` (D-90). The build reads the public API at
`CONTENT_API_URL` (in development it falls back to `NEXT_PUBLIC_API_BASE_URL`) and
fails if the API cannot be reached. In development the API needs
`load_content shoulder` (in `apps/api`). After content
changes, rebuild and redeploy. `/en/about/` and `/en/disclaimer/` are plain pages
in the web app. Information pages never link into the assessment (D-41).

## Account pages

`/en/account/...` (log in, sign up, verify email, reset password) call the
django-allauth headless API (D-79) and always need the Django backend, also in
development: set `NEXT_PUBLIC_API_BASE_URL`. Development emails, including
verification links, are printed in the `runserver` console.

## Saved results

A finished result can be saved by a logged-in user (D-83, `src/features/saved-results/`).
Logged-out users go through log in to `/en/account/save-result/`; until then the
result's inputs wait in this tab's `sessionStorage` for at most 1 hour. The server
recomputes the result; the frontend never decides it. The account page lists saved
results (view at `/en/account/result/?id=`), deletes them, and deletes the account.

## Exercises

A single-condition result lists its exercises in order, with their written dose (D-85, D-86, D-92, `src/features/rehabilitation/`). Until the videos exist,
placeholder drawings from `public/media/placeholders/` are shown (T-34).
