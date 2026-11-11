# kuljettajaohje-server

Backend for hsl-map-web-ui. Serves route alerts from the Transitlog database and the UI
message (info banner) from the JORE/map database, plus a Basic Auth-protected admin page
for setting the UI message.

## Development

Requires Node 24. Put the connection strings and the admin password in an `.env` file:

```bash
PG_TRANSITLOG_CONNECTION_STRING=postgres://user:password@host:5432/transitlog
PG_JORE_CONNECTION_STRING=postgres://user:password@host:5432/jore
ADMIN_PASSWORD=change-me
```

Install the dependencies and start the server (it runs the DB migrations on startup):

```bash
npm install
npm start
```

Then open `http://localhost:3001/alerts?31M2M[date]=2026-01-31`, for example. The server
returns the alerts of that route on that date.

Run the same checks as CI (format check and unit tests):

```bash
npm run check-and-build
```

## Docker

```bash
docker build --target production -t kuljettajaohje-server .
docker run -d -p 3001:3001 --env-file .env kuljettajaohje-server
```

## Releases

CI publishes `hsldevcom/kuljettajaohje-server:edge` from `main`. To release a version, run
`npm version <x.y.z>` and `git push --follow-tags`. CI then publishes the `x.y.z`, `x.y`
and `x` tags.
