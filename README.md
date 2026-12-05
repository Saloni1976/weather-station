# Weather Station System (Node.js + Express.js)

A server-side web app for recording and viewing weather readings from multiple stations.

## Run locally
```bash
npm install
npm start          # http://localhost:3000
```

## What it demonstrates
| Requirement | Where |
|---|---|
| Express routing | `routes/pages.js`, `stations.js`, `readings.js`, `api.js` (GET/POST, route params `/stations/:id`, query strings `/readings?station=2`) |
| Middleware | `middleware/logger.js` (custom), `express.urlencoded`, `express.json`, `express.static`, `validate.js` (route-level) |
| Request–response handling | `res.render`, `res.redirect`, `res.json`, status codes 200/201/302/400/404/500 |
| Static file serving | `public/css/style.css` |
| Form processing | `views/reading-form.ejs`, `views/station-form.ejs` (HTML POST forms) |
| Server-side validation | `middleware/validate.js` (types, ranges, required, duplicates); errors re-rendered next to each field |
| Error handling | `middleware/errorHandler.js` (404 + central error handler; HTML for pages, JSON for `/api`) |
| Deployment | See below |

## Routes
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Dashboard: latest reading per station |
| GET | `/stations/new`, POST `/stations` | Add a station |
| GET | `/stations/:id` | Readings for one station |
| GET | `/readings` | All readings (`?station=ID` filter) |
| GET | `/readings/new`, POST `/readings` | Log a reading |
| GET | `/api/stations`, `/api/readings` | JSON data |
| POST | `/api/readings` | Add reading via JSON |
| GET | `/about`, `/crash` | Static page / demo of 500 error page |

## Deploy on Render (free)
1. Push this folder to a GitHub repository (`git init`, `git add .`, `git commit`, `git push`).
2. On https://render.com choose **New → Web Service** and connect the repo.
3. Settings: **Runtime** Node, **Build Command** `npm install`, **Start Command** `npm start`.
4. Click **Create Web Service**. Render sets `PORT` automatically (the app reads `process.env.PORT`).
5. Your live URL will look like `https://your-app.onrender.com`.

Note: data is stored in memory, so it resets when the server restarts or sleeps.
