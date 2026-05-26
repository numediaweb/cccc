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
- Selects each card once, then places all of that card's uses on the field.
- Places simulated deployments at randomized field positions or inside a painted
  placement area.
- Lets you step manually or run the whole flow automatically.
- Logs every simulated click/deployment for review.

## Painting A Placement Area

1. Step or run to the Battle screen.
2. Keep `Deploy pattern` set to `Painted area`.
3. Click `Paint`, then drag on the battlefield where placements should happen.
4. Use `Erase` or `Clear` to remove painted areas.
5. Click `View`, then run or step the workflow.

When a card has `x9`, the simulator selects that card once and then sends nine
field placements into the painted area before moving to the next card.

## Files

- `app/index.html` - app shell
- `app/styles.css` - layout and responsive styling
- `app/app.js` - simulator state machine and deployment logic
