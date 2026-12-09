// Builds the home page grid from window.PROJECTS (see js/projects.js).
(function () {
  var SIZES = ["feature", "large", "tall", "wide", "small"];
  var grid = document.getElementById("grid");
  var projects = window.PROJECTS || [];

  projects.forEach(function (p, i) {
    var size = SIZES.indexOf(p.size) !== -1 ? p.size : "small";

    var link = document.createElement("a");
    link.className = "tile tile--" + size;
    link.href = "project.html?p=" + encodeURIComponent(p.slug);

    var frame = document.createElement("div");
    frame.className = "tile-image";

    var img = document.createElement("img");
    img.src = p.cover;
    img.alt = p.title;
    img.decoding = "async";
    // Load the first few right away; the rest as the visitor scrolls.
    if (i > 3) img.loading = "lazy";
    frame.appendChild(img);

    var caption = document.createElement("div");
    caption.className = "tile-caption";
    var title = document.createElement("span");
    title.className = "tile-title";
    title.textContent = p.title;
    var meta = document.createElement("span");
    meta.className = "tile-meta";
    meta.textContent = [p.type, p.year].filter(Boolean).join(" · ");
    caption.appendChild(title);
    caption.appendChild(meta);

    link.appendChild(frame);
    link.appendChild(caption);
    grid.appendChild(link);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
