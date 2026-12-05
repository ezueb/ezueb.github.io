# D'Adrean's site

One page over Conway's Game of Life. The grid runs behind everything: bright at the top and bottom, dim behind the reading.
Each project has its own small Life pattern (Esvo is the glider). Open `index.html` by double-clicking it. Nothing to install, nothing online.

## See it locally
In a terminal: `cd ~/Projects/dadrean-site && python3 -m http.server 4321 --bind 127.0.0.1`,
then open http://127.0.0.1:4321 (in cmux: `cmux open http://127.0.0.1:4321`). Only this Mac can see it.
Ctrl+C stops it. Refresh the page after editing a file.

## Change things
- **Words:** all in `index.html`, top to bottom: intro, What I'm building, Background, Contact.
- **Colors, fonts and sizes:** the top of `css/site.css`. Headings are Fraunces, text is Geist (both in `type/`).
- **The Game of Life and the project patterns:** `js/site.js`. Each project picks its pattern with `data-p` in `index.html`.
- **Resume:** `resume-source.html` is the web copy of your resume (no phone, GPA or garage revenue). Open it in Chrome and print to PDF as `resume.pdf`, with headers and footers off.

## Older versions (in `.taste-skill/`)
`skyline-dec4` (sunset skyline), `night-panels-dec4` (six photo panels), `scrapbook-dec3`, `comic-dec3`, `night-pro-dec3`, `before-dec3`. `pick-bg` has the five background samples.

## Before it goes online
- Ask Esvo and NestEye if they are fine with what it says about them. One picture is of Esvo's website.
- Take out the `noindex` line near the top of `index.html`, so Google can find it.
