"use strict";

(() => {
  const TRANSITIONS = [
    { from: ".cover-panel", to: ".head", base: 900, name: "cover-to-members" },
    { from: ".member", to: ".photo.left", base: 930, name: "members-to-profile" },
    { from: ".photo.left", to: ".docs .photo:first-child", base: 820, name: "profile-to-documentation" },
    { from: ".docs", to: ".flow", base: 980, name: "documentation-to-opportunity" },
    { from: ".card.hot", to: ".rightphoto", base: 940, name: "opportunity-to-collaboration" },
    { from: ".rightphoto", to: ".banner", base: 900, name: "collaboration-to-challenges" },
    { from: ".banner", to: ".grid.g3", base: 880, name: "challenges-to-conclusion" },
    { from: ".grid.g3", to: ".cover-panel", base: 1000, name: "conclusion-to-closing" }
  ];

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let running = null;

  function localRect(element, deck) {
    const rect = element.getBoundingClientRect();
    const stage = deck.getBoundingClientRect();
    const scaleX = stage.width / (deck.offsetWidth || 1280);
    const scaleY = stage.height / (deck.offsetHeight || 720);
    return {
      left: (rect.left - stage.left) / scaleX,
      top: (rect.top - stage.top) / scaleY,
      width: rect.width / scaleX,
      height: rect.height / scaleY
    };
  }

  function cleanClone(element) {
    const clone = element.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    clone.querySelectorAll("a, button, input, video, audio").forEach(node => {
      node.removeAttribute("href");
      node.removeAttribute("tabindex");
    });
    clone.setAttribute("aria-hidden", "true");
    clone.style.animation = "none";
    clone.style.transition = "none";
    clone.style.pointerEvents = "none";
    clone.style.position = "absolute";
    clone.style.margin = "0";
    clone.style.transformOrigin = "0 0";
    clone.style.willChange = "transform, opacity, border-radius";
    return clone;
  }

  function buildClone(element, deck, layer, className, zIndex) {
    const rect = localRect(element, deck);
    const clone = cleanClone(element);
    clone.classList.add(className);
    Object.assign(clone.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      zIndex: String(zIndex),
      opacity: "1"
    });
    layer.append(clone);
    return { clone, rect };
  }

  function makePathAnimation(cloneData, targetElement, deck, duration, isMeme = false) {
    const { clone, rect: start } = cloneData;
    const end = localRect(targetElement, deck);
    const dx = end.left - start.left;
    const dy = end.top - start.top;
    const sx = clamp(end.width / Math.max(1, start.width), 0.35, 2.8);
    const sy = clamp(end.height / Math.max(1, start.height), 0.35, 2.8);
    const arc = clamp(Math.hypot(dx, dy) * 0.075, 14, isMeme ? 48 : 74);
    const startRadius = getComputedStyle(clone).borderRadius || "16px";
    const endRadius = getComputedStyle(targetElement).borderRadius || "16px";
    const rotate = isMeme ? 5 : 0;
    const midX = dx * 0.52;
    const midY = dy * 0.52 - arc;
    const midScaleX = 1 + (sx - 1) * 0.52;
    const midScaleY = 1 + (sy - 1) * 0.52;

    const keyframes = [
      { transform: "translate(0, 0) scale(1, 1) rotate(0deg)", borderRadius: startRadius, opacity: 1, offset: 0 },
      { transform: `translate(${midX}px, ${midY}px) scale(${midScaleX}, ${midScaleY}) rotate(${rotate}deg)`, borderRadius: "22px", opacity: 0.96, offset: 0.52 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy}) rotate(0deg)`, borderRadius: endRadius, opacity: 0.04, offset: 1 }
    ];
    return clone.animate(keyframes, {
      duration,
      easing: "cubic-bezier(.22,.78,.18,1)",
      fill: "forwards"
    });
  }

  function transition({ deck, fromSlide, toSlide, fromIndex, toIndex, reduced = false }) {
    cancel();
    if (typeof Element.prototype.animate !== "function") return null;
    const overlay = document.createElement("div");
    overlay.className = "motion-overlay";
    overlay.setAttribute("aria-hidden", "true");
    deck.append(overlay);

    const forward = toIndex > fromIndex;
    const planIndex = forward ? fromIndex : toIndex;
    const plan = TRANSITIONS[planIndex];
    const fromSelector = forward ? plan?.from : plan?.to;
    const toSelector = forward ? plan?.to : plan?.from;
    const source = Math.abs(toIndex - fromIndex) === 1 && plan ? fromSlide.querySelector(fromSelector) : null;
    const target = Math.abs(toIndex - fromIndex) === 1 && plan ? toSlide.querySelector(toSelector) : null;

    let morphData = null;
    let stickerData = null;
    const restore = [];
    const animations = [];
    const rememberVisibility = element => {
      if (!element) return;
      restore.push([element, element.style.visibility]);
    };
    const hide = element => {
      if (!element) return;
      rememberVisibility(element);
      element.style.visibility = "hidden";
    };

    if (!reduced && source && target) {
      morphData = buildClone(source, deck, overlay, "morph-clone", 1);
      hide(source);
    }

    const sourceMeme = fromSlide.querySelector(".meme");
    const targetMeme = toSlide.querySelector(".meme");
    if (!reduced && sourceMeme && targetMeme) {
      stickerData = buildClone(sourceMeme, deck, overlay, "meme-bridge-clone", 3);
      hide(sourceMeme);
    }

    const oldOpacity = reduced ? 0.2 : 0.14;
    const duration = (() => {
      if (!morphData || !target) return reduced ? 220 : 520;
      const end = localRect(target, deck);
      const start = morphData.rect;
      const distance = Math.hypot(end.left - start.left, end.top - start.top);
      const scaleChange = Math.abs(Math.log(end.width / Math.max(1, start.width))) + Math.abs(Math.log(end.height / Math.max(1, start.height)));
      return clamp((plan.base || 900) + distance * 0.075 + scaleChange * 72, 780, 1480);
    })();

    fromSlide.style.zIndex = "2";
    toSlide.style.zIndex = "3";
    fromSlide.style.transition = "none";
    toSlide.style.transition = "none";

    animations.push(fromSlide.animate(
      [{ opacity: 1 }, { opacity: oldOpacity }],
      { duration: Math.round(duration * 0.84), easing: "cubic-bezier(.55,0,.8,.35)", fill: "forwards" }
    ));
    animations.push(toSlide.animate(
      [{ opacity: 0.18 }, { opacity: 1 }],
      { duration, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" }
    ));

    if (morphData && target) animations.push(makePathAnimation(morphData, target, deck, duration));
    if (stickerData && targetMeme) {
      animations.push(makePathAnimation(stickerData, targetMeme, deck, Math.max(720, duration * 0.9), true));
    }

    deck.dataset.transition = plan?.name || "crossfade";
    const promise = Promise.all(animations.map(animation => animation.finished.catch(() => undefined))).then(() => {
      if (running?.overlay !== overlay) return;
      finish();
    });

    function finish() {
      animations.forEach(animation => { try { animation.cancel(); } catch {} });
      restore.forEach(([element, value]) => { element.style.visibility = value; });
      overlay.remove();
      fromSlide.classList.remove("on", "is-leaving");
      fromSlide.inert = true;
      toSlide.classList.add("on");
      toSlide.classList.remove("is-entering");
      toSlide.inert = false;
      [fromSlide, toSlide].forEach(slide => {
        slide.style.removeProperty("z-index");
        slide.style.removeProperty("transition");
        slide.style.removeProperty("opacity");
      });
      delete deck.dataset.transition;
      running = null;
    }

    running = { overlay, animations, restore, finish };
    return promise;
  }

  function cancel() {
    if (!running) return;
    running.animations.forEach(animation => { try { animation.cancel(); } catch {} });
    running.restore.forEach(([element, value]) => { element.style.visibility = value; });
    running.overlay.remove();
    delete document.getElementById("deck")?.dataset.transition;
    running = null;
  }

  window.PresentationMotion = { transition, cancel };
})();
