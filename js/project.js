// The project page: one template for every project. It reads ?p=<slug> from
// the link, then fills itself in from window.PROJECTS (js/projects.js) and
// window.PROJECT_MEDIA (js/media.js).
(function () {
  var DEFAULT_TEAM = "Israel J. Lozoya and PHX Architecture members";
  var DEFAULT_CREDITS = "Israel J. Lozoya";

  var main = document.getElementById("project");
  var slug = new URLSearchParams(window.location.search).get("p");
  // Projects with ready: false are treated as missing until they're finished.
  var project = (window.PROJECTS || []).filter(function (p) {
    return p.slug === slug && p.ready === true;
  })[0];
  var media = (window.PROJECT_MEDIA || {})[slug] || {};

  document.getElementById("year").textContent = new Date().getFullYear();

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  if (!project) {
    document.body.classList.remove("project-page");
    document.title = "Project not found | Israel J. Lozoya";
    var missing = el("div", "project-missing");
    missing.appendChild(el("h2", "project-missing-title", "Project not found"));
    var back = el("a", "back", "← All work");
    back.href = "./";
    missing.appendChild(back);
    main.appendChild(missing);
    return;
  }

  document.title = project.title + " | Israel J. Lozoya";
  if (project.footnote) {
    var note = document.querySelector(".footer-note");
    if (note) note.textContent = project.footnote;
  }

  // ---------- Full-screen main image, title in the bottom-right corner ----------

  var hero = el("section", "hero");
  var heroImg = document.createElement("img");
  heroImg.className = "hero-img";
  heroImg.src = project.cover;
  heroImg.alt = project.title;
  heroImg.fetchPriority = "high";
  hero.appendChild(heroImg);

  var caption = el("div", "hero-caption");
  caption.appendChild(el("h2", "hero-title", project.title));
  var facts = el("dl", "hero-facts");
  [
    ["Project Type", project.type],
    ["Location", project.location],
    ["Team", project.team || DEFAULT_TEAM],
    [media.video && media.video.length && !project.videoNotCredited ? "Renderings and Video" : "Renderings",
      project.credits || DEFAULT_CREDITS]
  ].forEach(function (row) {
    if (!row[1]) return;
    var line = el("div", "hero-fact");
    line.appendChild(el("dt", "", row[0]));
    line.appendChild(el("dd", "", row[1]));
    facts.appendChild(line);
  });
  caption.appendChild(facts);
  hero.appendChild(caption);
  main.appendChild(hero);

  // ---------- + PLANS / + RENDERINGS / + CONSTRUCTION / + PROJECT COMPLETION / + VIDEO ----------

  var KINDS = [
    { key: "plans", label: "Plans" },
    { key: "renderings", label: "Renderings" },
    { key: "construction", label: "Construction" },
    { key: "completion", label: "Project Completion" },
    { key: "video", label: "Video" }
  ];
  var sections = el("div", "media-sections");

  // A project that is two projects in one: each group gets a title and its own sections.
  var groupMedia = {};
  (media.groups || []).forEach(function (g) { groupMedia[g.key] = g; });
  (project.groups || []).forEach(function (g) {
    var gm = groupMedia[g.key];
    if (!gm) return;
    var block = el("section", "media-group");
    block.appendChild(el("h3", "media-group-title", g.title));
    addSections(block, gm, g.key + "-", g.title + " ");
    if (block.children.length > 1) sections.appendChild(block);
  });
  // Sections for the whole project (all of it, or after the groups: Miralina's construction).
  addSections(sections, media, "", "");
  if (sections.children.length) main.appendChild(sections);

  function addSections(parent, source, idPrefix, namePrefix) {
    KINDS.forEach(function (k) {
      var items = source[k.key];
      if (!items || !items.length) return;   // nothing to show yet: leave it out
      var s = { key: k.key, label: k.label, id: "panel-" + idPrefix + k.key, name: namePrefix + k.label };
      parent.appendChild(makeSection(s, items));
    });
  }

  var back = el("a", "back back--bottom", "← All work");
  back.href = "./";
  main.appendChild(back);

  function makeSection(s, items) {
    var id = s.id;
    var wrap = el("section", "media-section media-section--" + s.key);
    var button = el("button", "media-toggle");
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", id);
    button.appendChild(el("span", "media-sign", "+"));
    button.appendChild(el("span", "media-label", s.label));
    wrap.appendChild(button);

    var panel = el("div", "media-panel");
    panel.id = id;
    panel.setAttribute("inert", "");
    var inner = el("div", "media-panel-inner");
    panel.appendChild(inner);
    wrap.appendChild(panel);

    var viewer = null;
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") !== "true";
      // Build the viewer the first time it opens, so nothing large loads until asked for.
      if (open && !viewer) {
        viewer = makeViewer(s, items);
        inner.appendChild(viewer.node);
      }
      button.setAttribute("aria-expanded", String(open));
      button.querySelector(".media-sign").textContent = open ? "−" : "+";
      wrap.classList.toggle("is-open", open);
      if (open) panel.removeAttribute("inert");
      else {
        panel.setAttribute("inert", "");
        viewer.pause();
      }
    });
    return wrap;
  }

  // ---------- One large image (or video) with arrows to click through ----------

  function makeViewer(s, items) {
    var isVideo = s.key === "video";
    var index = 0;
    var node = el("div", "viewer");
    node.tabIndex = 0;
    node.setAttribute("role", "region");
    node.setAttribute("aria-roledescription", "carousel");
    node.setAttribute("aria-label", project.title + " " + s.name.toLowerCase());

    var stage = el("div", "viewer-stage");
    var media;
    if (isVideo) {
      media = document.createElement("video");
      media.controls = true;
      media.playsInline = true;
      media.preload = "metadata";
    } else {
      media = document.createElement("img");
      media.decoding = "async";
    }
    media.className = "viewer-media";
    stage.appendChild(media);
    node.appendChild(stage);

    var prev = el("button", "viewer-arrow viewer-arrow--prev");
    var next = el("button", "viewer-arrow viewer-arrow--next");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous");
    next.setAttribute("aria-label", "Next");
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
    var counter = el("p", "viewer-count");
    counter.setAttribute("aria-live", "polite");

    if (items.length > 1) {
      node.appendChild(prev);
      node.appendChild(next);
    }
    node.appendChild(counter);

    function show(i) {
      index = (i + items.length) % items.length;
      var item = items[index];
      if (isVideo) {
        media.pause();
        media.poster = item.poster || "";
        media.src = item.src;
      } else {
        media.classList.add("is-loading");
        media.onload = function () {
          media.classList.remove("is-loading");
          // A panorama would be cropped to a thin slice: show it whole instead.
          media.classList.toggle("is-wide", media.naturalWidth > media.naturalHeight * 2.5);
        };
        media.src = item;
        media.alt = project.title + ", " + s.name.toLowerCase() + " " + (index + 1) + " of " + items.length;
        // Fetch the images on either side so the arrows feel instant.
        [index + 1, index - 1].forEach(function (j) {
          var k = (j + items.length) % items.length;
          if (k !== index) new Image().src = items[k];
        });
      }
      counter.textContent = items.length > 1 ? (index + 1) + " / " + items.length : "";
    }

    prev.addEventListener("click", function () { show(index - 1); });
    next.addEventListener("click", function () { show(index + 1); });
    node.addEventListener("keydown", function (e) {
      if (e.target.tagName === "VIDEO") return;
      if (e.key === "ArrowLeft") { show(index - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { show(index + 1); e.preventDefault(); }
    });

    // Swipe on phones and tablets.
    var startX = null;
    stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (startX === null || items.length < 2 || isVideo) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    show(0);
    return {
      node: node,
      pause: function () { if (isVideo) media.pause(); }
    };
  }
})();
