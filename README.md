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
| `film/` | 42-second silent ad (film plus on-screen text, see `exports/edit/PLAN.md`) cut from the footage in `Video/` (git-ignored), wide 1920×1080 and vertical 1080×1920; `clip-*` is the 5.7 s loop on the page (film 11.6–17.3 s). 1080p masters (CRF 15) sit in `exports/` (git-ignored) |

## Run
`python3 -m http.server 8123`, then open http://localhost:8123. Opening the files directly will not work: browsers block WebGL textures from `file://`.

## Deploy
Push to GitHub and turn on Pages (Settings > Pages > main, root). Any static host works.

## Pitch links
The brand and itinerary sit in the link after `#p=`, which browsers do not send to the server. Anyone holding the link can read them. Input is validated before it is shown.

## Print
At the foot of `index.html`, operators add company name, logo and contact details, then Print or Download PDF. It prints the itinerary as customised on the page. The studio has the same option. Built in the browser by `js/pdf.js` and `js/printkit.js`. Hidden on branded pitch links, which clients see.

## Swap a photo
Replace `img/NAME.webp` (2400 px), `img/NAME-s.webp` (1100 px) and `img/NAME-d.webp` (depth map, only for the ten film scenes; a flat grey image also works), then edit its entry in `data/trip.js`. Originals live in `Photos for webpage/` (git-ignored); `PHOTOS[NAME].title` names the source file.

## Before going live
- Figures, names, travel times and Dwat Mahadev stays are still being confirmed.
- Page photos are NotOnMap's own. Confirm photographer names for credits (shown as "NotOnMap" for now) and that the places shown match the copy; captions describe only what is visible.
- Film depth maps are simple gradients, not computed. Recompute with Depth Anything V2 Small for stronger parallax.
- Check consent from people shown before paid advertising.
- `img/share.jpg` still shows an earlier CC BY-SA photo (credited on `credits.html`). Remake it from the live page, then drop `FILM_PHOTOS` from `data/trip.js`.
- The film footage came with Himachal Tourism and Chalo Chamba logos, cropped out in the edit. Confirm NotOnMap may use this footage without them before publishing.
- The film has no sound yet.

Photo credits: see `credits.html`. Fonts: Rozha One and Mukta (SIL OFL). jsPDF: MIT. Depth maps: Depth Anything V2 Small (Apache 2.0).
