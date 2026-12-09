# Israel J. Lozoya: Architecture Portfolio

A static portfolio site hosted on GitHub Pages. Plain HTML, CSS and JavaScript, with no build step.

## Adding or editing projects

All project content lives in **`js/projects.js`**. Each entry looks like this:

```js
{
  slug: "desert-house",                 // unique, lowercase-with-dashes (used in the link)
  title: "Desert House",
  location: "Glendale, AZ",
  year: "2025",
  type: "Residential",
  size: "feature",                      // feature | large | tall | wide | small
  cover: "images/projects/desert-house-cover.jpg",
  images: [
    "images/projects/desert-house-1.jpg",
    "images/projects/desert-house-2.jpg"
  ],
  description: "Two to four sentences about the project and your role."
}
```

1. Put the image files in `images/projects/`. Use color images: the site shows them in black and white and fades them to color on hover.
2. Add an entry to `js/projects.js`. **Order matters:** projects appear on the home page in list order, so put the best work first.
3. Pick a `size`. Give your best one or two projects `feature`, strong ones `large`, and the rest `tall`, `wide` or `small`. Mixing sizes gives the collage look.
4. When real projects are in, delete the `images/placeholders/` folder and the sample entries.

Tip: keep images under about 500 KB each (around 2000px on the long side, JPG quality 80) so the site loads fast on phones.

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
