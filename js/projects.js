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
 *  slug:     short unique id used in the link, lowercase-with-dashes.
 *            Must match the project's folder name in
 *            images/Portfolio Images_Renderings/ ("Hideaway Residence"
 *            becomes "hideaway-residence").
 *  cover:    image shown in the home page box (cropped to fill it,
 *            centered) and full screen at the top of the project page
 *  type:     category shown under the title on the home page box
 *            and as "Project Type" on the project page (e.g. "Multifamily")
 *  location: shown as "Location" on the project page
 *  ready:    true shows the project page; false keeps the tile on the
 *            home page but it can't be opened yet
 *  team, credits: optional. Leave them out to show the usual
 *            "Israel J. Lozoya and PHX Architecture members" / "Israel J. Lozoya"
 *  videoNotCredited: optional. true shows "Renderings" instead of
 *            "Renderings and Video" (a video of the finished building, say)
 *  groups:   optional, for a project that is two projects in one. Each
 *            { key, title } is a subfolder of Plans/ and Renderings/ (key is
 *            the folder name in lowercase-with-dashes); the page shows each
 *            title with its own + Plans and + Renderings, in this order.
 *  footnote: optional. Replaces the copyright note at the bottom of the page.
 *
 *  The PLANS, RENDERINGS and VIDEO on each project page come from
 *  js/media.js, which tools/build-media.swift makes (see README).
 *  Images can be in full color: the home page shows them in black and
 *  white and fades them to color on hover.
 */
window.PROJECTS = [
  {
    slug: "miralina-resort",
    title: "Miralina Resort",
    tier: 1,
    location: "Paradise Valley, AZ",
    type: "Hospitality",
    ready: true,
    team: "Israel J. Lozoya and PHX Architecture member",
    credits: "Saguez & Dash",
    groups: [
      { key: "katsuya", title: "Katsuya Restaurant" },
      { key: "residences", title: "Residences" }
    ],
    footnote: "*All professional work displayed on this project was produced during my ongoing employment at PHX ARCHITECTURE and by Saguez & Dash. Copyrights and ownership of all architectural designs, renderings and or videos remain with PHX ARCHITECTURE, Saguez & Dash, and their clients.",
    cover: "images/projects/miralina-resort.jpg"
  },
  {
    slug: "arcadia-32",
    title: "Arcadia 32",
    tier: 1,
    location: "Phoenix, AZ",
    type: "Multifamily",
    ready: true,
    team: "Israel J. Lozoya and Moderna Architects member",
    credits: "Israel J. Lozoya",
    videoNotCredited: true,
    footnote: "*All professional work displayed on this project was produced during my past employment at Moderna Architects. Copyrights and ownership of all architectural designs, renderings and or videos remain with Moderna Architects and their clients.",
    cover: "images/projects/arcadia-32.jpg"
  },
  {
    slug: "sunlit-crest-residence",
    title: "Sunlit Crest Residence",
    tier: 2,
    location: "Cave Creek, AZ",
    type: "Residential",
    ready: true,
    team: "Israel J. Lozoya and PHX Architecture member",
    cover: "images/projects/sunlit-crest-residence.jpg"
  },
  {
    slug: "apache-apartments",
    title: "Apache Apartments",
    tier: 2,
    location: "Tempe, AZ",
    type: "Multifamily",
    ready: true,
    team: "Israel J. Lozoya and Moderna Architects member",
    credits: "Israel J. Lozoya",
    footnote: "*All professional work displayed on this project was produced during my past employment at Moderna Architects. Copyrights and ownership of all architectural designs, renderings and or videos remain with Moderna Architects and their clients.",
    cover: "images/projects/apache-apartments.jpg"
  },
  {
    slug: "wingspan",
    title: "Wingspan",
    tier: 3,
    location: "Chandler, AZ",
    type: "Industrial",
    ready: true,
    team: "Israel J. Lozoya and Moderna Architects member",
    credits: "Israel J. Lozoya",
    footnote: "*All professional work displayed on this project was produced during my past employment at Moderna Architects. Copyrights and ownership of all architectural designs, renderings and or videos remain with Moderna Architects and their clients.",
    cover: "images/projects/wingspan.jpg"
  },
  {
    slug: "twenty-four-twenty-apartments",
    title: "Twenty Four Twenty Apartments",
    tier: 3,
    location: "Scottsdale, AZ",
    type: "Multifamily",
    ready: true,
    team: "Israel J. Lozoya and Moderna Architects member",
    credits: "Israel J. Lozoya",
    footnote: "*All professional work displayed on this project was produced during my past employment at Moderna Architects. Copyrights and ownership of all architectural designs, renderings and or videos remain with Moderna Architects and their clients.",
    cover: "images/projects/twenty-four-twenty-apartments.jpg"
  },
  {
    slug: "hideaway-residence",
    title: "Hideaway Residence",
    tier: 3,
    location: "Phoenix, AZ",
    type: "Residential",
    ready: true,
    cover: "images/projects/hideaway-residence.jpg"
  },
  {
    slug: "silverleaf-residence",
    title: "Silverleaf Residence",
    tier: 3,
    location: "Scottsdale, AZ",
    type: "Residential",
    ready: true,
    team: "Israel J. Lozoya and PHX Architecture members",
    credits: "Israel J. Lozoya and PHX Architecture members",
    cover: "images/projects/silverleaf-residence.jpg"
  }
];
