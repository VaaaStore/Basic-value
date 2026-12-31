"use strict";

(() => {
const deck = document.getElementById("deck");
const slides = [...document.querySelectorAll(".slide")];
const $ = id => document.getElementById(id);
let now = -1;
let startX = null;
let transitionSerial = 0;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Give every existing meme a distinct, deterministic floating rhythm.
slides.forEach((slide, index) => {
  slide.querySelectorAll(".meme").forEach((sticker, stickerIndex) => {
    const n = index + stickerIndex * 2;
    sticker.style.setProperty("--meme-delay", `${0.12 + (n % 3) * 0.13}s`);
    sticker.style.setProperty("--float-duration", `${3.7 + (n % 5) * 0.42}s`);
    sticker.style.setProperty("--float-delay", `${0.45 + (n % 4) * 0.16}s`);
    sticker.style.setProperty("--float-x", `${n % 2 ? -7 : 6}px`);
    sticker.style.setProperty("--float-y", `${-10 - (n % 4) * 2}px`);
    sticker.style.setProperty("--float-turn", `${n % 2 ? -3 : 4}deg`);
  });
});

function settleSlides(activeIndex) {
  slides.forEach((slide, index) => {
    const active = index === activeIndex;
    slide.classList.toggle("on", active);
    slide.classList.remove("is-leaving", "is-entering");
    slide.inert = !active;
    ["z-index", "transition", "opacity"].forEach(property => slide.style.removeProperty(property));
  });
}

function updateControls() {
  $("count").textContent = `${now + 1} / ${slides.length}`;
  $("prev").disabled = now <= 0;
  $("next").disabled = now >= slides.length - 1;
  $("progress-bar").style.width = `${((now + 1) / slides.length) * 100}%`;
}

function syncHash() {
  const nextHash = `#${now + 1}`;
  if (location.hash !== nextHash) {
    try { history.replaceState(null, "", nextHash); }
    catch { location.hash = nextHash; }
  }
}

function show(index, { sync = true, initial = false } = {}) {
  const next = Math.max(0, Math.min(slides.length - 1, Number(index) || 0));
  if (next === now && !initial) return;

  if (window.PresentationMotion) window.PresentationMotion.cancel();
  const previous = now;
  const token = ++transitionSerial;
  if (previous >= 0) settleSlides(previous);
  now = next;

  if (initial || previous < 0) {
    settleSlides(now);
  } else {
    const fromSlide = slides[previous];
    const toSlide = slides[now];
    fromSlide.classList.add("on", "is-leaving");
    toSlide.classList.add("on", "is-entering");
    fromSlide.inert = true;
    toSlide.inert = false;

    const reduced = reducedMotion.matches;
    const result = reduced ? null : window.PresentationMotion?.transition({
      deck, fromSlide, toSlide, fromIndex: previous, toIndex: now, reduced
    });
    if (!result) {
      settleSlides(now);
    } else {
      result.finally(() => {
        if (token !== transitionSerial) return;
        settleSlides(now);
      });
    }
  }

  updateControls();
  if (sync) syncHash();
}

function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  deck.style.setProperty("--s", String(scale));
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch {
    // Fullscreen may be unavailable or denied by the browser; presentation remains usable.
  }
}

$("prev").addEventListener("click", () => show(now - 1));
$("next").addEventListener("click", () => show(now + 1));
$("full").addEventListener("click", toggleFullscreen);

document.addEventListener("keydown", event => {
  if (event.repeat || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (["ArrowRight", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    show(now + 1);
  } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    show(now - 1);
  } else if (event.key.toLowerCase() === "f") {
    event.preventDefault();
    toggleFullscreen();
  } else if (event.key === "Home") {
    event.preventDefault();
    show(0);
  } else if (event.key === "End") {
    event.preventDefault();
    show(slides.length - 1);
  }
});

addEventListener("pointerdown", event => {
  if (event.pointerType === "touch") startX = event.clientX;
}, { passive: true });
addEventListener("pointerup", event => {
  if (event.pointerType !== "touch" || startX === null) return;
  const delta = event.clientX - startX;
  startX = null;
  if (Math.abs(delta) > 52) show(now + (delta < 0 ? 1 : -1));
}, { passive: true });
addEventListener("pointercancel", () => { startX = null; }, { passive: true });
addEventListener("resize", fit, { passive: true });
addEventListener("hashchange", () => {
  const requested = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
  show(requested, { sync: false });
});

fit();
show((parseInt(location.hash.slice(1), 10) || 1) - 1, { sync: false, initial: true });
})();
