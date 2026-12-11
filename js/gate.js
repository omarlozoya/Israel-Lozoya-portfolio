/* ============================================================
   Password screen
   ------------------------------------------------------------
   Shows a password box over every page until the right password
   is entered. The browser then remembers it, so visitors only
   type it once.

   NOTE: GitHub Pages has no server-side login, so this check runs
   in the browser. It keeps casual visitors and search engines out,
   but the files themselves stay public on GitHub. Don't rely on it
   for anything truly confidential.

   To change the password, put the SHA-256 hash of the new password
   below. In Terminal:
       printf '%s' 'new-password' | shasum -a 256
   Changing it signs everyone out.
   ============================================================ */

(function () {
  "use strict";

  var PASSWORD_HASH = "f3525ee54c1cf2db93a7bb559be8262b29392ce3d7e2f48e7bc87ea1b0ddce60";
  var KEY = "portfolio-access";
  var root = document.documentElement;

  function remembered() {
    try { return localStorage.getItem(KEY) === PASSWORD_HASH; } catch (e) { return false; }
  }
  function remember() {
    try { localStorage.setItem(KEY, PASSWORD_HASH); } catch (e) {}
  }

  if (remembered()) return;

  // Hide the page right away (this script runs in <head>, before the body).
  root.classList.add("gate-locked");

  function sha256(text) {
    var bytes = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", bytes).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ("0" + b.toString(16)).slice(-2);
      }).join("");
    });
  }

  function build() {
    var gate = document.createElement("div");
    gate.className = "gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "gate-title");
    gate.innerHTML =
      '<form class="gate-box" novalidate>' +
        '<h2 class="gate-title" id="gate-title"><b>Israel J. Lozoya</b>' +
          '<span class="gate-subtitle">Architectural Portfolio</span></h2>' +
        '<label class="gate-label" for="gate-input">Password</label>' +
        '<div class="gate-row">' +
          '<input class="gate-input" id="gate-input" type="password" ' +
            'autocomplete="current-password" autocapitalize="off" spellcheck="false" required>' +
          '<button class="gate-button" type="submit">Enter</button>' +
        '</div>' +
        '<p class="gate-error" role="alert" aria-live="assertive"></p>' +
      '</form>';
    document.body.appendChild(gate);

    var form = gate.querySelector("form");
    var input = gate.querySelector(".gate-input");
    var error = gate.querySelector(".gate-error");
    input.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value;
      if (!value) { input.focus(); return; }
      sha256(value).then(function (hash) {
        if (hash === PASSWORD_HASH) {
          remember();
          gate.classList.add("gate--open");
          root.classList.remove("gate-locked");
          setTimeout(function () { gate.remove(); }, 450);
        } else {
          error.textContent = "Incorrect password. Please try again.";
          form.classList.remove("gate-shake");
          void form.offsetWidth; // restart the shake animation
          form.classList.add("gate-shake");
          input.select();
        }
      }).catch(function () {
        error.textContent = "This browser can't check the password. Please use a current browser.";
      });
    });
    input.addEventListener("input", function () { error.textContent = ""; });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
