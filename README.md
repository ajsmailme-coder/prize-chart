# Prize chart

A family points chart that runs as a home-screen web app.

- `docs/` is the built app, served by GitHub Pages.
- `prize-chart/src` and `prize-chart/build.js` build the page.
- `chart-app/build-app.mjs <api url> <publishable key> ../docs` builds the app from the page.
- `chart-app/db/schema.sql` is the database (Supabase).

No points, family code, PIN or password is kept in this repository.
