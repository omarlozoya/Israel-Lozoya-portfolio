// Fills in project.html from window.PROJECTS using the ?p=<slug> in the link.
(function () {
  var main = document.getElementById("project");
  var slug = new URLSearchParams(window.location.search).get("p");
  var project = (window.PROJECTS || []).filter(function (p) {
    return p.slug === slug;
  })[0];

  document.getElementById("year").textContent = new Date().getFullYear();

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  if (!project) {
    document.title = "Project not found | Israel J. Lozoya";
    main.appendChild(el("h2", "project-title", "Project not found"));
    main.appendChild(el("p", "project-description", "That project doesn't exist. Go back to see all work."));
    return;
  }

  document.title = project.title + " | Israel J. Lozoya";

  var intro = el("div", "project-intro");
  intro.appendChild(el("h2", "project-title", project.title));
  var meta = [project.location, project.year, project.type].filter(Boolean).join(" · ");
  if (meta) intro.appendChild(el("p", "project-meta", meta));
  if (project.description) intro.appendChild(el("p", "project-description", project.description));
  main.appendChild(intro);

  var gallery = el("div", "project-gallery");
  var images = project.images && project.images.length ? project.images : [project.cover];
  images.forEach(function (src, i) {
    var figure = el("figure", "project-figure");
    var img = document.createElement("img");
    img.src = src;
    img.alt = project.title + ", image " + (i + 1);
    img.decoding = "async";
    if (i > 0) img.loading = "lazy";
    figure.appendChild(img);
    gallery.appendChild(figure);
  });
  main.appendChild(gallery);

  var back = el("a", "back back--bottom", "← All work");
  back.href = "./";
  main.appendChild(back);
})();
