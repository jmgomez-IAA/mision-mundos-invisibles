/* Visor de diapositivas de «Misión Mundos Invisibles».
   Sin dependencias. Los datos (alt, capítulo y guion de cada diapositiva) están en slides.js */
(function () {
  "use strict";

  var slides = window.SLIDES || [];
  var chapters = window.CHAPTERS || [];
  var total = slides.length;
  if (!total) return;

  var $ = function (id) { return document.getElementById(id); };
  var img = $("slide-img");
  var stage = $("stage");
  var counter = $("counter");
  var chapterEl = $("chapter");
  var notesBody = $("notes-body");
  var thumbsEl = $("thumbs");
  var chipsEl = $("chips");
  var prevBtn = $("prev");
  var nextBtn = $("next");
  var fsBtn = $("fullscreen");
  var viewer = $("viewer");

  var current = 1;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var src = function (n) { return "assets/img/slides/" + pad(n) + ".webp"; };
  var thumbSrc = function (n) { return "assets/img/thumbs/" + pad(n) + ".webp"; };
  var clamp = function (n) { return Math.max(1, Math.min(total, n)); };

  /* ---- Guion: párrafos y enlaces (se construye con DOM, sin innerHTML) ---- */
  var urlRe = /(https?:\/\/[^\s]+)/g;
  function renderNotes(text) {
    notesBody.textContent = "";
    if (!text) {
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "Esta diapositiva se explica sola: ¡mira bien la imagen!";
      notesBody.appendChild(p);
      return;
    }
    text.split(/\n\s*\n/).forEach(function (block) {
      var p = document.createElement("p");
      block.split("\n").forEach(function (line, i) {
        if (i) p.appendChild(document.createElement("br"));
        line.split(urlRe).forEach(function (part) {
          if (!part) return;
          if (/^https?:\/\//.test(part)) {
            var a = document.createElement("a");
            a.href = part;
            a.textContent = part.replace(/^https?:\/\/(www\.)?/, "");
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            p.appendChild(a);
          } else {
            p.appendChild(document.createTextNode(part));
          }
        });
      });
      notesBody.appendChild(p);
    });
  }

  /* ---- Miniaturas y capítulos ---- */
  var thumbBtns = [];
  slides.forEach(function (s, i) {
    var n = i + 1;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "thumb";
    b.setAttribute("aria-label", "Ir a la diapositiva " + n + ": " + s.cap);
    var im = document.createElement("img");
    im.src = thumbSrc(n);
    im.alt = "";
    im.loading = "lazy";
    im.width = 320; im.height = 180;
    var num = document.createElement("span");
    num.className = "n";
    num.textContent = n;
    b.appendChild(im); b.appendChild(num);
    b.addEventListener("click", function () { go(n, true); });
    thumbsEl.appendChild(b);
    thumbBtns.push(b);
  });

  var chipBtns = chapters.map(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = c.title;
    b.addEventListener("click", function () { go(c.from, true); });
    chipsEl.appendChild(b);
    return b;
  });

  /* ---- Navegación ---- */
  function preload(n) {
    if (n < 1 || n > total) return;
    var im = new Image();
    im.src = src(n);
  }

  function go(n, focusStage, noHash) {
    n = clamp(n);
    current = n;
    var s = slides[n - 1];
    img.src = src(n);
    img.alt = "Diapositiva " + n + " de " + total + ". " + s.alt;
    counter.textContent = n + " / " + total;
    chapterEl.textContent = s.cap;
    renderNotes(s.notes);
    prevBtn.disabled = n === 1;
    nextBtn.disabled = n === total;
    thumbBtns.forEach(function (b, i) {
      if (i + 1 === n) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
    });
    chapters.forEach(function (c, i) {
      if (n >= c.from && n <= c.to) { chipBtns[i].setAttribute("aria-current", "true"); } else { chipBtns[i].removeAttribute("aria-current"); }
    });
    var active = thumbBtns[n - 1];
    if (active && thumbsEl.scrollTo) {
      var target = active.offsetLeft - (thumbsEl.clientWidth - active.clientWidth) / 2;
      thumbsEl.scrollTo({ left: target, behavior: "smooth" });
    }
    preload(n + 1); preload(n - 1);
    if (!noHash && history.replaceState) {
      history.replaceState(null, "", "#diapositiva-" + n);
    }
    if (focusStage) { stage.focus({ preventScroll: true }); }
  }

  prevBtn.addEventListener("click", function () { go(current - 1); });
  nextBtn.addEventListener("click", function () { go(current + 1); });

  /* Teclado: flechas, Inicio y Fin (no interfiere con campos de texto ni con el resto de la página
     salvo que el visor esté en pantalla o el foco esté dentro de él) */
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    var inViewer = viewer.contains(t) || document.fullscreenElement === stage;
    if (!inViewer) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(current + 1); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(current - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(1); }
    else if (e.key === "End") { e.preventDefault(); go(total); }
  });

  /* Deslizar con el dedo */
  var x0 = null, y0 = null;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    var dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { go(current + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  /* Pantalla completa */
  var fsOk = stage.requestFullscreen || stage.webkitRequestFullscreen;
  if (!fsOk) {
    fsBtn.hidden = true;
  } else {
    fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage);
      }
    });
  }

  /* Enlace directo a una diapositiva: #diapositiva-12 */
  function fromHash() {
    var m = /^#diapositiva-(\d+)$/.exec(location.hash);
    return m ? clamp(parseInt(m[1], 10)) : null;
  }
  window.addEventListener("hashchange", function () {
    var n = fromHash();
    if (n && n !== current) go(n, false, true);
  });

  var start = fromHash();
  go(start || 1, false, true);
  if (start) {
    var sec = document.getElementById("mision");
    if (sec && sec.scrollIntoView) sec.scrollIntoView();
  }
})();
