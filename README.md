# CCCC Click Flow Lab

Local prototype for testing a click-flow idea against the screenshots in `docs/`.

This app is intentionally a simulator. It does not send clicks to Clash of Clans,
an emulator, or any external window.

## Run

Open this file in a browser:

```text
app/index.html
```

If your browser blocks local image loading, run a local server from the project
folder instead:

```powershell
py -m http.server 4173
```

Then open:

```text
http://localhost:4173/app/
```

On macOS or Linux, use:

```bash
python3 -m http.server 4173
```

## What It Does

- Shows the five reference screens from `docs/`.
- Simulates the main flow: home attack, find battle, army attack, deploy cards,
  and return home.
- Tracks card counts such as `x9` and `x6`.
- Places simulated deployments at randomized field positions.
- Lets you step manually or run the whole flow automatically.
- Logs every simulated click/deployment for review.

## Files

- `app/index.html` - app shell
- `app/styles.css` - layout and responsive styling
- `app/app.js` - simulator state machine and deployment logic
