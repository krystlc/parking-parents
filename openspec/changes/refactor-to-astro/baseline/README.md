# Baseline of the present site

This folder records the public site https://parkingparents.com on 2026-12-31, before the change.
The live build has the date 2026-02-23. Each value comes from a GET request.

- `routes.txt`: each public URL that returns status 200. The first 11 lines are pages.
- `pages.json`: title, description, Open Graph text, article tags, heading ids and JSON-LD for each page.

Other facts from the same day:

| Request | Result |
| --- | --- |
| `/kit` (no slash at the end) | 301 to `/kit/`. All page URLs do this. |
| `/nope`, `/parks/nope/` | 404 |
| `/api/newsletter` (GET) | 404 with the same body as `/nope`. The source code would return 405. The API is probably not deployed. |
| `/default-park-og.jpg` | 404 |
| `/robots.txt` | `User-Agent: *` and an empty `Disallow:` |
| `http://` and `www.` | 301 to `https://parkingparents.com/` |

The sitemap has 11 `loc` values without a slash at the end. Each one thus gives a redirect.

| Page | changefreq | priority |
| --- | --- | --- |
| `/`, `/blog`, `/parks` | weekly | 0.8 |
| `/kit` | monthly | 0.8 |
| `/parks/<park>` | weekly | 1.0 |
| `/parks/<park>/<date>` | monthly | 0.5 |

The nearby parks and distances (km) on each park page:

| Park | Nearby parks, in order |
| --- | --- |
| branchton-park | cross-creek-park 3.7, flatwoods-park 3.8, julian-b-lane-park 27.6 |
| cross-creek-park | branchton-park 3.7, flatwoods-park 4.9, julian-b-lane-park 26.9 |
| flatwoods-park | branchton-park 3.8, cross-creek-park 4.9, julian-b-lane-park 23.9 |
| highland-recreation-complex | julian-b-lane-park 30.2, flatwoods-park 50.7, cross-creek-park 51.7 |
| julian-b-lane-park | flatwoods-park 23.9, cross-creek-park 26.9, branchton-park 27.6 |
