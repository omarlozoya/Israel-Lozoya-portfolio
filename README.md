# Israel J. Lozoya: Architecture Portfolio

A static portfolio site hosted on GitHub Pages. Plain HTML, CSS and JavaScript, with no build step.

## Adding or editing projects

All project content lives in **`js/projects.js`**. Each entry looks like this:

```js
{
  slug: "arcadia-32",                   // unique, lowercase-with-dashes (used in the link)
  title: "Arcadia 32",
  tier: 1,                              // 1 = biggest box, 2 = next biggest, 3 = smaller
  location: "",                         // optional, shown on the project page
  year: "",
  type: "",
  cover: "images/projects/arcadia-32.jpg",
  images: [
    "images/projects/arcadia-32.jpg"
  ],
  description: ""
}
```

The home page fits all eight projects on one screen with no scrolling. Each time it loads, the boxes get a random size and position, following each project's tier:

- **tier 1** (Miralina Resort, Arcadia 32): biggest boxes
- **tier 2** (Sunlit Crest Residence, Apache Apartments): next biggest
- **tier 3** (everything else): smaller boxes, sizes vary

The layout is built for 2 tier-1, 2 tier-2 and 4 tier-3 projects.

To swap a placeholder for a real image, put the file in `images/projects/` and change that project's `cover` and `images`. Use color images: the site shows them in black and white and fades them to color on hover. Covers are cropped to fill their box and centered, so keep the main subject near the middle.

Tip: keep images under about 1 MB each (around 2400px on the long side, JPG quality 80) so the site loads fast on phones. On a Mac: `sips -Z 2400 -s formatOptions 80 big.jpg --out images/projects/small.jpg`.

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
