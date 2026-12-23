/* ProForm KS. Everything here is an enhancement: with JS off, or if any of it
   fails, the page is complete and readable, just still. */
document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = Boolean(navigator.connection && navigator.connection.saveData);
let lenis = null;

// Header, menu and in-page links -------------------------------------------
function initHeader() {
  const header = document.querySelector(".header");
  const button = header.querySelector(".menu-btn");

  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    header.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Mbyll menynë" : "Hap menynë");
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) lenis[open ? "stop" : "start"]();
  }
  button.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("is-open")) {
      setMenu(false);
      button.focus();
    }
  });
  window.matchMedia("(min-width: 901px)").addEventListener("change", () => setMenu(false));

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    if (header.classList.contains("is-open")) setMenu(false);

    // "Ask about this program" buttons fill in the form's program field
    if (link.dataset.program) document.getElementById("f-program").value = link.dataset.program;

    const target = document.querySelector(link.getAttribute("href"));
    if (!lenis || !target || link.classList.contains("skip")) return;
    e.preventDefault();
    history.pushState(null, "", link.getAttribute("href"));
    lenis.scrollTo(target.id === "home" ? 0 : target, { offset: target.id === "home" ? 0 : -header.offsetHeight });
    // Keep keyboard focus where the page went
    target.setAttribute("tabindex", "-1");
    target.style.outline = "none";
    target.focus({ preventScroll: true });
  });

  // Mark the section in view
  const links = new Map(
    [...header.querySelectorAll(".nav a")].map((a) => [document.querySelector(a.getAttribute("href")), a])
  );
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        const link = links.get(entry.target);
        if (entry.isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }),
    { rootMargin: "-45% 0px -54% 0px" }
  );
  links.forEach((_, section) => observer.observe(section));
}

// Hero clips ---------------------------------------------------------------
// Fetched only for visitors who want motion and aren't saving data, and the
// outer two only where they show. Everyone else keeps the still frames.
function initHeroVideos() {
  if (prefersReducedMotion || saveData) return;
  const wide = window.matchMedia("(min-width: 901px)");
  let visible = true;

  function sync() {
    document.querySelectorAll(".panel video").forEach((video) => {
      const wanted = visible && (wide.matches || !("wide" in video.dataset));
      if (!wanted) return video.pause();
      const source = video.querySelector("source");
      if (!source.src) {
        source.src = source.dataset.src;
        video.load();
      }
      // Low-power modes refuse autoplay; the poster simply stays up
      video.play().catch(() => {});
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(document.querySelector(".stage"));
  wide.addEventListener("change", sync);
}

// Scroll motion (GSAP) -----------------------------------------------------
// Start states are set by GSAP itself, never by CSS, and the whole lot lives in
// one context: if anything throws, revert() puts the page back as it was.
function initMotion() {
  if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  const root = document.documentElement;
  const context = gsap.context(() => {});

  try {
    gsap.registerPlugin(ScrollTrigger);
    if (typeof Lenis !== "undefined") {
      lenis = new Lenis({ duration: 1.1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    root.classList.add("js-motion");

    context.add(() => {
      // First, so its pin spacing exists before anything below is measured
      heroStory();
      headings();
      statement();
      drawTests();
      ages();

      gsap.fromTo(".about-photo img", { yPercent: 0 }, {
        yPercent: -13,
        ease: "none",
        scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.from(".clips li", {
        y: (i) => 60 + i * 50,
        ease: "power2.out",
        scrollTrigger: { trigger: ".clips", start: "top bottom", end: "top 45%", scrub: true },
      });
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  } catch (err) {
    console.error("Motion setup failed, showing the still page:", err);
    context.revert();
    root.classList.remove("js-motion");
    document.querySelector(".hero").classList.remove("is-story");
  }
}

/* The hero pins for one screen: the copy lifts off, the shade clears and a word
   lands on each panel. Skipped on phones and on short windows. */
function heroStory() {
  gsap.matchMedia().add("(min-width: 901px) and (min-height: 600px)", () => {
    const hero = document.querySelector(".hero");
    hero.classList.add("is-story");
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".stage", start: "top top", end: "+=110%", pin: true, scrub: true, anticipatePin: 1 },
      })
      .to(".hero-copy", { y: -140, autoAlpha: 0, duration: 0.35, ease: "power1.in" }, 0)
      .to(".stage-shade", { opacity: 0, duration: 0.45 }, 0.05)
      .from(".panel-word", { yPercent: 260, duration: 0.4, stagger: 0.1, ease: "power3.out" }, 0.3)
      .to({}, { duration: 0.2 });
    return () => hero.classList.remove("is-story");
  });
}

function headings() {
  if (typeof SplitText === "undefined") return;
  gsap.registerPlugin(SplitText);
  gsap.utils.toArray("main h2").forEach((heading) => {
    SplitText.create(heading, {
      type: "lines",
      mask: "lines",
      linesClass: "line",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 130,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: heading, start: "top 88%", once: true },
        }),
    });
  });
}

// The About statement lights up word by word as it is scrolled through
function statement() {
  if (typeof SplitText === "undefined") return;
  SplitText.create(".statement", {
    type: "words",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.words, {
        opacity: 0.2,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: ".statement", start: "top 82%", end: "bottom 50%", scrub: true },
      }),
  });
}

function drawTests() {
  gsap.utils.toArray(".test").forEach((test) => {
    const marks = test.querySelectorAll("circle, .cone");
    gsap
      .timeline({ scrollTrigger: { trigger: test, start: "top 78%", once: true } })
      .fromTo(
        test.querySelector(".draw"),
        { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }
      )
      .from(marks, { scale: 0, transformOrigin: "50% 50%", duration: 0.4, stagger: 0.12, ease: "back.out(2)" }, 0.5);
  });
}

// The age groups drift by, faster and in the direction of the scroll
function ages() {
  const loop = gsap.to(".ages-track", { xPercent: -50, duration: 34, ease: "none", repeat: -1 });
  // Starting deep into the repeats lets it run backwards as well
  loop.totalTime(34 * 50);
  ScrollTrigger.create({
    trigger: ".ages",
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => loop.paused(!self.isActive),
    onUpdate: (self) => {
      const v = self.getVelocity();
      const speed = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 500);
      gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * speed, duration: 0.4, overwrite: true });
    },
  });
}

