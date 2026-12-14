# Israel J. Lozoya: Architecture Portfolio

A static portfolio site hosted on GitHub Pages. Plain HTML, CSS and JavaScript, with no build step.

## Adding or editing projects

All project content lives in **`js/projects.js`**. Each entry looks like this:

```js
{
  slug: "arcadia-32",                   // unique, lowercase-with-dashes (used in the link)
  title: "Arcadia 32",
  tier: 1,                              // 1 = biggest box, 2 = next biggest, 3 = smaller
  location: "Phoenix, AZ",              // shown as "Location" on the project page
  type: "Multifamily",                  // shown on the home page box and as "Project Type"
  ready: false,                         // true = project page is live; false = box shows on the
                                        // home page but can't be opened yet
  cover: "images/projects/arcadia-32.jpg"
  // team: "...", credits: "..."        // optional; defaults are "Israel J. Lozoya and PHX Architecture members"
                                        // and "Israel J. Lozoya"
}
```

The home page fits all eight projects on one screen with no scrolling. Each time it loads, the boxes get a random size and position, following each project's tier:

- **tier 1** (Miralina Resort, Arcadia 32): biggest boxes
- **tier 2** (Sunlit Crest Residence, Apache Apartments): next biggest
- **tier 3** (everything else): smaller boxes, sizes vary

The layout is built for 2 tier-1, 2 tier-2 and 4 tier-3 projects.

All eight boxes always show on the home page, but only projects with `ready: true` can be opened. A project with `ready: false` keeps its box (same look, still colors on hover) but it isn't a link, and opening `project.html?p=<slug>` directly shows "Project not found". When a project's content is final, build its media with `swift tools/build-media.swift <slug>` (see below) and set `ready: true`.

To change a cover, put the file in `images/projects/` and change that project's `cover`. Use color images: the site shows them in black and white and fades them to color on hover. Covers are cropped to fill their box and centered, so keep the main subject near the middle.

Tip: keep images under about 1 MB each (around 2400px on the long side, JPG quality 80) so the site loads fast on phones. On a Mac: `sips -Z 2400 -s formatOptions 80 big.jpg --out images/projects/small.jpg`.

## Project pages: plans, renderings, photos and video

Every project uses the same page (`project.html?p=<slug>`). The cover fills the screen, and below it are **+ PLANS**, **+ RENDERINGS**, **+ CONSTRUCTION**, **+ PROJECT COMPLETION** and **+ VIDEO**. A section with no files is left out.

The files come from the original folders in `images/Portfolio Images_Renderings/<Project Name>/`:

- `Plans/`: PDFs (every page becomes one image) or images
- `Renderings/`: images, or PDFs (every page becomes one image), subfolders included
- `Construction/` and `Project Completion/`: photos (phone photos are turned upright, and their location and camera data are dropped)
- any `.mp4` or `.mov` anywhere in the project folder: video (a `.mov` from a phone is re-encoded as an H.264 `.mp4` with its metadata removed)

The folder name must match the project's slug: "Hideaway Residence" becomes `hideaway-residence`. After adding or changing files, run this on a Mac, in the repo folder:

```sh
swift tools/build-media.swift                      # every project
swift tools/build-media.swift hideaway-residence   # just one
```

Building one project keeps the others already in `js/media.js`. Building every project also makes media for projects that are still `ready: false`; that's harmless (their pages stay hidden) but adds files to the repo, so you may prefer to build only the ready ones.

It writes web-sized images (2400px on the long side) and videos to `images/projects/<slug>/` and the list of files to `js/media.js`. Videos over 95 MB are re-encoded smaller, because GitHub refuses files over 100 MB. A video that was already converted is kept as is; add `--video` to convert it again (each new copy adds its full size to the repo's history, so only do this when the video really changed). Per-file changes, such as leaving a sheet out, cropping it, or trimming a video, are listed under `adjustments` at the top of the tool. The original folder is too big for GitHub, so it is kept out of the repo by `.gitignore`. Keep a copy of it somewhere safe.

## Fonts

The site is styled in **Gotham** (name and project titles), **Gotham Narrow** ("Architectural Portfolio") and **Gotham XNarrow** (contact line). Gotham is a paid font from Hoefler&Co, so it can't be bundled here for free:

- On a computer with Gotham installed, the site shows real Gotham.
- Everywhere else it falls back to free look-alikes bundled in `fonts/`: Montserrat for Gotham, and Sofia Sans Condensed / Extra Condensed for the narrow styles. Both are under the SIL Open Font License.

To show real Gotham to every visitor, buy a web font license from typography.com, add their CSS `<link>` to `index.html` and `project.html`, and check that the family names they give match the ones at the top of `css/style.css` (`--font`, `--font-narrow`, `--font-xnarrow`).

## Previewing locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publishing on GitHub Pages

1. Commit and push to `main`.
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then branch **`main`** and folder **`/ (root)`**, and click **Save**.
4. After a minute the site is live at `https://omarlozoya.github.io/Israel-Lozoya-portfolio/`.

## Privacy: password and search engines

- **Password screen.** `js/gate.js` covers every page with a password box. Once the right password is entered, that browser remembers it. To change the password, run `printf '%s' 'new-password' | shasum -a 256` in Terminal and paste the result into `PASSWORD_HASH` in `js/gate.js`. GitHub Pages has no real login, so the check runs in the browser: it keeps casual visitors out, but the image files themselves are still public on GitHub.
- **Search engines.** Every page has `<meta name="robots" content="noindex, nofollow, noarchive">`, which tells search engines not to list, follow or cache it. Add that line to any new page. `robots.txt` asks crawlers to stay out of the whole site.

## Making updates show up right away

Browsers keep a copy of the site's style and script files for up to 10 minutes. `index.html` and `project.html` load them with a version tag, such as `css/style.css?v=20261213b`. After you change any file in `css/` or `js/`, change that tag in both pages (any new value works, e.g. today's date). Visitors' browsers then load the new files instead of the copies they saved.
