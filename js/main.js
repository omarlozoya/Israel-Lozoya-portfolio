// Builds the home page from window.PROJECTS (see js/projects.js).
//
// All boxes fit on one screen. The screen is split into a grid of cells
// (10 x 6 on wide screens, 6 x 10 on tall ones). The boxes are sized and
// placed by a shuffle that always fills the whole grid. The shuffle is fixed
// by LAYOUT, so the page looks the same on every visit. To try another
// arrangement, open the site with ?layout=2 (3, 4, ...) at the end of the
// address, then put the number you like here.
//   tier 1 -> 12 cells (4x3 or 3x4)
//   tier 2 ->  8-9 cells (3x3, 4x2 or 2x4)
//   tier 3 ->  4-6 cells (2x2, 3x2 or 2x3)
(function () {
  var LAYOUT = 13;

  var chosen = parseInt(new URLSearchParams(window.location.search).get("layout"), 10);
  var seed = chosen > 0 ? chosen : LAYOUT;

  // Repeatable random numbers: the same seed always gives the same layout.
  var state;
  function random() {
    state = (state + 0x6D2B79F5) | 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  var SHAPES = {
    1: [[4, 3], [3, 4]],
    2: [[3, 3], [4, 2], [2, 4]],
    3: [[2, 2], [3, 2], [2, 3]]
  };
  var MAX_SMALL = 6; // largest tier-3 area, in cells

  var grid = document.getElementById("grid");
  var projects = (window.PROJECTS || []).map(function (p) {
    return { p: p, tier: p.tier === 1 || p.tier === 2 ? p.tier : 3 };
  });

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Try to lay out the projects on a cols x rows grid.
  // Returns [{x, y, w, h}] in the same order as `items`, or null.
  function solve(items, cols, rows) {
    state = seed * 7919 + cols;
    var big = items.filter(function (it) { return it.tier < 3; });
    var small = items.filter(function (it) { return it.tier === 3; });

    for (var attempt = 0; attempt < 5000; attempt++) {
      var cells = new Array(cols * rows).fill(false);
      var spots = new Array(items.length);

      function fits(x, y, w, h) {
        if (x + w > cols || y + h > rows) return false;
        for (var r = y; r < y + h; r++)
          for (var c = x; c < x + w; c++)
            if (cells[r * cols + c]) return false;
        return true;
      }
      function mark(s, value) {
        for (var r = s.y; r < s.y + s.h; r++)
          for (var c = s.x; c < s.x + s.w; c++)
            cells[r * cols + c] = value;
      }

      // 1. Drop the tier 1 and tier 2 boxes at random free spots.
      var ok = big.every(function (it) {
        var options = [];
        SHAPES[it.tier].forEach(function (s) {
          for (var y = 0; y < rows; y++)
            for (var x = 0; x < cols; x++)
              if (fits(x, y, s[0], s[1])) options.push({ x: x, y: y, w: s[0], h: s[1] });
        });
        if (!options.length) return false;
        var spot = options[Math.floor(random() * options.length)];
        mark(spot, true);
        spots[items.indexOf(it)] = spot;
        return true;
      });
      if (!ok) continue;

      // 2. Fill every remaining cell with exactly the tier 3 boxes.
      var free = cells.filter(function (v) { return !v; }).length;
      var placed = [];
      function fill(left, freeLeft) {
        var first = cells.indexOf(false);
        if (first === -1) return left === 0;
        if (left === 0 || freeLeft > left * MAX_SMALL || freeLeft < left * 4) return false;
        var x = first % cols, y = Math.floor(first / cols);
        var shapes = shuffle(SHAPES[3]);
        for (var i = 0; i < shapes.length; i++) {
          var s = { x: x, y: y, w: shapes[i][0], h: shapes[i][1] };
          if (!fits(s.x, s.y, s.w, s.h)) continue;
          mark(s, true);
          placed.push(s);
          if (fill(left - 1, freeLeft - s.w * s.h)) return true;
          placed.pop();
          mark(s, false);
        }
        return false;
      }
      if (!fill(small.length, free)) continue;

      // The small boxes were placed in reading order; give them out at random.
      shuffle(small).forEach(function (it, i) { spots[items.indexOf(it)] = placed[i]; });
      return spots;
    }
    return null;
  }

  // Build the tiles once.
  var tiles = projects.map(function (it, i) {
    var p = it.p;
    // Ready projects are links; the others are plain boxes that look the
    // same (and still color on hover) but can't be opened yet.
    var link;
    if (p.ready === true) {
      link = document.createElement("a");
      link.className = "tile";
      link.href = "project.html?p=" + encodeURIComponent(p.slug);
      link.setAttribute("aria-label", p.title);
    } else {
      link = document.createElement("div");
      link.className = "tile tile--disabled";
      link.setAttribute("role", "img");
      link.setAttribute("aria-label", p.title + " (coming soon)");
    }

    var img = document.createElement("img");
    img.src = p.cover;
    img.alt = "";
    img.decoding = "async";
    link.appendChild(img);

    var title = document.createElement("span");
    title.className = "tile-title";
    title.textContent = p.title;
    if (p.type) {
      var type = document.createElement("span");
      type.className = "tile-type";
      type.textContent = "- " + p.type + " -";
      title.appendChild(type);
    }
    link.appendChild(title);

    grid.appendChild(link);
    return link;
  });

  var current = "";
  function layout() {
    var portrait = grid.clientHeight > grid.clientWidth;
    var cols = portrait ? 6 : 10;
    var rows = portrait ? 10 : 6;
    var key = cols + "x" + rows;
    if (key === current) return;
    current = key;

    var spots = solve(projects, cols, rows);
    if (!spots) {
      // Could not fit them (e.g. an unusual number of projects): simple even grid.
      grid.classList.add("grid--simple");
      grid.style.gridTemplateColumns = grid.style.gridTemplateRows = "";
      tiles.forEach(function (t) { t.style.gridArea = ""; });
      return;
    }
    grid.classList.remove("grid--simple");
    grid.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
    grid.style.gridTemplateRows = "repeat(" + rows + ", minmax(0, 1fr))";
    spots.forEach(function (s, i) {
      tiles[i].style.gridArea = (s.y + 1) + " / " + (s.x + 1) + " / span " + s.h + " / span " + s.w;
    });
  }

  layout();
  var pending = false;
  window.addEventListener("resize", function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; layout(); });
  });
})();
