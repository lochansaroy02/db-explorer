# PG Explorer

A read-only Next.js app for browsing PostgreSQL tables and rows.

```sh
pnpm install
pnpm dev
```

Open http://127.0.0.1:3000. The home page discovers server-side environment variables whose values start with `postgres://` or `postgresql://`. Add named connections such as `REPORTING_DATABASE_URL` to `.env` and restart the app. See `.env.example` for the format.

Choose a database and select a table. The table list can be searched by schema or table name. Data is paginated in groups of 50. Select a row number to see its full values.

The app binds to loopback and has no sign-in. Keep it local or put it behind authenticated access before sharing it. Use PostgreSQL roles with only the schema and SELECT privileges needed for browsing.