// Training clips -----------------------------------------------------------
// Each card is a plain link to its MP4; this opens it in a dialog instead.
function initPlayer() {
  const dialog = document.querySelector(".player");
  if (typeof dialog.showModal !== "function") return;
  const video = dialog.querySelector("video");

  document.querySelectorAll(".clip").forEach((clip) => {
    clip.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      dialog.querySelector("h2").textContent = clip.dataset.title;
      dialog.querySelector(".player-drill").textContent = clip.dataset.drill;
      dialog.querySelector(".player-focus").textContent = clip.dataset.focus;
      video.poster = clip.querySelector("img").src;
      video.src = clip.href;
      dialog.showModal();
      if (lenis) lenis.stop();
      video.play().catch(() => {});
    });
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.classList.contains("player-inner")) dialog.close();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
    if (lenis) lenis.start();
  });
}

// Contact form -------------------------------------------------------------
// The site has no server, so the form writes the email and the visitor sends it.
function initForm() {
  const form = document.querySelector(".form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const lines = ["Emri", "Grupmosha", "Programi", "Mesazhi"]
      .filter((key) => String(data.get(key)).trim())
      .map((key) => key + ": " + String(data.get(key)).trim());
    const subject = "Kërkesë për konsultim: " + data.get("Programi");
    window.location.href =
      "mailto:proform111@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
    form.querySelector(".form-note").textContent =
      "Nëse emaili nuk u hap, na shkruaj te proform111@gmail.com ose na thirr në 049 444 566.";
  });
}

