# DP-600 Practice Lab

A free, unofficial study app for Microsoft's DP-600 (Fabric Analytics Engineer) exam. It is not real exam content.

**[Open the app](https://dp600.paudelbijay.com)**

## Features
- 1,452 practice questions across 60 topics
- Lessons, a mock exam and flashcards
- SQL, KQL and DAX drills, with 36 hands-on lab tasks
- Voice clips, and an installable app (web app manifest and service worker)
- Progress sync, unlocked with a 6-digit PIN that is stored only as a salted hash

## How it's built
Plain HTML and JavaScript with no build step. One serverless function (`api/sync.js`) saves progress to a Neon Postgres database.

| Path | Contents |
|---|---|
| `index.html`, `app.js` | The app |
| `data*.js`, `bank.js` | Study content |
| `api/sync.js` | Progress sync |
| `voice/` | Audio clips |

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
Progress sync needs a deployment with `DATABASE_URL` set.

## Credits
Extra questions, flashcards and cheat sheet by mattamundson (dp600-stark-v2), used with permission.
