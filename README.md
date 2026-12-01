# NotOnMap's Impact Expedition

Don't just visit. Belong.

A full-screen pitch page for NotOnMap's three-valley journey in Chamba, Himachal Pradesh, and a studio where travel operators put their own brand on it. Plain HTML, CSS and JavaScript, with no build step or server.

| File | What it is |
|---|---|
| `index.html` | The page tourists see |
| `studio.html` | Operators choose a journey, swap sessions, add their brand, then copy a pitch link or download a PDF |
| `credits.html` | Photo authors, licences and sources |
| `data/trip.js` | Journeys, days, experiences and photo credits |
| `js/stage.js` | WebGL stage: photo + depth map, mist, snow, transitions |
| `film/` | 30-second teaser, wide and vertical |

## Run
`python3 -m http.server 8123`, then open http://localhost:8123. Opening the files directly will not work: browsers block WebGL textures from `file://`.

## Deploy
Push to GitHub and turn on Pages (Settings > Pages > main, root). Any static host works.

## Pitch links
The brand and itinerary sit in the link after `#p=`, which browsers do not send to the server. Anyone holding the link can read them. Input is validated before it is shown.

## Print
At the foot of `index.html`, operators add company name, logo and contact details, then Print or Download PDF. It prints the itinerary as customised on the page. The studio has the same option. Built in the browser by `js/pdf.js` and `js/printkit.js`. Hidden on branded pitch links, which clients see.

## Swap a photo
Replace `img/NAME.webp` (2400 px), `img/NAME-s.webp` (1100 px) and `img/NAME-d.webp` (depth map; a flat grey image also works), then edit its entry in `data/trip.js`.

## Before going live
- Figures, names, travel times and Dwat Mahadev stays are still being confirmed.
- Photos show the wider area, not Mystic Village, H2O House, Saal Valley or Dwat Mahadev. Replace them when approved photos exist.
- The `deodar_wall` photo's location is not confirmed.
- Photo licences do not cover consent from people shown; check before paid advertising.
- CC BY-SA photos: keep credits, and share adapted versions (including the teaser) under the same licence.

Teaser photo credits: see `credits.html`. Fonts: Rozha One and Mukta (SIL OFL). jsPDF: MIT. Depth maps: Depth Anything V2 Small (Apache 2.0).