// About gallery ------------------------------------------------------------
// A native scroll-snap strip does the heavy lifting: touch swipe, trackpad
// flicks and keyboard scrolling all work with no JS at all. On top of that this
// adds the centred-slide focus effect, mouse drag, story-style progress with
// autoplay, and a lightbox for reading the posters at full size.
function initAboutGallery() {
  const gallery = document.querySelector(".about-gallery");
  if (!gallery) return;

  const track = gallery.querySelector(".gallery-track");
  const slides = Array.from(track.querySelectorAll(".gallery-slide"));
  const progress = gallery.querySelector(".gallery-progress");
  const indexEl = gallery.querySelector(".gallery-index");
  const titleEl = gallery.querySelector(".gallery-title");
  const total = slides.length;
  if (!total) return;

  const AUTOPLAY_MS = 5000;
  const autoplay = !prefersReducedMotion;
  const scrollBehavior = prefersReducedMotion ? "auto" : "smooth";
  let active = -1;

  // Counter and labels come from the DOM so adding or removing a poster needs
  // no renumbering in the HTML
  const pad = (n) => String(n).padStart(2, "0");
  gallery.querySelector(".gallery-total").textContent = pad(total);
  slides.forEach((slide, i) => {
    slide.setAttribute("aria-label", i + 1 + " nga " + total + ": " + (slide.dataset.title || ""));
  });

  gallery.style.setProperty("--autoplay", AUTOPLAY_MS + "ms");
  gallery.classList.toggle("is-autoplay", autoplay);

  // Progress segments double as "go to slide" buttons
  const segments = slides.map((slide, i) => {
    const seg = document.createElement("button");
    seg.type = "button";
    seg.className = "gallery-seg";
    seg.setAttribute("aria-label", "Shko te fotoja " + (i + 1));
    seg.addEventListener("click", () => goTo(i));
    progress.appendChild(seg);
    return seg;
  });

  // The active segment's fill animation is the autoplay clock: when it ends,
  // advance. Pausing is just animation-play-state, so the bar and the timer can
  // never drift apart.
  progress.addEventListener("animationend", (e) => {
    if (e.target.classList.contains("is-active") && !pauseReasons.size) {
      // Autoplay changes stay silent for screen readers; any user action
      // below switches announcements back on
      titleEl.setAttribute("aria-live", "off");
      goTo(active + 1);
    }
  });

  const pauseReasons = new Set();
  function pause(reason) {
    pauseReasons.add(reason);
    gallery.classList.add("is-paused");
  }
  function resume(reason) {
    pauseReasons.delete(reason);
    if (!pauseReasons.size) gallery.classList.remove("is-paused");
  }

  // Geometry ----------------------------------------------------------------
  // offsetLeft/offsetWidth ignore the scale transform, so they stay stable
  // while the effect runs. Re-read on resize and as lazy images arrive.
  let centers = [];
  let widths = [];
  let measuredFor = "";

  // Returns whether anything moved, so callers only re-centre when needed
  function measure() {
    const first = slides[0].offsetWidth;
    const last = slides[total - 1].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // Spacers big enough that the end slides can sit dead centre
    track.style.setProperty("--edge", Math.max(0, (track.clientWidth - first) / 2 - gap) + "px");
    track.style.setProperty("--edge-end", Math.max(0, (track.clientWidth - last) / 2 - gap) + "px");
    widths = slides.map((s) => s.offsetWidth);
    centers = slides.map((s, i) => s.offsetLeft + widths[i] / 2);
    const key = track.clientWidth + ":" + centers.join(",");
    const changed = key !== measuredFor;
    measuredFor = key;
    return changed;
  }

  function nearestIndex() {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    centers.forEach((c, i) => {
      const dist = Math.abs(c - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function scrollToIndex(i, behavior) {
    track.scrollTo({
      left: centers[i] - track.clientWidth / 2,
      behavior: behavior || scrollBehavior,
    });
  }

  // While a programmatic scroll is travelling to a slide, the counter, title
  // and progress stay on the destination instead of ticking through every
  // slide it passes. Any hand on the strip, or the scroll settling, lets go.
  let lockedTo = null;
  let lockTimer = 0;
  function lockTo(i) {
    lockedTo = i;
    window.clearTimeout(lockTimer);
    lockTimer = window.setTimeout(releaseLock, 1500);
  }
  function releaseLock() {
    if (lockedTo === null) return;
    lockedTo = null;
    requestRender();
  }
  track.addEventListener("scrollend", releaseLock);
  ["pointerdown", "touchstart", "wheel"].forEach((type) =>
    track.addEventListener(type, releaseLock, { passive: true })
  );

  // Scroll-linked focus effect ---------------------------------------------
  let frame = 0;
  const lastD = [];
  function render() {
    frame = 0;
    const mid = track.scrollLeft + track.clientWidth / 2;
    slides.forEach((slide, i) => {
      const reach = widths[i] / 2 + Math.min(widths[i], track.clientWidth) / 2;
      const d = Math.min(1, Math.abs(centers[i] - mid) / reach).toFixed(3);
      if (lastD[i] !== d) {
        lastD[i] = d;
        slide.style.setProperty("--d", d);
      }
    });
    const nearest = nearestIndex();
    if (lockedTo !== null) {
      if (nearest !== lockedTo) return;
      lockedTo = null;
    }
    setActive(nearest);
  }
  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    slides.forEach((s, n) => s.classList.toggle("is-active", n === i));

    segments.forEach((seg, n) => {
      seg.classList.toggle("is-past", n < i);
      seg.classList.remove("is-active");
      seg.removeAttribute("aria-current");
    });
    // Force a reflow so the fill animation restarts from zero on this segment
    void segments[i].offsetWidth;
    segments[i].classList.add("is-active");
    segments[i].setAttribute("aria-current", "true");

    indexEl.textContent = pad(i + 1);
    titleEl.textContent = slides[i].dataset.title || "";
    titleEl.classList.remove("is-changing");
    void titleEl.offsetWidth;
    titleEl.classList.add("is-changing");
  }

  function goTo(i) {
    const target = ((i % total) + total) % total;
    if (!prefersReducedMotion) lockTo(target);
    scrollToIndex(target);
    // Update straight away rather than waiting for the scroll to arrive, so the
    // counter and progress respond on the click itself
    setActive(target);
  }

  track.addEventListener("scroll", requestRender, { passive: true });

  gallery.querySelector(".gallery-prev").addEventListener("click", () => goTo(active - 1));
  gallery.querySelector(".gallery-next").addEventListener("click", () => goTo(active + 1));

  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active + (e.key === "ArrowRight" ? 1 : -1));
    }
  });

  // Mouse drag -------------------------------------------------------------
  // Touch and pen already scroll natively; only a mouse needs help. Snap is
  // switched off while dragging (it would fight every pointermove) and the
  // release picks a slide, nudged one step in the drag direction for a flick.
  let drag = null;
  let suppressClick = false;

  // Whatever a user does next, announce the title change
  ["pointerdown", "keydown", "touchstart"].forEach((type) =>
    gallery.addEventListener(type, () => titleEl.setAttribute("aria-live", "polite"), { passive: true })
  );

  track.addEventListener("pointerdown", (e) => {
    // A drag that never produced a click must not swallow this one
    suppressClick = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, from: active, moved: false, id: e.pointerId };
  });

  track.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // The button was released somewhere we never heard about (off the strip
    // before capture): drop the drag instead of scrolling on a plain hover
    if (e.buttons === 0) {
      endDrag(e);
      return;
    }
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      track.setPointerCapture(drag.id);
      track.classList.add("is-dragging");
      pause("drag");
    }
    track.scrollLeft = drag.left - dx;
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const wasMoved = drag.moved;
    const dx = e ? e.clientX - drag.x : 0;
    const from = drag.from;
    drag = null;
    if (!wasMoved) return;

    suppressClick = true;
    // Clear it if no click follows (pointercancel, native drag, menu)
    window.setTimeout(() => (suppressClick = false), 400);
    track.classList.add("is-settling");
    track.classList.remove("is-dragging");
    let target = nearestIndex();
    if (target === from && Math.abs(dx) > 40) target = from + (dx < 0 ? 1 : -1);
    goTo(Math.max(0, Math.min(total - 1, target)));
    resume("drag");
    settleTimer = window.setTimeout(settle, 1000);
  }

  let settleTimer = 0;
  function settle() {
    window.clearTimeout(settleTimer);
    track.classList.remove("is-settling");
  }
  track.addEventListener("scrollend", () => {
    if (track.classList.contains("is-settling")) settle();
  });

  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);

  // Clicking a side slide centres it; clicking the centred one opens it big
  track.addEventListener(
    "click",
    (e) => {
      if (suppressClick) {
        suppressClick = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      const slide = e.target.closest(".gallery-slide");
      if (!slide) return;
      const i = slides.indexOf(slide);
      if (i === active) openLightbox(i);
      else goTo(i);
    },
    true
  );

  // Focusing a slide by keyboard should centre it rather than leave it wherever
  // the browser's scroll-into-view put it
  slides.forEach((slide, i) => {
    slide.addEventListener("focus", () => {
      if (i !== active && slide.matches(":focus-visible")) goTo(i);
    });
  });

  // Autoplay pausing -------------------------------------------------------
  if (window.matchMedia("(hover: hover)").matches) {
    gallery.addEventListener("mouseenter", () => pause("hover"));
    gallery.addEventListener("mouseleave", () => resume("hover"));
  }
  // Keyboard focus only: a mouse click or tap focuses the buttons too, and that
  // must not stop autoplay until the visitor happens to click somewhere else
  gallery.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) pause("focus");
  });
  gallery.addEventListener("focusout", (e) => {
    if (!gallery.contains(e.relatedTarget)) resume("focus");
  });
  // A finger on the strip means someone is reading it
  let touchTimer = 0;
  track.addEventListener("touchstart", () => {
    window.clearTimeout(touchTimer);
    pause("touch");
  }, { passive: true });
  ["touchend", "touchcancel"].forEach((type) =>
    track.addEventListener(type, () => {
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => resume("touch"), 2500);
    }, { passive: true })
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause("hidden");
    else resume("hidden");
  });

  // Only run the clock while the gallery is actually on screen
  pause("offscreen");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) resume("offscreen");
        else pause("offscreen");
      },
      { threshold: 0.35 }
    ).observe(gallery);
  } else {
    resume("offscreen");
  }

  // Lightbox ---------------------------------------------------------------
  const lightbox = document.querySelector(".gallery-lightbox");
  let lbIndex = 0;

  function showInLightbox(i) {
    lbIndex = ((i % total) + total) % total;
    const img = slides[lbIndex].querySelector("img");
    const lbImg = lightbox.querySelector(".lightbox-img");
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lightbox.querySelector(".lightbox-caption").textContent =
      pad(lbIndex + 1) + " / " + pad(total) +
      " · " + (slides[lbIndex].dataset.title || "");
  }

  function openLightbox(i) {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    showInLightbox(i);
    lightbox.showModal();
    pause("lightbox");
    if (lenis) lenis.stop();
  }

  if (lightbox && typeof lightbox.showModal === "function") {
    lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showInLightbox(lbIndex - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => showInLightbox(lbIndex + 1));
    // A click on the dialog itself (not its contents) is a click on the backdrop
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox-figure")) lightbox.close();
    });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") showInLightbox(lbIndex + 1);
      if (e.key === "ArrowLeft") showInLightbox(lbIndex - 1);
    });
    lightbox.addEventListener("close", () => {
      if (lenis) lenis.start();
      // Leave the strip on whatever was being viewed
      if (lbIndex !== active) goTo(lbIndex);
      resume("lightbox");
    });
  }

  // Setup ------------------------------------------------------------------
  function relayout() {
    if (measure()) {
      const keep = lockedTo !== null ? lockedTo : Math.max(0, active);
      scrollToIndex(keep, active < 0 ? "auto" : scrollBehavior);
    }
    render();
  }

  relayout();
  window.addEventListener("resize", requestRelayout);
  slides.forEach((slide) => {
    const img = slide.querySelector("img");
    if (!img.complete) img.addEventListener("load", requestRelayout, { once: true });
  });

  let relayoutFrame = 0;
  function requestRelayout() {
    if (relayoutFrame) return;
    relayoutFrame = requestAnimationFrame(() => {
      relayoutFrame = 0;
      relayout();
    });
  }
}

initMotion();
initHeader();
initHeroVideos();
initPlayer();
initForm();
initAboutGallery();
