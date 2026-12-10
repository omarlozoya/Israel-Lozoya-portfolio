/*
 * ============================================================
 *  PROJECT LIST: this is the only file you need to edit.
 * ============================================================
 *
 *  The home page fits every project on one screen. Each time the
 *  page loads, the boxes are placed and sized at random, following
 *  the "tier" of each project:
 *
 *    tier: 1   biggest boxes   (the two best projects)
 *    tier: 2   next biggest    (two projects)
 *    tier: 3   smaller boxes   (all the others, sizes vary)
 *
 *  The layout is built for exactly 2 tier-1, 2 tier-2 and 4 tier-3
 *  projects (8 in total).
 *
 *  slug:   short unique id used in the link, lowercase-with-dashes
 *  cover:  image shown in the home page box (cropped to fill it, centered)
 *  images: images shown on the project page, top to bottom
 *  type:   category shown under the title on the home page box
 *          and on the project page (e.g. "Multifamily")
 *  location, year, description: shown on the project page;
 *          leave as "" to hide
 *
 *  Put images in images/projects/. Images can be in full color: the
 *  site shows them in black and white and fades them to color on hover.
 */
window.PROJECTS = [
  {
    slug: "miralina-resort",
    title: "Miralina Resort",
    tier: 1,
    location: "",
    year: "",
    type: "Hospitality",
    cover: "images/placeholders/project-05-1.svg",
    images: [
      "images/placeholders/project-05-1.svg",
      "images/placeholders/project-05-2.svg",
      "images/placeholders/project-05-3.svg"
    ],
    description: ""
  },
  {
    slug: "arcadia-32",
    title: "Arcadia 32",
    tier: 1,
    location: "",
    year: "",
    type: "Multifamily",
    cover: "images/projects/arcadia-32.jpg",
    images: [
      "images/projects/arcadia-32.jpg"
    ],
    description: ""
  },
  {
    slug: "sunlit-crest-residence",
    title: "Sunlit Crest Residence",
    tier: 2,
    location: "",
    year: "",
    type: "Residential",
    cover: "images/placeholders/project-01-1.svg",
    images: [
      "images/placeholders/project-01-1.svg",
      "images/placeholders/project-01-2.svg",
      "images/placeholders/project-01-3.svg"
    ],
    description: ""
  },
  {
    slug: "apache-apartments",
    title: "Apache Apartments",
    tier: 2,
    location: "",
    year: "",
    type: "Multifamily",
    cover: "images/projects/apache-apartments.jpg",
    images: [
      "images/projects/apache-apartments.jpg"
    ],
    description: ""
  },
  {
    slug: "wingspan",
    title: "Wingspan",
    tier: 3,
    location: "",
    year: "",
    type: "Industrial",
    cover: "images/projects/wingspan.jpg",
    images: [
      "images/projects/wingspan.jpg"
    ],
    description: ""
  },
  {
    slug: "twenty-four-twenty-apartments",
    title: "Twenty Four Twenty Apartments",
    tier: 3,
    location: "",
    year: "",
    type: "Multifamily",
    cover: "images/projects/twenty-four-twenty-apartments.jpg",
    images: [
      "images/projects/twenty-four-twenty-apartments.jpg"
    ],
    description: ""
  },
  {
    slug: "hideaway-residence",
    title: "Hideaway Residence",
    tier: 3,
    location: "",
    year: "",
    type: "Residential",
    cover: "images/placeholders/project-02-1.svg",
    images: [
      "images/placeholders/project-02-1.svg",
      "images/placeholders/project-02-2.svg",
      "images/placeholders/project-02-3.svg"
    ],
    description: ""
  },
  {
    slug: "silverleaf-residence",
    title: "Silverleaf Residence",
    tier: 3,
    location: "",
    year: "",
    type: "Residential",
    cover: "images/placeholders/project-06-1.svg",
    images: [
      "images/placeholders/project-06-1.svg",
      "images/placeholders/project-06-2.svg",
      "images/placeholders/project-06-3.svg"
    ],
    description: ""
  }
];
