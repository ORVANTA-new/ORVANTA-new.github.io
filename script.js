/* ORVANTA — SITE LOADER FAILSAFE (website kabhi loader par atakti nahi) */
(function () {
  var hide = function () {
    var l = document.getElementById("siteLoader");
    if (l) l.classList.add("loader-hidden");
  };
  setTimeout(hide, 250);
  window.addEventListener("load", hide);
  setTimeout(hide, 3500);
})();

document.addEventListener("DOMContentLoaded", () => {

  // ORVANTA — INSTANT VISUAL STARTUP
const loader = document.getElementById("siteLoader");

const revealWebsite = () => {
  if (!loader) return;

  setTimeout(() => {
    loader.classList.add("loader-hidden");
  }, 250);
};

// Show the actual website without waiting for every image
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", revealWebsite, {
    once: true
  });
} else {
  revealWebsite();
}

  // MOBILE NAVIGATION
  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("mainNavigation");

  menuToggle?.addEventListener("click", () => {
    menuToggle.classList.toggle("menu-active");
    navigation?.classList.toggle("nav-open");
  });

  // CLOSE MENU AFTER CLICKING A LINK
  navigation?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle?.classList.remove("menu-active");
      navigation.classList.remove("nav-open");
    });
  });

  // CURRENT YEAR
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

});

(function () {
try {
  // GRAPHIC DESIGN — DRAGGABLE 3D SHAPES
  const gdShapes = document.querySelectorAll(
    "#graphic-design [data-drag]"
  );

  gdShapes.forEach((shape) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;

    shape.addEventListener("pointerdown", (event) => {
      dragging = true;
      shape.setPointerCapture(event.pointerId);

      startX = event.clientX - currentX;
      startY = event.clientY - currentY;

      shape.style.zIndex = "10";
    });

    shape.addEventListener("pointermove", (event) => {
      if (!dragging) return;

      currentX = event.clientX - startX;
      currentY = event.clientY - startY;

      shape.style.translate = `${currentX}px ${currentY}px`;
    });

    const stopDragging = () => {
      dragging = false;
      shape.style.zIndex = "";
    };

    shape.addEventListener("pointerup", stopDragging);
    shape.addEventListener("pointercancel", stopDragging);
  });

  // GRAPHIC DESIGN — SCROLL REVEAL
  const gdCards = document.querySelectorAll(
    "#graphic-design .gd-discipline-card"
  );

  if ("IntersectionObserver" in window) {
    const gdObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("gd-visible");
          gdObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    gdCards.forEach((card) => gdObserver.observe(card));
  } else {
    gdCards.forEach((card) => card.classList.add("gd-visible"));
  }
  

} catch (err) { console.warn("ORVANTA graphic-design:", err); }
})();
/* =====================================================
   ORVANTA — CREATOR IMAGE FX
   - every 3s a bright light sweeps across the PNG subject (+ its edge)
   - hover (desktop) / press (mobile) draws an electric lightning outline
   ===================================================== */
(() => {
  const wrap = document.querySelector(".creator-image-wrap");
  const img = wrap && wrap.querySelector(".creator-profile-image");
  if (!img) return;

  const PAD = 24;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cv, fx, T, E, S, dpr = 1, bw = 0, bh = 0, ready = false, edgeOK = false;
  let hover = false, holdUntil = 0, level = 0, visible = true;
  const mk = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };

  function build() {
    if (!img.naturalWidth || !img.clientWidth) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    bw = img.clientWidth; bh = img.clientHeight;
    const sc = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
    const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    const dx = PAD + (bw - dw) / 2, dy = PAD + bh - dh;          // image sits bottom-centre
    const cw = Math.round((bw + PAD * 2) * dpr), ch = Math.round((bh + PAD * 2) * dpr);

    if (!cv) {
      cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      cv.style.cssText = "position:absolute;pointer-events:none;z-index:2";
      wrap.appendChild(cv);
      fx = cv.getContext("2d");
    }
    cv.width = cw; cv.height = ch;
    cv.style.width = bw + PAD * 2 + "px"; cv.style.height = bh + PAD * 2 + "px";
    cv.style.left = img.offsetLeft - PAD + "px"; cv.style.top = img.offsetTop - PAD + "px";
    cv.style.transformOrigin = `${PAD + bw / 2}px ${PAD + bh}px`;

    S = mk(cw, ch); T = mk(cw, ch); E = mk(cw, ch);
    const sx = S.getContext("2d");
    sx.drawImage(img, dx * dpr, dy * dpr, dw * dpr, dh * dpr);

    // edge of the subject = opaque pixels that touch transparent ones
    try {
      const a = sx.getImageData(0, 0, cw, ch).data, ex = E.getContext("2d");
      const o = ex.createImageData(cw, ch), d = o.data, k = Math.max(2, Math.round(2 * dpr));
      for (let y = k; y < ch - k; y++) for (let x = k; x < cw - k; x++) {
        const i = (y * cw + x) * 4 + 3;
        if (a[i] > 110 && (a[i - 4 * k] < 110 || a[i + 4 * k] < 110 || a[i - 4 * cw * k] < 110 || a[i + 4 * cw * k] < 110)) {
          d[i - 3] = d[i - 2] = d[i - 1] = d[i] = 255;
        }
      }
      ex.putImageData(o, 0, 0); edgeOK = true;
    } catch (e) { edgeOK = false; }          // (blocked if page is opened as file://)
    ready = true;
  }

  const band = (ctx, cw, ch, p, w) => {       // diagonal light band, p: 0..1
    const x = (-.3 + 1.6 * p) * cw;
    const g = ctx.createLinearGradient(x - w * cw, 0, x + w * cw, ch * .3);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(.5, "rgba(220,255,252,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  };
  const glow = (alpha, color, blur) => {
    fx.save(); fx.globalAlpha = alpha; fx.shadowColor = color; fx.shadowBlur = blur * dpr;
    fx.drawImage(T, 0, 0); fx.restore();
  };

  function frame(now) {
    requestAnimationFrame(frame);
    if (!ready || !visible || document.hidden) return;
    const t = now / 1000, cw = cv.width, ch = cv.height, tx = T.getContext("2d");

    // follow the floating animation of the photo
    const tr = getComputedStyle(img).transform;
    cv.style.transform = tr === "none" ? "" : tr;
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, cw, ch);

    // 1) light sweep every 3 seconds (lasts 1.1s)
    const cyc = (t % 3) / 1.1;
    if (!calm && cyc < 1) {
      const p = 1 - Math.pow(1 - cyc, 2);
      tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, cw, ch);
      band(tx, cw, ch, p, .16);
      tx.globalCompositeOperation = "destination-in"; tx.drawImage(S, 0, 0);
      fx.save(); fx.globalAlpha = .75; fx.globalCompositeOperation = "lighter"; fx.drawImage(T, 0, 0); fx.restore();
      if (edgeOK) {
        tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, cw, ch); tx.drawImage(E, 0, 0);
        tx.globalCompositeOperation = "destination-in"; band(tx, cw, ch, p, .2);
        glow(1, "#54d6cf", 14);
      }
    }

    // 2) smooth light that runs around the outline (bright head, fading tail)
    level += ((hover || now < holdUntil ? 1 : 0) - level) * .08;
    if (edgeOK && level > .01) {
      tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, cw, ch); tx.drawImage(E, 0, 0);
      tx.globalCompositeOperation = "destination-in";
      const g = tx.createConicGradient ? tx.createConicGradient(t * 2.2, cw / 2, ch / 2) : null;
      if (g) {
        [[0, 0], [.45, 0], [.8, .35], [.97, 1], [1, 0]].forEach(s => g.addColorStop(s[0], `rgba(255,255,255,${s[1]})`));
        tx.fillStyle = g;
      } else tx.fillStyle = "rgba(255,255,255,.7)";
      tx.fillRect(0, 0, cw, ch);
      glow(level, "#54d6cf", 18);       // soft cyan glow
      glow(level * .8, "#ffffff", 4);   // bright core
    }
  }

  wrap.addEventListener("pointerenter", () => { hover = true; });
  wrap.addEventListener("pointerleave", () => { hover = false; });
  wrap.addEventListener("pointerdown", () => { holdUntil = performance.now() + 1800; });
  img.draggable = false; img.style.webkitTouchCallout = "none";
  img.addEventListener("contextmenu", e => e.preventDefault());   // stops long-press "save image" menu

  new IntersectionObserver(en => { visible = en[0].isIntersecting; }, { threshold: .05 }).observe(wrap);
  new ResizeObserver(build).observe(wrap);
  img.crossOrigin = "anonymous";            // lets us read pixels of images coming from the dashboard
  img.addEventListener("load", build);      // runs again when the dashboard image replaces the default one
  if (img.complete) build();
  requestAnimationFrame(frame);
})();
/* =====================================================================
   ORVANTA — WEBSITE SHOWCASE (grid cards + press-glow + preview overlay)
   Exposes:  window.ORVANTA_WebShowcase.render({ grid, status, projects, mediaUrl, apiBase })
===================================================================== */
(function () {
  "use strict";

  const ICON_MOBILE =
    '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
  const ICON_DESKTOP =
    '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/></svg>';
  const ICON_CLOSE =
    '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';

  const GLOW_MS = 480;           // how long the press-light plays before the preview opens
  const reduceMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     OVERLAY (built once, reused)
  ------------------------------------------------------------------ */
  let overlay, panel, nameEl, deviceBox, viewport, iframe, loader, lastFocus, currentCard;

  function buildOverlay() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.className = "wsx-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Website preview");
    overlay.innerHTML = `
      <div class="wsx-backdrop" data-wsx-close></div>
      <div class="wsx-panel">
        <div class="wsx-bar">
          <span class="wsx-name"></span>
          <div class="wsx-devices" role="tablist" aria-label="Preview device">
            <button type="button" class="wsx-dev" data-device="mobile" aria-label="Mobile preview" title="Mobile">${ICON_MOBILE}</button>
            <button type="button" class="wsx-dev is-active" data-device="desktop" aria-label="Desktop preview" title="Desktop">${ICON_DESKTOP}</button>
          </div>
          <button type="button" class="wsx-close" data-wsx-close aria-label="Close preview">${ICON_CLOSE}</button>
        </div>
        <div class="wsx-stage">
          <div class="wsx-device">
            <div class="wsx-chrome"><i></i><i></i><i></i></div>
            <div class="wsx-viewport">
              <div class="wsx-loader"><b></b><span>LOADING EXPERIENCE</span></div>
              <iframe title="Website preview" referrerpolicy="no-referrer"
                      sandbox="allow-scripts allow-forms allow-popups"></iframe>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    panel = overlay.querySelector(".wsx-panel");
    nameEl = overlay.querySelector(".wsx-name");
    deviceBox = overlay.querySelector(".wsx-device");
    viewport = overlay.querySelector(".wsx-viewport");
    iframe = overlay.querySelector("iframe");
    loader = overlay.querySelector(".wsx-loader");

    overlay.addEventListener("click", (e) => {
      if (e.target.closest("[data-wsx-close]")) close();
    });

    overlay.querySelectorAll(".wsx-dev").forEach((btn) => {
      btn.addEventListener("click", () => setDevice(btn.dataset.device));
    });

    iframe.addEventListener("load", () => {
      if (iframe.getAttribute("src")) loader.classList.add("is-hidden");
    });

    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") trapFocus(e);
    });
  }

  function trapFocus(e) {
    const f = [...overlay.querySelectorAll("button")].filter((b) => !b.disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  }

  function setDevice(device) {
    const isMobile = device === "mobile";
    overlay.querySelectorAll(".wsx-dev").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.device === device)
    );
    deviceBox.classList.remove("is-switching");
    void deviceBox.offsetWidth;                       // restart the light-flash animation
    deviceBox.classList.add("is-switching");
    deviceBox.classList.toggle("is-mobile", isMobile);
  }

  /* ------------------------------------------------------------------
     OPEN / CLOSE  (card -> big preview, same spot, no new page)
  ------------------------------------------------------------------ */
  function open(card, project, previewUrl) {
    buildOverlay();
    lastFocus = document.activeElement;
    currentCard = card;

    nameEl.textContent = project.title || "";
    setDevice("desktop");
    deviceBox.classList.remove("is-switching");

    // start loading right away (the press-glow hides the wait)
    loader.classList.remove("is-hidden");
    iframe.src = previewUrl;

    overlay.classList.add("is-open");
    document.body.classList.add("wsx-lock");

    // FLIP: grow the panel out of the thumbnail
    const from = card.getBoundingClientRect();
    const to = panel.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const sx = from.width / to.width;
    const sy = from.height / to.height;

    if (!reduceMotion()) {
      panel.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: 0.2, borderRadius: "40px" },
          { transform: "none", opacity: 1, borderRadius: "26px" },
        ],
        { duration: 650, easing: "cubic-bezier(.2,.85,.2,1)", fill: "both" }
      );
      overlay.classList.add("is-opening");
      setTimeout(() => overlay.classList.remove("is-opening"), 750);
    }
    requestAnimationFrame(() => overlay.classList.add("is-visible"));
    overlay.querySelector(".wsx-close").focus({ preventScroll: true });
  }

  function close() {
    if (!overlay || !overlay.classList.contains("is-open")) return;

    const finish = () => {
      overlay.classList.remove("is-open", "is-visible");
      document.body.classList.remove("wsx-lock");
      iframe.removeAttribute("src");                  // stop the site, free memory
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };

    overlay.classList.remove("is-visible");

    if (reduceMotion() || !currentCard || !document.body.contains(currentCard)) {
      finish();
      return;
    }

    const from = currentCard.getBoundingClientRect();   // card position NOW (page may have scrolled)
    const to = panel.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);

    const anim = panel.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})`, opacity: 0 },
      ],
      { duration: 480, easing: "cubic-bezier(.6,0,.3,1)", fill: "both" }
    );
    anim.onfinish = () => { anim.cancel(); finish(); };
  }

  /* ------------------------------------------------------------------
     CARDS
  ------------------------------------------------------------------ */
  function makeCard(project, ctx) {
    const { mediaUrl, apiBase } = ctx;
    const previewUrl = `${apiBase}/website-preview/${encodeURIComponent(project.websiteSiteId)}/index.html`;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "wsx-card";
    card.setAttribute("aria-label", `Open preview: ${project.title || "website"}`);

    const thumb =
      project.websiteDesktopThumbnail || project.coverImage || project.websiteMobileThumbnail;

    if (thumb) {
      const img = document.createElement("img");
      img.src = mediaUrl(thumb);
      img.alt = project.title || "Website";
      img.loading = "lazy";
      img.decoding = "async";
      card.appendChild(img);
    } else {
      // no thumbnail uploaded: show a small scaled live copy instead
      const live = document.createElement("div");
      live.className = "wsx-live";
      const f = document.createElement("iframe");
      f.loading = "lazy";
      f.tabIndex = -1;
      f.setAttribute("aria-hidden", "true");
      f.setAttribute("sandbox", "allow-scripts");
      f.src = previewUrl;
      live.appendChild(f);
      card.appendChild(live);
      const scale = () => { f.style.transform = `scale(${live.clientWidth / 1440})`; };
      if ("ResizeObserver" in window) new ResizeObserver(scale).observe(live);
      requestAnimationFrame(scale);
    }

    const title = document.createElement("span");
    title.className = "wsx-title";
    title.textContent = project.title || "";
    const glow = document.createElement("span");
    glow.className = "wsx-glow";
    card.append(title, glow);

    let busy = false;
    card.addEventListener("click", (e) => {
      if (busy) return;
      busy = true;

      // light starts exactly where the finger / cursor pressed
      const r = card.getBoundingClientRect();
      const x = e.clientX ? ((e.clientX - r.left) / r.width) * 100 : 50;
      const y = e.clientY ? ((e.clientY - r.top) / r.height) * 100 : 50;
      card.style.setProperty("--gx", x + "%");
      card.style.setProperty("--gy", y + "%");
      card.classList.add("is-pressing");

      const delay = reduceMotion() ? 0 : GLOW_MS;
      setTimeout(() => {
        open(card, project, previewUrl);
        setTimeout(() => { card.classList.remove("is-pressing"); busy = false; }, 400);
      }, delay);
    });

    return card;
  }

  function render({ grid, status, projects, mediaUrl, apiBase }) {
    if (!grid) return;
    const websites = (Array.isArray(projects) ? projects : []).filter(
      (p) => p && p.status === "published" && p.category === "website-development" && p.websiteSiteId
    );

    grid.classList.add("wsx-grid");
    grid.replaceChildren();

    if (!websites.length) {
      const empty = document.createElement("div");
      empty.className = "wsx-empty";
      empty.textContent = "Website projects will appear here when published from the dashboard.";
      grid.appendChild(empty);
    } else {
      websites.forEach((p) => grid.appendChild(makeCard(p, { mediaUrl, apiBase })));
    }

    if (status) {
      status.textContent = `${websites.length} published website project${websites.length === 1 ? "" : "s"}`;
    }
  }

  window.ORVANTA_WebShowcase = { render };
})();
/* AI HUB ko safe wrapper mein rakha hai: agar isme kuch bhi masla aaye to baaki website phir bhi chalti rahe gi */
try {
/* =====================================================================
   ORVANTA — AI HUB  (floating orb -> rounded pill with 4 AI apps)
   Single file: CSS is injected from here, nothing else to add.
===================================================================== */
(function () {
  "use strict";
  if (document.getElementById("oai-root")) return;

  /* ---- 1. SETTINGS : yahan se links / logos badlen ---------------- */
  /* Logos ab code ke andar hi hain (SVG) — koi image file ki zaroorat nahi */
  const ICON_GPT =
    '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="15.5" y="6" width="17" height="36" rx="8.5"/>' +
    '<rect x="15.5" y="6" width="17" height="36" rx="8.5" transform="rotate(60 24 24)"/>' +
    '<rect x="15.5" y="6" width="17" height="36" rx="8.5" transform="rotate(120 24 24)"/></svg>';
  const ICON_CLAUDE = (function () {
    let p = "";
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180, r1 = 6, r2 = i % 2 ? 15.5 : 20;
      p += "M" + (24 + Math.cos(a) * r1).toFixed(2) + " " + (24 + Math.sin(a) * r1).toFixed(2) +
           "L" + (24 + Math.cos(a) * r2).toFixed(2) + " " + (24 + Math.sin(a) * r2).toFixed(2);
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="' + p + '" stroke="#ff9468" stroke-width="4.4" stroke-linecap="round" fill="none"/></svg>';
  })();
  const ICON_GEMINI =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="oaiGem" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#5aa8ff"/><stop offset=".5" stop-color="#a98bff"/><stop offset="1" stop-color="#ff86b0"/></linearGradient></defs>' +
    '<path d="M24 3C25.6 16 32 22.4 45 24 32 25.6 25.6 32 24 45 22.4 32 16 25.6 3 24 16 22.4 22.4 16 24 3Z" fill="url(#oaiGem)"/></svg>';

  const AI_LIST = [
    { id: "chatgpt", name: "ChatGPT",    url: "https://chatgpt.com",       external: true,  icon: ICON_GPT    },
    { id: "claude",  name: "Claude",     url: "https://claude.ai",         external: true,  icon: ICON_CLAUDE },
    { id: "gemini",  name: "Gemini",     url: "https://gemini.google.com", external: true,  icon: ICON_GEMINI },
    { id: "orvanta", name: "ORVANTA AI", url: "ai/index.html",             external: false, icon: ""          }
  ];
  const HUE_START = 280;      // orb ka shuru ka rang (0-360)
  const HUE_PER_PX = 0.09;    // scroll ke saath rang kitni tezi se badle
  const BURST_MS  = 380;      // dabane ki roshni ke baad pill khulne ka delay

  /* ORVANTA AI ka apna logo (original sparkle) */
  const LOGO =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="oaiG" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ffd1ea"/><stop offset=".5" stop-color="#ff5fb0"/><stop offset="1" stop-color="#b266ff"/></linearGradient></defs>' +
    '<path d="M24 4c1.6 9.6 4.4 14.4 20 20-15.6 5.6-18.4 10.4-20 20-1.6-9.6-4.4-14.4-20-20C19.6 18.4 22.4 13.6 24 4z" fill="url(#oaiG)"/>' +
    '<circle cx="24" cy="24" r="4.2" fill="#fff" opacity=".95"/></svg>';

  /* ---- 2. CSS ------------------------------------------------------ */
  const css = `
  #oai-root{--ah:${HUE_START};position:fixed;right:22px;bottom:22px;z-index:9000;width:46px;height:46px}

  /* ---- chhota solid 3D orb (canvas par bana hai) ---- */
  .oai-orb{position:relative;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;
    animation:oaiFloat 6s ease-in-out infinite;-webkit-tap-highlight-color:transparent;
    filter:drop-shadow(0 6px 8px rgba(0,0,0,.42)) drop-shadow(0 0 6px hsl(var(--ah) 90% 60% / .16));
    transition:transform .25s cubic-bezier(.2,.9,.3,1.4),filter .3s}
  .oai-orb:hover{transform:scale(1.1)}
  .oai-cv{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:50%;pointer-events:none}
  @keyframes oaiFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}

  /* press burst (halka) */
  .oai-wave{position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:0;
    border:1.5px solid hsl(var(--ah) 100% 82% / .9);box-shadow:0 0 12px hsl(var(--ah) 100% 70% / .6)}
  .oai-flash{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;pointer-events:none;opacity:0;
    background:radial-gradient(circle,rgba(255,255,255,.8),hsl(var(--ah) 100% 70% / .3) 30%,transparent 62%);mix-blend-mode:screen}
  #oai-root.is-burst .oai-orb{animation:oaiPress .55s cubic-bezier(.2,.9,.3,1.3);filter:drop-shadow(0 6px 8px rgba(0,0,0,.42)) drop-shadow(0 0 14px hsl(var(--ah) 100% 75% / .6)) brightness(1.18)}
  #oai-root.is-burst .oai-wave{animation:oaiWave .7s ease-out}
  #oai-root.is-burst .oai-wave.w2{animation-delay:.12s}
  #oai-root.is-burst .oai-flash{animation:oaiFlash .6s ease-out}
  @keyframes oaiPress{0%{transform:scale(1)}30%{transform:scale(.82)}65%{transform:scale(1.2)}100%{transform:scale(1)}}
  @keyframes oaiWave{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(2.8)}}
  @keyframes oaiFlash{0%{opacity:0;transform:scale(.3)}30%{opacity:.9}100%{opacity:0;transform:scale(1.3)}}

  /* ---- pill: liquid glass (iPhone jaisa paani wala shisha) ---- */
  .oai-pill{position:absolute;right:58px;top:-5px;height:56px;display:flex;align-items:center;gap:8px;padding:0 6px;border-radius:999px;
    background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.04)),rgba(255,255,255,.06);
    -webkit-backdrop-filter:blur(22px) saturate(1.9) brightness(1.08);backdrop-filter:blur(22px) saturate(1.9) brightness(1.08);
    border:1px solid rgba(255,255,255,.32);
    box-shadow:inset 0 1.5px 1px rgba(255,255,255,.65),inset 0 -2px 8px rgba(255,255,255,.1),0 12px 30px rgba(0,0,0,.35),0 0 14px hsl(var(--ah) 90% 60% / .1);
    clip-path:inset(0 0 0 100% round 999px);opacity:0;visibility:hidden;
    transition:clip-path .55s cubic-bezier(.2,.85,.2,1),opacity .3s,visibility 0s .55s}
  #oai-root.is-open .oai-pill{clip-path:inset(0 0 0 0 round 999px);opacity:1;visibility:visible;transition:clip-path .55s cubic-bezier(.2,.85,.2,1),opacity .3s,visibility 0s}

  .oai-item{position:relative;flex:0 0 auto;width:40px;height:40px;padding:0;border-radius:50%;cursor:pointer;display:grid;place-items:center;
    border:1px solid rgba(255,255,255,.38);color:#fff;overflow:visible;
    background:
      radial-gradient(circle at 30% 18%,rgba(255,255,255,.7),rgba(255,255,255,0) 40%),
      radial-gradient(circle at 72% 90%,rgba(255,255,255,.3),rgba(255,255,255,0) 46%),
      linear-gradient(150deg,rgba(255,255,255,.2),rgba(255,255,255,.03));
    -webkit-backdrop-filter:blur(10px) saturate(1.8);backdrop-filter:blur(10px) saturate(1.8);
    box-shadow:inset 0 2px 2px rgba(255,255,255,.85),inset 0 -3px 6px rgba(255,255,255,.22),inset 0 0 12px rgba(255,255,255,.12),0 6px 14px rgba(0,0,0,.3);
    transform:scale(.4);opacity:0;
    transition:transform .45s cubic-bezier(.2,1.4,.3,1),opacity .3s,box-shadow .3s,border-color .3s}
  .oai-item::after{content:"";position:absolute;inset:2px;border-radius:50%;pointer-events:none;
    background:linear-gradient(115deg,transparent 34%,rgba(255,255,255,.5) 48%,transparent 62%);background-size:260% 100%;
    animation:oaiWater 5s ease-in-out infinite;opacity:.55}
  .oai-item:nth-child(2)::after{animation-delay:-1.2s}.oai-item:nth-child(3)::after{animation-delay:-2.4s}.oai-item:nth-child(4)::after{animation-delay:-3.6s}
  @keyframes oaiWater{0%{background-position:160% 0}100%{background-position:-60% 0}}
  @keyframes oaiBlob{0%,100%{border-radius:50%}25%{border-radius:46% 54% 52% 48%/54% 46% 54% 46%}50%{border-radius:54% 46% 48% 52%/46% 54% 46% 54%}75%{border-radius:48% 52% 54% 46%/52% 48% 52% 48%}}
  #oai-root.is-open .oai-item{transform:scale(1);opacity:1}
  #oai-root.is-open .oai-item:nth-child(1){transition-delay:.12s}
  #oai-root.is-open .oai-item:nth-child(2){transition-delay:.18s}
  #oai-root.is-open .oai-item:nth-child(3){transition-delay:.24s}
  #oai-root.is-open .oai-item:nth-child(4){transition-delay:.30s}
  .oai-item:hover{border-color:rgba(255,255,255,.7);animation:oaiBlob 1.1s ease-in-out infinite;
    box-shadow:inset 0 2px 2px rgba(255,255,255,.95),inset 0 -3px 8px rgba(255,255,255,.3),inset 0 0 16px rgba(255,255,255,.2),0 10px 20px rgba(0,0,0,.32),0 0 14px hsl(var(--ah) 100% 72% / .35);
    transform:translateY(-3px) scale(1.08)!important;transition-delay:0s!important}
  .oai-item svg{position:relative;z-index:1;width:28px;height:28px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6)) drop-shadow(0 0 6px rgba(255,255,255,.18))}
  .oai-item.is-own{background:
    .oai-item[data-ai="chatgpt"]{--t:16,163,127}
  .oai-item[data-ai="claude"]{--t:217,119,87}
  .oai-item[data-ai="gemini"]{--t:100,120,255}
  .oai-item[data-ai]:not(.is-own){background:
      radial-gradient(circle at 30% 16%,rgba(255,255,255,.55),rgba(255,255,255,0) 38%),
      radial-gradient(circle at 70% 92%,rgba(var(--t),.55),rgba(var(--t),0) 55%),
      linear-gradient(150deg,rgba(var(--t),.42),rgba(12,10,24,.55))}
      radial-gradient(circle at 30% 18%,rgba(255,255,255,.7),rgba(255,255,255,0) 40%),
      radial-gradient(circle at 72% 90%,rgba(255,255,255,.3),rgba(255,255,255,0) 46%),
      linear-gradient(150deg,rgba(255,120,195,.55),rgba(120,70,220,.45))}
  .oai-tip{position:absolute;bottom:calc(100% + 12px);left:50%;transform:translate(-50%,4px);white-space:nowrap;pointer-events:none;
    padding:5px 10px;border-radius:999px;background:rgba(10,8,20,.88);border:1px solid rgba(255,255,255,.15);
    font:600 11px/1 "Space Grotesk",system-ui,sans-serif;letter-spacing:.05em;color:#fff;opacity:0;transition:opacity .2s,transform .2s}
  .oai-item:hover .oai-tip,.oai-item:focus-visible .oai-tip{opacity:1;transform:translate(-50%,0)}

  /* page leave flash (ORVANTA AI) */
  .oai-leave{position:fixed;inset:0;z-index:99999;pointer-events:none;opacity:0;
    background:radial-gradient(circle at var(--lx,90%) var(--ly,90%),#fff,#ff7fc2 25%,#7a2cff 55%,#12040d 80%)}
  .oai-leave.go{animation:oaiLeave .55s ease-in forwards}
  @keyframes oaiLeave{to{opacity:1}}

  @media (max-width:640px){
    #oai-root{right:14px;bottom:14px;width:42px;height:42px}
    .oai-orb{width:42px;height:42px}
    .oai-pill{right:52px;top:-4px;height:50px;gap:6px}.oai-item{width:40px;height:40px}.oai-item svg{width:25px;height:25px}
  }
  @media (prefers-reduced-motion:reduce){.oai-orb,.oai-item::after{animation:none}}
  `;
  const pageCss = `
#oaiPage{
  --bg:#12040d; --bg2:#1c0716; --panel:rgba(255,255,255,.055); --line:rgba(255,160,215,.16);
  --text:#fff3fa; --muted:rgba(255,225,242,.62);
  --pink:#ff4fa3; --rose:#ff8fc7; --violet:#a855f7; --grad:linear-gradient(135deg,#ff8fc7,#ff4fa3 45%,#a855f7);
  --r:22px;
}
#oaiPage *{box-sizing:border-box;margin:0}
#oaiPage{height:100%}
#oaiPage{font-family:"DM Sans",system-ui,sans-serif;color:var(--text);background:var(--bg);overflow:hidden;
  animation:oap-pageIn .8s ease both}
@keyframes oap-pageIn{from{opacity:0;filter:brightness(3) blur(6px)}to{opacity:1;filter:none}}
#oaiPage button,#oaiPage textarea{font:inherit;color:inherit}
#oaiPage button{cursor:pointer;border:0;background:none}
#oaiPage .aurora{position:fixed;inset:0;z-index:0;overflow:hidden;
  background:radial-gradient(circle at 50% 0%,#3a0b2b,var(--bg) 62%)}
#oaiPage .aurora i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55;animation:oap-drift 18s ease-in-out infinite alternate}
#oaiPage .aurora i:nth-child(1){width:46vmax;height:46vmax;left:-12vmax;top:-10vmax;background:#ff3d9a}
#oaiPage .aurora i:nth-child(2){width:40vmax;height:40vmax;right:-14vmax;top:20vh;background:#8b3cf0;animation-delay:-6s}
#oaiPage .aurora i:nth-child(3){width:36vmax;height:36vmax;left:30vw;bottom:-18vmax;background:#ff77b8;animation-delay:-11s;opacity:.4}
@keyframes oap-drift{to{transform:translate(6vmax,5vmax) scale(1.15)}}
#oaiPage .app{position:relative;z-index:1;height:100%;display:grid;grid-template-columns:290px 1fr}
#oaiPage .side{display:flex;flex-direction:column;gap:18px;padding:20px 16px;margin:14px 0 14px 14px;border-radius:28px;
  background:var(--panel);border:1px solid var(--line);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px)}
#oaiPage .brand{display:flex;align-items:center;gap:11px;padding:4px 8px}
#oaiPage .brand svg{width:34px;height:34px;filter:drop-shadow(0 0 12px rgba(255,79,163,.8))}
#oaiPage .brand b{font:700 17px "Space Grotesk",sans-serif;letter-spacing:.08em}
#oaiPage .brand small{display:block;font:500 10px "Space Grotesk";letter-spacing:.3em;color:var(--rose);margin-top:2px}
#oaiPage .newchat{display:flex;align-items:center;gap:10px;padding:13px 16px;border-radius:999px;font-weight:600;color:#fff;
  background:var(--grad);box-shadow:0 10px 30px rgba(255,79,163,.4);transition:transform .2s,box-shadow .2s}
#oaiPage .newchat:hover{transform:translateY(-2px);box-shadow:0 14px 38px rgba(255,79,163,.6)}
#oaiPage .hist-t{font:600 11px "Space Grotesk";letter-spacing:.22em;color:var(--muted);padding:0 10px}
#oaiPage .hist{flex:1;overflow:auto;display:flex;flex-direction:column;gap:4px}
#oaiPage .hist button{text-align:left;padding:10px 14px;border-radius:999px;color:var(--muted);font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:.2s}
#oaiPage .hist button:hover,#oaiPage .hist button.on{background:rgba(255,255,255,.09);color:var(--text)}
#oaiPage .hist p{padding:8px 14px;font-size:13px;color:var(--muted)}
#oaiPage .back{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:999px;text-decoration:none;color:var(--text);
  border:1px solid var(--line);font-weight:500;font-size:14px;transition:.2s}
#oaiPage .back:hover{background:rgba(255,255,255,.09)}
#oaiPage .main{display:flex;flex-direction:column;min-width:0;height:100%;padding:14px}
#oaiPage .top{display:flex;align-items:center;gap:12px;padding:4px 6px 10px}
#oaiPage .menu{display:none;width:42px;height:42px;border-radius:50%;background:var(--panel);border:1px solid var(--line)}
#oaiPage .model{display:inline-flex;align-items:center;gap:9px;padding:9px 16px;border-radius:999px;background:var(--panel);border:1px solid var(--line);font:600 13px "Space Grotesk";letter-spacing:.04em}
#oaiPage .model i{width:8px;height:8px;border-radius:50%;background:var(--pink);box-shadow:0 0 10px var(--pink)}
#oaiPage .scroll{flex:1;overflow:auto;padding:0 6px;scroll-behavior:smooth}
#oaiPage .col{max-width:820px;margin:0 auto;padding:10px 0 20px}
#oaiPage .hero{text-align:center;padding:6vh 0 20px}
#oaiPage .hero .logo{width:92px;height:92px;margin:0 auto 22px;display:grid;place-items:center;border-radius:50%;
  background:radial-gradient(circle at 32% 26%,#fff,#ff8fc7 30%,#ff4fa3 62%,#7a2cff);box-shadow:0 0 60px rgba(255,79,163,.7),inset 0 -10px 18px rgba(80,0,60,.5);animation:oap-float 5s ease-in-out infinite}
#oaiPage .hero .logo svg{width:44px;height:44px}
@keyframes oap-float{50%{transform:translateY(-8px)}}
#oaiPage .hero h1{font:700 clamp(30px,5vw,48px)/1.1 "Space Grotesk",sans-serif;letter-spacing:-.01em}
#oaiPage .hero h1 span{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
#oaiPage .hero p{color:var(--muted);margin:12px 0 30px;font-size:16px}
#oaiPage .chips{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;text-align:left}
#oaiPage .chip{padding:16px 18px;border-radius:var(--r);background:var(--panel);border:1px solid var(--line);transition:.25s;font-size:14.5px;line-height:1.4}
#oaiPage .chip b{display:block;font:600 12px "Space Grotesk";letter-spacing:.14em;color:var(--rose);margin-bottom:6px}
#oaiPage .chip:hover{transform:translateY(-3px);background:rgba(255,255,255,.1);border-color:rgba(255,140,200,.5);box-shadow:0 12px 30px rgba(255,79,163,.18)}
#oaiPage .msg{display:flex;gap:12px;margin:18px 0;animation:oap-rise .4s ease both}
@keyframes oap-rise{from{opacity:0;transform:translateY(10px)}}
#oaiPage .msg.me{justify-content:flex-end}
#oaiPage .av{flex:0 0 34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--grad);box-shadow:0 0 16px rgba(255,79,163,.5)}
#oaiPage .av svg{width:18px;height:18px}
#oaiPage .bub{max-width:80%;padding:13px 18px;border-radius:22px;line-height:1.55;font-size:15.5px;white-space:pre-wrap;word-wrap:break-word}
#oaiPage .me .bub{background:var(--grad);color:#fff;border-bottom-right-radius:8px;box-shadow:0 8px 24px rgba(255,79,163,.3)}
#oaiPage .ai .bub{background:var(--panel);border:1px solid var(--line);border-bottom-left-radius:8px}
#oaiPage .dots{display:inline-flex;gap:5px;padding:4px 0}
#oaiPage .dots i{width:8px;height:8px;border-radius:50%;background:var(--rose);animation:oap-dot 1s infinite}
#oaiPage .dots i:nth-child(2){animation-delay:.15s}
#oaiPage .dots i:nth-child(3){animation-delay:.3s}
@keyframes oap-dot{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}
#oaiPage .composer{max-width:820px;width:100%;margin:0 auto;padding:8px 6px 4px}
#oaiPage .box{display:flex;align-items:flex-end;gap:6px;padding:8px;border-radius:30px;background:rgba(255,255,255,.08);border:1px solid var(--line);
  -webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);transition:.25s;box-shadow:0 14px 50px rgba(0,0,0,.35)}
#oaiPage .box:focus-within{border-color:rgba(255,120,190,.7);box-shadow:0 0 0 4px rgba(255,79,163,.16),0 14px 50px rgba(0,0,0,.35)}
#oaiPage .box textarea{flex:1;resize:none;border:0;outline:0;background:none;padding:11px 6px;max-height:160px;font-size:15.5px;line-height:1.45}
#oaiPage .box textarea::placeholder{color:var(--muted)}
#oaiPage .ib{flex:0 0 42px;height:42px;border-radius:50%;display:grid;place-items:center;color:var(--rose);transition:.2s}
#oaiPage .ib:hover{background:rgba(255,255,255,.1)}
#oaiPage .ib svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#oaiPage .send{background:var(--grad);color:#fff;box-shadow:0 6px 20px rgba(255,79,163,.5)}
#oaiPage .send:hover{transform:scale(1.07);background:var(--grad)}
#oaiPage .send:disabled{opacity:.4;pointer-events:none}
#oaiPage .note{text-align:center;font-size:11.5px;color:var(--muted);padding:9px 0 2px}
@media (max-width:860px){#oaiPage .app{grid-template-columns:1fr}
#oaiPage .side{position:fixed;z-index:20;left:0;top:0;bottom:0;width:290px;margin:10px;transform:translateX(-120%);transition:transform .35s cubic-bezier(.2,.9,.3,1);background:rgba(25,6,20,.92)}
#oaiPage .side.show{transform:none}
#oaiPage .menu{display:grid;place-items:center}
#oaiPage .chips{grid-template-columns:1fr}
#oaiPage .bub{max-width:90%}}
#oaiPage{position:fixed;inset:0;z-index:99998;display:none;overflow:hidden;line-height:normal;text-align:left;letter-spacing:normal;-webkit-font-smoothing:antialiased}
#oaiPage.is-open{display:block}
#oaiPage .back{background:none;cursor:pointer;width:100%;font-family:inherit}
@keyframes oaiVeilOut{from{opacity:1}to{opacity:0}}
body.oap-lock{overflow:hidden}

  `;
  const style = document.createElement("style");
  style.textContent = css + pageCss;
  document.head.appendChild(style);

  /* ---- 3. HTML ----------------------------------------------------- */
  const root = document.createElement("div");
  root.id = "oai-root";
  root.innerHTML =
    '<div class="oai-pill" role="menu" aria-label="AI apps"></div>' +
    '<div class="oai-flash"></div><span class="oai-wave"></span><span class="oai-wave w2"></span>' +
    '<button class="oai-orb" type="button" aria-label="Open AI apps" aria-expanded="false">' +
    '<canvas class="oai-cv"></canvas></button>';
  document.body.appendChild(root);

  const pill = root.querySelector(".oai-pill");
  const orb = root.querySelector(".oai-orb");

  AI_LIST.forEach(function (ai) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "oai-item" + (ai.id === "orvanta" ? " is-own" : "");
    b.setAttribute("role", "menuitem");
    b.setAttribute("aria-label", ai.name);
    b.setAttribute("data-ai", ai.id);

    b.innerHTML = ai.id === "orvanta" ? LOGO.replace(/oaiG/g, "oaiG2") : ai.icon;
    const tip = document.createElement("span");
    tip.className = "oai-tip";
    tip.textContent = ai.name;
    b.appendChild(tip);

    b.addEventListener("click", function (e) {
      if (ai.external) {
        window.open(ai.url, "_blank", "noopener,noreferrer");
        toggle(false);
      } else {
        const veil = document.createElement("div");
        veil.className = "oai-leave";
        const r = b.getBoundingClientRect();
        veil.style.setProperty("--lx", ((r.left + r.width / 2) / innerWidth) * 100 + "%");
        veil.style.setProperty("--ly", ((r.top + r.height / 2) / innerHeight) * 100 + "%");
        document.body.appendChild(veil);
        veil.classList.add("go");
        toggle(false);
        setTimeout(function () {
          openPage();
          veil.classList.remove("go");
          veil.style.animation = "oaiVeilOut .6s ease-out forwards";
          setTimeout(function () { veil.remove(); }, 650);
        }, 520);
      }
    });
    pill.appendChild(b);
  });

  /* ---- 4. open / close -------------------------------------------- */
  let open = false, timer;
  function toggle(force) {
    open = typeof force === "boolean" ? force : !open;
    root.classList.toggle("is-open", open);
    orb.setAttribute("aria-expanded", String(open));
  }
  orb.addEventListener("click", function () {
    root.classList.remove("is-burst");
    void root.offsetWidth;
    root.classList.add("is-burst");
    clearTimeout(timer);
    timer = setTimeout(function () { root.classList.remove("is-burst"); }, 800);
    if (open) { toggle(false); return; }
    setTimeout(function () { toggle(true); }, BURST_MS);
  });
  document.addEventListener("click", function (e) { if (open && !root.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) toggle(false); });

  /* ---- 5. SOLID 3D ORB: dheere dheere ghoomta hai, scroll ke saath rang badalta hai ---- */
  (function () {
    const cv = root.querySelector(".oai-cv");
    const ctx = cv.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let N = 0, light, spec, env, rim, lon0, lat, alpha, img, data;

    function setup() {
      const css = orb.getBoundingClientRect().width || 46;
      N = Math.round(css * dpr);
      cv.width = N; cv.height = N;
      const M = N * N;
      light = new Float32Array(M); spec = new Float32Array(M); env = new Float32Array(M);
      rim = new Float32Array(M); lon0 = new Float32Array(M); lat = new Float32Array(M); alpha = new Float32Array(M);
      const L = [-0.5, 0.62, 0.6], ll = Math.hypot(L[0], L[1], L[2]); L[0] /= ll; L[1] /= ll; L[2] /= ll;
      const H = [L[0], L[1], L[2] + 1], hl = Math.hypot(H[0], H[1], H[2]); H[0] /= hl; H[1] /= hl; H[2] /= hl;
      const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
        const i = py * N + px;
        const x = (px + 0.5) / N * 2 - 1, y = -((py + 0.5) / N * 2 - 1);
        const rr = Math.sqrt(x * x + y * y);
        const a = Math.min(1, Math.max(0, (1 - rr) * (N / 2) / 1.2));
        alpha[i] = a;
        if (a <= 0) continue;
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        light[i] = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
        spec[i] = Math.pow(Math.max(0, x * H[0] + y * H[1] + z * H[2]), 70);
        rim[i] = Math.pow(1 - z, 2.6);
        // chrome jaisa mahaul ka aks (upar roshan, neeche gehra, beech mein chamakti patti)
        const ry = 2 * z * y, e = Math.max(0, Math.min(1, ry * 0.5 + 0.5));
        env[i] = 0.25 + 0.55 * Math.pow(e, 2.2) + 0.7 * Math.exp(-Math.pow((ry - 0.18) * 5.5, 2));
        // pole ko jhukaya hua (tilted axis) taake ghoomna 3D lage
        const yt = y * ct - z * st, zt = y * st + z * ct;
        lon0[i] = Math.atan2(x, zt);
        lat[i] = Math.asin(Math.max(-1, Math.min(1, yt)));
      }
      img = ctx.createImageData(N, N); data = img.data;
    }

    function hsl(h, s, l) {   // h:0-360 s,l:0-1 -> [r,g,b] 0-1
      h = ((h % 360) + 360) % 360 / 60;
      const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2;
      let r = 0, g = 0, b = 0;
      if (h < 1) { r = c; g = x; } else if (h < 2) { r = x; g = c; } else if (h < 3) { g = c; b = x; }
      else if (h < 4) { g = x; b = c; } else if (h < 5) { r = x; b = c; } else { r = c; b = x; }
      return [r + m, g + m, b + m];
    }

    let ang = 0, hue = HUE_START, targetHue = HUE_START, lastScroll = scrollY, last = 0;

    function render() {
      if (!N) return;
      for (let i = 0, M = N * N; i < M; i++) {
        const a = alpha[i], o = i * 4;
        if (a <= 0) { data[o + 3] = 0; continue; }
        const u = lon0[i] + ang, v = lat[i];
        // website ke saare rang: ek hi gend par bahte hue
        const hh = hue + 30 * Math.sin(2 * u + 1.7 * Math.sin(3 * v)) + 18 * Math.cos(3 * v - u);
        const tl = 0.46 + 0.07 * Math.sin(3 * u + 2 * v);
        const t = hsl(hh, 0.74, tl);
        const shade = 0.16 + 1.0 * light[i];
        const refl = 0.35 + 0.8 * env[i];
        const sp = spec[i] * 1.0 + Math.max(0, env[i] - 0.75) * 0.5;
        const rm = rim[i] * 0.28;
        const rimc = hsl(hue + 30, 0.9, 0.65);
        let r = t[0] * shade * refl + sp + rimc[0] * rm;
        let g = t[1] * shade * refl + sp + rimc[1] * rm;
        let b = t[2] * shade * refl + sp + rimc[2] * rm;
        data[o]     = Math.min(255, r * 255);
        data[o + 1] = Math.min(255, g * 255);
        data[o + 2] = Math.min(255, b * 255);
        data[o + 3] = a * 255;
      }
      ctx.putImageData(img, 0, 0);
    }

    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastVar = -999;
    function stepHue() {
      let d = ((targetHue - hue + 540) % 360) - 180;       // sab se chhota raasta
      hue += d * 0.12;
      if (Math.abs(hue - lastVar) > 1.5) { lastVar = hue; root.style.setProperty("--ah", String(Math.round(((hue % 360) + 360) % 360))); }
    }
    function onScroll() {
      targetHue = HUE_START + scrollY * HUE_PER_PX;
      ang += (scrollY - lastScroll) * 0.006;                // scroll karne par gend thodi aur ghoomti hai
      lastScroll = scrollY;
      if (reduce) { hue = targetHue; render(); }
    }
    function loop(t) {
      requestAnimationFrame(loop);
      if (t - last < 33) return;                            // ~30fps kaafi hai
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      ang += dt * 0.45;                                     // dheere dheere ghoomna
      stepHue();
      render();
    }
    setup();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { setup(); render(); });
    onScroll();
    if (reduce) render(); else requestAnimationFrame(loop);
  })();

  /* ---- 6. ORVANTA AI PAGE (full-screen overlay, isi file mein) ---- */
  const page = document.createElement("div");
  page.id = "oaiPage";
  page.setAttribute("role", "dialog");
  page.setAttribute("aria-label", "ORVANTA AI");
  page.innerHTML = `

<div class="aurora"><i></i><i></i><i></i></div>

<div class="app">
  <div class="side" id="oapside">
    <div class="brand">
      <svg viewBox="0 0 48 48"><defs><linearGradient id="oaplg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1ea"/><stop offset=".5" stop-color="#ff5fb0"/><stop offset="1" stop-color="#b266ff"/></linearGradient></defs><path d="M24 4c1.6 9.6 4.4 14.4 20 20-15.6 5.6-18.4 10.4-20 20-1.6-9.6-4.4-14.4-20-20C19.6 18.4 22.4 13.6 24 4z" fill="url(#oaplg)"/><circle cx="24" cy="24" r="4.2" fill="#fff"/></svg>
      <div><b>ORVANTA AI</b><small>BY ORVANTA</small></div>
    </div>
    <button class="newchat" id="oapnewChat">+ New chat</button>
    <div class="hist-t">RECENT</div>
    <div class="hist" id="oaphist"><p>	No conversations yet..</p></div>
    <button class="back" id="oapback" type="button">&larr; Back to ORVANTA</button>
  </div>

  <div class="main">
    <div class="top">
      <button class="menu" id="oapmenu" aria-label="Menu">&#9776;</button>
      <span class="model">
  <i></i>
  <span id="oapchatTitle">ORVANTA AI</span>
</span>
    </div>

    <div class="scroll" id="oapscroll">
      <div class="col" id="oapcol">
        
<div class="hero" id="oaphero">
  <div class="logo">
    <svg viewBox="0 0 48 48">
      <path d="M24 4c1.6 9.6 4.4 14.4 20 20-15.6 5.6-18.4 10.4-20 20-1.6-9.6-4.4-14.4-20-20C19.6 18.4 22.4 13.6 24 4z" fill="#fff"/>
    </svg>
  </div>

  <h1 id="oapWelcomeTitle">
    <span>Welcome to ORVANTA AI</span>
  </h1>

  <p>Your ideas, questions, and possibilities start here.</p>

  <div class="chips">
    <button class="chip">
      <b>LEARN &amp; EXPLORE</b>
      About Study Plan.
    </button>

    <button class="chip">
      <b>IDEAS &amp; CREATIVITY</b>
      Give me innovative ideas for a new project.
    </button>

    <button class="chip">
      <b>BUSINESS &amp; CAREER</b>
      Help me build a successful business plan.
    </button>

    <button class="chip">
      <b>TECH &amp; PROBLEM SOLVING</b>
      Help me understand and solve a complex problem.
    </button>
  </div>
</div>

        <div id="oapmsgs"></div>
      </div>
    </div>

    <form class="composer" id="oapform">
      <div class="box">
        
<button type="button" class="ib" id="oapimageMode" title="Generate image" aria-label="Toggle image generation">
  <svg viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>
</button>

        <textarea id="oapinput" rows="1" placeholder="Ask ORVANTA AI anything..."></textarea>
        <button type="button" class="ib" title="Voice (Coming soon)"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
        <button type="submit" class="ib send" id="oapsend" disabled title="Send"><svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
      </div>
      <div class="note">ORVANTA AI can make mistakes. Please verify important information.</div>
    </form>
  </div>
</div>


  `;
  document.body.appendChild(page);

  function openPage() {
    page.classList.add("is-open");
    document.body.classList.add("oap-lock");
    const t = document.getElementById("oapinput");
    if (t) setTimeout(function () { t.focus({ preventScroll: true }); }, 300);
  }
  function closePage() {
    page.classList.remove("is-open");
    document.body.classList.remove("oap-lock");
  }
  document.getElementById("oapback").addEventListener("click", closePage);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && page.classList.contains("is-open")) closePage(); });

  (function () {

/* =====================================================================
   API YAHAN JORNI HAI
   askOrvantaAI(text, history) ko apni API se badal dein.
   history = [{role:"user"|"assistant", content:"..."}, ...]
   Return: string (jawab ka text)
===================================================================== */

window.askOrvantaAI = async function(text, history) {
  try {
    const response = await fetch(window.ORV_AI + "/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        history: history
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "ORVANTA AI request failed.");
    }

    return data.reply;

  } catch (error) {
    console.error("ORVANTA AI Error:", error);

    return "Sorry, ORVANTA AI is temporarily unable to respond. Please check that the AI backend is running and try again.";
  }
};


const $ = id => document.getElementById("oap"+id);

const input = $("input"), send = $("send"), msgs = $("msgs"), hero = $("hero"), scroller = $("scroll");
const imageModeButton = $("imageMode");

let history = [], chats = [], busy = false;
let imageMode = false;

imageModeButton.addEventListener("click", () => {
  imageMode = !imageMode;

  imageModeButton.style.color = imageMode ? "#ffffff" : "";
  imageModeButton.style.background = imageMode
    ? "linear-gradient(135deg, #54d6cf, #a78bfa)"
    : "";
  imageModeButton.style.boxShadow = imageMode
    ? "0 0 18px rgba(84,214,207,.35)"
    : "";

  input.placeholder = imageMode
    ? "Describe the image you want ORVANTA AI to create..."
    : "Ask ORVANTA AI anything...";
});

const SPARK = '<svg viewBox="0 0 48 48"><path d="M24 4c1.6 9.6 4.4 14.4 20 20-15.6 5.6-18.4 10.4-20 20-1.6-9.6-4.4-14.4-20-20C19.6 18.4 22.4 13.6 24 4z" fill="#fff"/></svg>';

function addMsg(role, text) {
  const m = document.createElement("div");
  m.className = "msg " + (role === "user" ? "me" : "ai");
  if (role !== "user") { const a = document.createElement("div"); a.className = "av"; a.innerHTML = SPARK; m.appendChild(a); }
  const b = document.createElement("div"); b.className = "bub";
  if (text === null) b.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; else b.textContent = text;
  m.appendChild(b); msgs.appendChild(m);
  scroller.scrollTop = scroller.scrollHeight;
  return b;
}


async function submit(text) {
    text = text.trim();
  if (!text || busy) return;

  busy = true;
  send.disabled = true;

  // Wait until every selected file has finished reading
  await Promise.all(
    pendingFiles
      .map(file => file._readPromise)
      .filter(Boolean)
  );

  // Do not send if any attachment failed to load
  if (pendingFiles.some(file => !file.data)) {
    busy = false;
    send.disabled = !input.value.trim();
    alert("An attachment could not be read. Please remove it and attach it again.");
    return;
  }

  const attachedFiles = pendingFiles

  busy = true;
  hero.style.display = "none";

  if (!history.length) {
    chats.unshift(text);
    renderHist();
  }

  addMsg("user", text);
  history.push({ role: "user", content: text });

  input.value = "";
  resize();
  send.disabled = true;

  const bub = addMsg("assistant", null);

  try {
    if (generateImage) {
      const response = await fetch(window.ORV_AI + "/api/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt: text })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Image generation failed.");
      }

      if (!data.image) {
        throw new Error("No image was returned.");
      }

      const image = document.createElement("img");
      image.src = data.image;
      image.alt = text;
      image.style.cssText =
        "display:block;width:100%;max-width:520px;max-height:65vh;object-fit:contain;border-radius:16px;";

      const download = document.createElement("a");
      download.href = data.image;
      download.download = "ORVANTA-AI-" + Date.now() + ".jpg";
      download.textContent = "Download Image";
      download.style.cssText =
        "display:inline-block;margin-top:12px;color:#54d6cf;text-decoration:none;font-weight:600;";

      bub.replaceChildren(image, download);
      bub.style.maxWidth = "min(560px, 90%)";

      history.push({
        role: "assistant",
        content: "Image generated successfully."
      });

    } else {
      const reply = await window.askOrvantaAI(text, history);

      bub.textContent = reply;

      history.push({
        role: "assistant",
        content: reply
      });
    }

  } catch (error) {
    console.error("ORVANTA AI Error:", error);

    const errorMessage = generateImage
      ? "Image generation failed: " + error.message
      : "Sorry, ORVANTA AI could not respond. Please try again.";

    bub.textContent = errorMessage;
    history.push({ role: "assistant", content: errorMessage });
  }

  scroller.scrollTop = scroller.scrollHeight;
  busy = false;
  send.disabled = !input.value.trim();
}


function renderHist() {
  const h = $("hist"); h.replaceChildren();
  if (!chats.length) { h.innerHTML = "<p>No conversations yet.</p>"; return; }
  chats.forEach((c, i) => { const b = document.createElement("button"); b.textContent = c; if (!i) b.className = "on"; h.appendChild(b); });
}
function resize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 160) + "px"; }

input.addEventListener("input", () => { resize(); send.disabled = !input.value.trim(); });
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(input.value); } });
$("form").addEventListener("submit", e => { e.preventDefault(); submit(input.value); });
document.querySelectorAll("#oaiPage .chip").forEach(c => c.addEventListener("click", () => submit(c.lastChild.textContent)));
$("newChat").addEventListener("click", () => { history = []; msgs.replaceChildren(); hero.style.display = ""; $("side").classList.remove("show"); input.focus(); });
$("menu").addEventListener("click", () => $("side").classList.toggle("show"));
document.addEventListener("click", e => { if (!e.target.closest("#oapside,#oapmenu")) $("side").classList.remove("show"); });

  })();
})();
} catch (err) { console.warn("ORVANTA AI hub error:", err); }
/* ===== ORVANTA AI upgrade (script.js ke aakhir mein) ===== */
;(() => {
const page = document.getElementById("oaiPage");
if (!page) return console.warn("oaiPage nahi mila");
const API = window.ORV_AI;

const css = document.createElement("style");
css.textContent = `
#oaiPage *{box-sizing:border-box}
#oaiPage .app{height:100dvh;grid-template-rows:minmax(0,1fr)}
#oaiPage .main,#oaiPage .side{min-height:0}
#oaiPage .scroll{min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
#oaiPage .box{position:relative}
#oaiPage .plus{font-size:28px;line-height:1;transition:.25s}
#oaiPage .plus.on{transform:rotate(45deg)}
#oaiPage .menu2{position:absolute;left:0;bottom:calc(100% + 10px);width:240px;padding:8px;border-radius:22px;background:#24101e;border:1px solid var(--line);box-shadow:0 20px 50px #0008;display:none}
#oaiPage .menu2.open{display:block;animation:oap-rise .2s}
#oaiPage .menu2 button{display:flex;gap:12px;width:100%;padding:12px;border-radius:14px;text-align:left}
#oaiPage .menu2 button:hover,#oaiPage .menu2 .sel{background:#ffffff18}
#oaiPage .mode{align-self:center;font-size:12px;padding:6px 10px;border-radius:99px;background:#ffffff18;white-space:nowrap}
#oaiPage .bub:has(.gen),#oaiPage .bub:has(.pic){background:none;border:0;padding:0;box-shadow:none}
#oaiPage .msg:has(.gen),#oaiPage .msg:has(.pic){animation:none}
#oaiPage .gen{width:min(360px,75vw);aspect-ratio:1;border-radius:24px;position:relative;overflow:hidden;background:#f1eff1;isolation:isolate}
#oaiPage .gen:before,#oaiPage .gen:after{content:"";position:absolute;left:-50%;width:200%;height:45%;border-radius:50%;background:#fff;filter:blur(34px)}
#oaiPage .gen:before{top:25%;animation:gemA 3.2s ease-in-out infinite}
#oaiPage .gen:after{top:55%;opacity:.7;animation:gemB 4.3s ease-in-out infinite}
@keyframes gemA{0%{transform:translate(-55%,90%) rotate(-35deg);opacity:0}50%{opacity:1}100%{transform:translate(45%,-110%) rotate(-25deg);opacity:0}}
@keyframes gemB{0%,100%{transform:translate(25%,35%) rotate(40deg) scaleY(.6)}50%{transform:translate(-25%,-90%) rotate(-15deg) scaleY(1.3)}}
#oaiPage .pic{display:block;width:min(360px,75vw);height:auto;border-radius:24px;clip-path:inset(0 round 24px);animation:gemReveal 1.4s ease-out both}
@keyframes gemReveal{0%{filter:contrast(.05) brightness(1.9) blur(18px)}35%{filter:contrast(.35) brightness(1.7) blur(9px)}70%{filter:contrast(.85) brightness(1.2) blur(2px)}100%{filter:none}}
#oaiPage .dl{display:block;font-size:22px;padding:2px 10px}
#oaiPage .dl+a{display:none;color:var(--rose);padding:6px 10px}
#oaiPage .dl+a.open{display:inline-block}
#oaiPage pre{position:relative;overflow-x:auto;background:#0009;padding:38px 12px 12px;border-radius:14px;white-space:pre;font-size:13px}
#oaiPage pre button{position:absolute;top:8px;right:10px;font-size:12px}
#oaiPage .bub{min-width:0;overflow-wrap:anywhere}
#oaiPage .row{display:flex;gap:4px}
/* oper aur neeche narm fade, koi kinara nazar na aaye */
#oaiPage .scroll{-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 36px,#000 calc(100% - 48px),transparent 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 36px,#000 calc(100% - 48px),transparent 100%)}
#oaiPage .col{padding-top:36px;padding-bottom:48px}
#oaiPage .scroll{padding:0 22px}
#oaiPage .box{box-shadow:0 4px 24px rgba(0,0,0,.16)}
/* scrollbar: patli pink lakeer */
#oaiPage *{scrollbar-width:auto;scrollbar-color:auto}
#oaiPage ::-webkit-scrollbar{width:5px;height:5px}
#oaiPage ::-webkit-scrollbar-track,#oaiPage ::-webkit-scrollbar-corner{background:transparent}
#oaiPage ::-webkit-scrollbar-button{display:none;width:0;height:0}
#oaiPage ::-webkit-scrollbar-thumb{background:#ff4fa3;border-radius:99px}
#oaiPage ::-webkit-scrollbar-thumb:hover{background:#ff85c0}
@supports not selector(::-webkit-scrollbar){#oaiPage *{scrollbar-width:thin;scrollbar-color:#ff4fa3 transparent}}
@media (max-width:860px),(pointer:coarse){
 #oaiPage *{scrollbar-width:none}
 #oaiPage ::-webkit-scrollbar{display:none}
}
#oaiPage .row button:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
@media(max-width:860px){
 #oaiPage .main{padding:8px}
 #oaiPage .box{padding:5px;gap:2px;border-radius:26px}
 #oaiPage .box textarea{font-size:16px;padding:8px 4px;min-width:0;max-height:110px}
 #oaiPage .ib{flex-basis:36px;height:36px}
 #oaiPage .mic,#oaiPage .note{display:none}
 #oaiPage .bub{font-size:14.5px;padding:11px 14px}
 #oaiPage .av{display:none}
}`;
document.head.appendChild(css);

/* purane listeners hatane ke liye clone */
const fresh = id => { const o = document.getElementById(id), n = o.cloneNode(true); o.replaceWith(n); return n; };
const form = fresh("oapform"), newBtn = fresh("oapnewChat"), hero = fresh("oaphero");
const $ = id => document.getElementById("oap" + id);
const input = $("input"), send = $("send"), msgs = $("msgs"), scroller = $("scroll"), hist = $("hist");
const chatTitle = $("chatTitle");

/* ORVANTA AI — Personalized Welcome */

window.orvantaRefreshWelcome = function () {
  let profile = {};

  try {
    profile = JSON.parse(
      localStorage.getItem("orvUser") || "{}"
    );
  } catch (error) {
    profile = {};
  }

  const isLoggedIn = !!localStorage.getItem("orvToken");

  const name = isLoggedIn && typeof profile.name === "string"
    ? profile.name.trim()
    : "";

  const title = document.getElementById("oapWelcomeTitle");

  if (!title) return;

  title.replaceChildren();

  if (name) {
    title.appendChild(
      document.createTextNode("Hi, " + name + "! ")
    );
  }

  const brand = document.createElement("span");
  brand.textContent = "Welcome to ORVANTA AI";

  title.appendChild(brand);
};

/* Set welcome message immediately */
window.orvantaRefreshWelcome();

$("imageMode").remove();
form.querySelector('[title^="Voice"]').classList.add("mic");
const MODES = {
  image: ['<svg class="mi" viewBox="0 0 24 24"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01"/></svg>', "Generate image"],
  code: ['<svg class="mi" viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>', "Generate code"],
  search: ['<svg class="mi" viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>', "Web search"],
  deep: ['<svg class="mi" viewBox="0 0 24 24"><path d="M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4M11 8v6M8 11h6"/></svg>', "Deep search"]
};
let mode = null, busy = false, chats = [], current = null, pendingFile = null;
let pendingFiles = [];

const box = form.querySelector(".box");

box.insertAdjacentHTML("afterbegin", '<button type="button" class="ib plus" aria-label="Tools">+</button><div class="menu2">' +
  Object.entries(MODES).map(([k, v]) => `<button type="button" data-m="${k}"><span>${v[0]}</span>${v[1]}</button>`).join("") +
  '</div><button type="button" class="mode" hidden></button>');
const plus = box.querySelector(".plus"), menu = box.querySelector(".menu2"), chip = box.querySelector(".mode");
/* ORVANTA AI — FILE ATTACHMENT INPUT */
const picker = document.createElement("input");
picker.type = "file";
picker.hidden = true;
picker.accept = "*/*";
form.appendChild(picker);

/* Plus menu mein Attach a file option */
const fileOption = document.createElement("button");
fileOption.type = "button";
fileOption.dataset.action = "file";
fileOption.innerHTML =
  '<svg class="mi" viewBox="0 0 24 24"><path d="M20 11l-8 8a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8"/></svg><span>Attach a file</span>';

menu.appendChild(fileOption);
const toggle = open => { menu.classList.toggle("open", open); plus.classList.toggle("on", open); };
function setMode(m) {
  mode = m; chip.hidden = !m;
  chip.innerHTML = m ? MODES[m][0] + " ✕" : "";
  menu.querySelectorAll("button").forEach(b => b.classList.toggle("sel", b.dataset.m === m));
  toggle(false);
}
plus.onclick = () => toggle(!menu.classList.contains("open"));
menu.onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;

  if (b.dataset.action === "file") {
    toggle(false);
    picker.click();
    return;
  }

  if (b.dataset.m) {
    setMode(b.dataset.m);
  }
};
chip.onclick = () => setMode(null);
page.addEventListener("click", e => { if (!e.target.closest(".plus,.menu2")) toggle(false); });

/* baghair button dabaye order samajhna */
function detect(t) {
  if (/deep\s*(search|research)/i.test(t)) return "deep";
  if (/\b(code|html|css|javascript|python)\b/i.test(t)) return "code";
  const pic = /\b(image|imag|imge|img|images|picture|pic|pics|photo|foto|tasveer|tasvir|poster|wallpaper|logo|drawing|banner)\b/i.test(t);
  const make = /\b(bana\w*|bna\w*|bano|bno|banni|generate|create|make|draw|chahiye|chahie|dikhao|dikha)\b/i.test(t);
  const ask = /\b(kaise|kese|kaisay|how)\b/i.test(t);
  const site = /\bwebsite\b/i.test(t) && !/\b(logo|poster|wallpaper|banner)\b/i.test(t);
  if (site) return "code";
  if (pic && make && !ask) return "image";
  if (/web\s*search|search\s*(kar|ker|kr)|\b(latest|news|aaj ki|today)\b/i.test(t)) return "search";
  return null;
}

/* IndexedDB: browser ki local storage, badi images ke liye */
const dbp = new Promise((res, rej) => {
  const r = indexedDB.open("orvantaAI", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("chats", { keyPath: "id" });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function db(op, arg) {
    if (window.orvStore) return window.orvStore(op, arg);
  const d = await dbp;
  return new Promise((res, rej) => {
    const tx = d.transaction("chats", "readwrite"), q = tx.objectStore("chats")[op](arg);
    tx.oncomplete = () => res(q.result); tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
const save = c => chats.includes(c) && db("put", c).catch(e => console.warn("Save fail:", e));

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// ORVANTA AI: chat title ko short aur clean rakhna
function makeChatTitle(value) {
  const title = String(value || "").trim().replace(/\s+/g, " ");
  return title.length > 38
    ? title.slice(0, 35).trimEnd() + "..."
    : title;
}
function updateChatTitle(chat) {
  if (!chatTitle) return;

  const title = chat
    ? makeChatTitle(chat.title || "New chat")
    : "ORVANTA AI";

  chatTitle.textContent = title;
  chatTitle.title = chat ? (chat.title || "New chat") : "ORVANTA AI";
}
const format = t => t.split("```").map((p, i) => i % 2
  ? `<pre><button type="button" class="copy">Copy</button><code>${esc(p.replace(/^[\w+-]*\n/, ""))}</code></pre>`
  : esc(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#{1,4} (.+)$/gm, "<b>$1</b>")).join("");


function bubble(m) {
  const row = document.createElement("div");
  const b = document.createElement("div");

  row.className = "msg " + (m.role === "user" ? "me" : "ai");
  b.className = "bub";

  if (m.image) {
    b.innerHTML =
      '<img class="pic" alt="AI image"><button type="button" class="dl" aria-label="More">⋯</button><a>⬇ Download image</a>';

    b.querySelector("img").src = m.image;

    const a = b.querySelector("a");
    a.href = m.image;
    a.download = "ORVANTA-AI-" + Date.now() + ".jpg";

  } else {
    const files = Array.isArray(m.files)
      ? m.files
      : (m.file ? [m.file] : []);

    if (files.length) {
      const fileContainer = document.createElement("div");
      fileContainer.className = "oai-message-files";

      files.forEach(file => {
        const card = document.createElement("div");
        card.className = "oai-message-file";

        const iconBox = document.createElement("div");
        iconBox.className = "oai-file-icon";

        iconBox.textContent = file.type?.startsWith("image/")
          ? "▧"
          : file.type?.includes("pdf") ? "PDF"
          : file.type?.includes("zip") ? "ZIP"
          : "FILE";

        const info = document.createElement("div");
        info.className = "oai-file-info";

        const name = document.createElement("div");
        name.className = "oai-file-name";
        name.textContent = file.name;
        name.title = file.name;

        info.appendChild(name);
        card.append(iconBox, info);
        fileContainer.appendChild(card);
      });

      b.appendChild(fileContainer);
    }

    const message = document.createElement("div");
    message.innerHTML = format(m.text || "");
    b.appendChild(message);
  }

  row.appendChild(b);
  msgs.appendChild(row);

  return row;
}

const bottom = () => scroller.scrollTop = scroller.scrollHeight;
function show(c) {
  current = c;
updateChatTitle(c);
msgs.replaceChildren();
  hero.style.display = c ? "none" : "";
  c?.msgs.forEach(bubble);
  $("side").classList.remove("show"); renderHist(); bottom();
}
function renderHist() {
  hist.innerHTML = chats.length ? "" : "<p>No conversations yet.</p>";
  chats.forEach(c => {
    const row = document.createElement("div"); row.className = "row";
    row.innerHTML = '<button type="button"></button><button type="button" aria-label="Delete">🗑</button>';
    const [open, del] = row.children;
    open.textContent = c.title; if (c === current) open.className = "on";
    open.onclick = e => { e.stopPropagation(); show(c); };
    del.onclick = async e => {
      e.stopPropagation();
      if (!confirm("Are you sure you want to delete this conversation and its images!")) return;
      chats = chats.filter(x => x !== c); await db("delete", c.id);
      c === current ? show(null) : renderHist();
    };
    hist.appendChild(row);
  });
}

async function submit(text) {
  text = text.trim();
  if (!text || busy) return;

  const attachedFiles = pendingFiles
  .filter(file => file.data)
  .map(file => ({
    name: file.name,
    type: file.type || "application/octet-stream",
    data: file.data
  }));

const attachedFile = attachedFiles[0] || null;

const attachedImage = attachedFiles.find(file =>
  file.type.startsWith("image/")
);

const isImage = !!attachedImage;

  busy = true;
  send.disabled = true;

  const use = isImage
    ? (mode === "image" ? "chat" : mode || detect(text))
    : mode || detect(text);

  if (!current) {
    current = {
      id: Date.now(),
      title: makeChatTitle(text),
      msgs: []
    };
    chats.unshift(current);
    hero.style.display = "none";
    renderHist();
  }

  const chat = current;
  updateChatTitle(chat);

  const user = {
  role: "user",
  text: text,
  ...(attachedFile ? { file: attachedFile } : {}),
  ...(attachedFiles.length ? { files: attachedFiles } : {})
};

  chat.msgs.push(user);
  const mine = bubble(user);
  save(chat);

  clearPendingAttachments();

  input.value = "";
  input.style.height = "auto";

  const wait = bubble({ role: "assistant", text: "" });
  wait.firstChild.innerHTML = use === "image"
    ? '<div class="gen"></div>'
    : '<span class="dots"><i></i><i></i><i></i></span>';

  msgs.querySelectorAll(".msg").forEach(m => m.style.cssText = "");
  wait.style.alignItems = "flex-start";
  wait.style.minHeight = Math.max(
    0,
    scroller.clientHeight - mine.offsetHeight - 118
  ) + "px";

  scroller.scrollTop +=
    mine.getBoundingClientRect().top -
    scroller.getBoundingClientRect().top - 38;

  let reply;

  try {
    const history = chat.msgs
      .filter(m => !m.error)
      .slice(-20)
      .map(m => ({
        role: m.role,
        content: (m.text || "Image generated.").slice(0, 9000)
      }));

    
const aiAttachment = attachedFiles[0];

const payload = use === "image"
  ? { prompt: text.slice(0, 2000) }
  : {
      message: text,
      history,
      mode: use || "chat",

      ...(aiAttachment ? {
        file_name: aiAttachment.name,
        file_type: aiAttachment.type,
        file_data: aiAttachment.data
      } : {}),

      ...(attachedImage ? {
        image_data: attachedImage.data
      } : {})
    };


    const res = await fetch(
      API + (use === "image" ? "/api/image" : "/api/chat"),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : "Request failed"
      );
    }

    reply = use === "image"
      ? { role: "assistant", image: data.image }
      : { role: "assistant", text: data.reply };

  } catch (e) {
    reply = {
      role: "assistant",
      text: "Sorry, kaam nahi hua: " + e.message,
      error: true
    };
  }

  chat.msgs.push(reply);
  save(chat);

  if (current === chat) {
    wait.remove();
    bubble(reply).style.cssText = wait.style.cssText;
  }

  busy = false;
  send.disabled = !input.value.trim();
}

/* ===== IMAGE 3 DOTS MENU START ===== */
(() => {
  const page = msgs.closest("#oaiPage") || document.getElementById("oaiPage");
  const style = document.createElement("style");
  style.textContent = `
  #oaiPage .dl,#oaiPage .dl+a,#oaiPage .xcard:has(img)>a{display:none!important}
  #oaiPage .bub:has(.pic){position:relative;width:fit-content;overflow:visible}
  #oaiPage .pic,#oaiPage .xcard img{cursor:zoom-in}
  #oaiPage .xcard:has(img){flex-direction:row;align-items:flex-end;gap:4px}
  #oaiPage .xcard:has(img)>img{flex:1;min-width:0;width:auto}
  #oaiPage .orvdots{flex:none;width:30px;height:34px;border-radius:12px;color:#fff;font-size:22px;opacity:.7;transition:.2s}
  #oaiPage .orvdots:hover{opacity:1;background:rgba(255,255,255,.12)}
  #oaiPage .bub>.orvdots{position:absolute;left:calc(100% + 6px);bottom:0}
  #oaiPage .orvmenu{position:fixed;z-index:120;width:220px;display:flex;flex-direction:column;gap:2px;padding:8px;border-radius:20px;background:rgba(42,15,34,.96);border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px #000a;animation:orvpop .22s cubic-bezier(.2,.9,.3,1.2)}
  #oaiPage .orvmenu button{padding:11px 14px;border-radius:13px;text-align:left;color:#fff;font-size:14px}
  #oaiPage .orvmenu button:hover{background:rgba(255,255,255,.1)}
  #oaiPage .orvview{position:fixed;inset:0;z-index:110;background:rgba(10,2,8,.94);overflow:hidden;touch-action:none;animation:orvfade .25s}
  #oaiPage .orvview>img{position:absolute;inset:0;margin:auto;max-width:90%;max-height:84%;border-radius:14px;transition:transform .18s ease-out;cursor:grab;user-select:none;animation:orvpop .3s cubic-bezier(.2,.9,.3,1)}
  #oaiPage .orvbar{position:absolute;z-index:2;display:flex;gap:8px}
  #oaiPage .orvbar.top-right{top:14px;right:14px}
  #oaiPage .orvbar.bottom{bottom:18px;left:50%;transform:translateX(-50%)}
  #oaiPage .orvbar button{min-width:42px;height:42px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font-size:18px}
  #oaiPage .orvtoast{position:fixed;z-index:130;left:50%;bottom:80px;transform:translateX(-50%);padding:10px 18px;border-radius:999px;background:#fff;color:#2a0f22;font-size:14px;animation:orvfade .2s}
  @keyframes orvpop{from{opacity:0;transform:scale(.85)}}
  @keyframes orvfade{from{opacity:0}}`;
  document.head.appendChild(style);

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (tag === "button") n.type = "button";
    n.className = cls || ""; n.textContent = text || "";
    return n;
  };
  let menu = null, menuOwner = null, viewer = null;
  const closeMenu = () => { menu?.remove(); menu = menuOwner = null; };
  const closeViewer = () => { closeMenu(); viewer?.remove(); viewer = null; };

  function toast(text) {
    const t = make("div", "orvtoast", text);
    page.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  function download(src) {
    const a = make("a");
    a.href = src; a.download = "ORVANTA-AI-" + Date.now() + ".jpg";
    a.click();
  }

  /* clipboard sirf PNG leta hai, is liye pehle PNG banate hain */
  async function copy(src) {
    try {
      const png = (async () => {
        const img = new Image(); img.src = src; await img.decode();
        const c = make("canvas");
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext("2d").drawImage(img, 0, 0);
        return new Promise(done => c.toBlob(done, "image/png"));
      })();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      toast("Image copied");
    } catch (e) { toast("Could not copy this image"); }
  }

  async function remove(src) {
    if (!confirm("Delete this image permanently?")) return;
    for (const c of chats) {
      const i = c.msgs.findIndex(m => m.image === src || m.file?.data === src);
      if (i < 0) continue;
      const before = c.msgs.slice();
      if (c.msgs[i].image) c.msgs.splice(i, 1);
      else delete (c.msgs[i] = { ...c.msgs[i] }).file;
      try { await db("put", c); }
      catch (e) { c.msgs = before; return alert("Could not delete this image: " + e.message); }
      closeViewer();
      const inGallery = [...page.querySelectorAll(".xcard img")].filter(n => n.getAttribute("src") === src);
      inGallery.forEach(n => n.closest(".xcard").remove());
      if (inGallery.length) { if (current === c) show(c); }
      else page.querySelectorAll("img.pic").forEach(n => { if (n.getAttribute("src") === src) n.closest(".msg")?.remove(); });
      return;
    }
  }

  function openMenu(owner, src) {
    const again = menuOwner === owner;
    closeMenu();
    if (again) return;
    menuOwner = owner;
    menu = make("div", "orvmenu");
    [["⧉  Copy image", copy], ["⬇  Download the image", download], ["🗑  Delete the image", remove]].forEach(([text, run]) => {
      const b = make("button", "", text);
      b.onclick = e => { e.stopPropagation(); closeMenu(); run(src); };
      menu.appendChild(b);
    });
    page.appendChild(menu);
    const r = owner.getBoundingClientRect(), h = menu.offsetHeight;
    const below = r.bottom + h + 8 < innerHeight;
    menu.style.left = Math.max(8, Math.min(r.right - 220, innerWidth - 228)) + "px";
    menu.style.top = (below ? r.bottom + 6 : r.top - h - 6) + "px";
    menu.style.transformOrigin = below ? "top right" : "bottom right";
  }

  function openViewer(src) {
    closeViewer();
    viewer = make("div", "orvview");
    const img = make("img"), top = make("div", "orvbar top-right"), low = make("div", "orvbar bottom");
    img.src = src; img.draggable = false;
    let s = 1, x = 0, y = 0;
    const apply = () => {
      const mx = Math.max(0, (img.offsetWidth * s - innerWidth) / 2), my = Math.max(0, (img.offsetHeight * s - innerHeight) / 2);
      x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
      img.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    };
    /* (px,py) = screen ke center se woh jagah jahan zoom karna hai */
    const zoom = (next, px = 0, py = 0) => {
      next = Math.max(1, Math.min(6, next));
      x = px - (px - x) * next / s; y = py - (py - y) * next / s; s = next;
      apply();
    };
    const point = e => [e.clientX - innerWidth / 2, e.clientY - innerHeight / 2];

    const dots = make("button", "", "⋮"), shut = make("button", "", "✕");
    dots.onclick = e => { e.stopPropagation(); openMenu(dots, src); };
    shut.onclick = closeViewer;
    top.append(dots, shut);
    [["−", () => zoom(s / 1.4)], ["Reset", () => zoom(1)], ["+", () => zoom(s * 1.4)]].forEach(([text, run]) => {
      const b = make("button", "", text); b.onclick = run; low.appendChild(b);
    });

    viewer.addEventListener("wheel", e => { e.preventDefault(); zoom(s * Math.exp(-e.deltaY * 0.0015), ...point(e)); }, { passive: false });
    img.addEventListener("dblclick", e => zoom(s > 1 ? 1 : 2.5, ...point(e)));

    const fingers = new Map();
    let gap = 0;
    img.addEventListener("pointerdown", e => { img.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e); img.style.transition = "none"; });
    img.addEventListener("pointermove", e => {
      const old = fingers.get(e.pointerId);
      if (!old) return;
      fingers.set(e.pointerId, e);
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (gap) zoom(s * d / gap, (a.clientX + b.clientX - innerWidth) / 2, (a.clientY + b.clientY - innerHeight) / 2);
        gap = d;
      } else { x += e.clientX - old.clientX; y += e.clientY - old.clientY; apply(); }
    });
    const lift = e => { fingers.delete(e.pointerId); gap = 0; if (!fingers.size) img.style.transition = ""; };
    img.addEventListener("pointerup", lift);
    img.addEventListener("pointercancel", lift);
    viewer.addEventListener("click", e => { if (e.target === viewer) closeViewer(); });

    viewer.append(img, top, low);
    page.appendChild(viewer);
  }

  function addDots() {
    page.querySelectorAll("img.pic, .xcard img").forEach(img => {
      const holder = img.closest(".xcard, .bub");
      if (!holder || holder.querySelector(".orvdots")) return;
      const dots = make("button", "orvdots", "⋮");
      dots.onclick = e => {
        e.stopPropagation();
        openMenu(dots, holder.querySelector("img").getAttribute("src"));
      };
      holder.appendChild(dots);
    });
  }

  /* image dabane par viewer (gallery ka purana "Open conversation" click rok kar) */
  page.addEventListener("click", e => {
    if (!e.target.closest(".orvmenu") && e.target !== menuOwner) closeMenu();
    if (e.target.matches("img.pic, .xcard img")) { e.stopPropagation(); openViewer(e.target.getAttribute("src")); }
  }, true);
  page.addEventListener("scroll", closeMenu, true);
  addEventListener("keydown", e => {
    if (e.key !== "Escape" || (!menu && !viewer)) return;
    e.stopPropagation();
    if (menu) closeMenu(); else closeViewer();
  }, true);

  new MutationObserver(addDots).observe(page, { childList: true, subtree: true });
  addDots();
})();
/* ===== IMAGE 3 DOTS MENU END ===== */
msgs.addEventListener("click", e => {
  if (e.target.matches(".dl")) e.target.nextElementSibling.classList.toggle("open");
  if (e.target.matches(".copy")) navigator.clipboard.writeText(e.target.nextElementSibling.textContent).then(() => e.target.textContent = "Copied");
});
input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 160) + "px"; send.disabled = busy || !input.value.trim(); });
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) { e.preventDefault(); submit(input.value); } });
form.addEventListener("submit", e => { e.preventDefault(); submit(input.value); });
hero.querySelectorAll(".chip").forEach(c => c.onclick = () => submit(c.lastChild.textContent));
newBtn.onclick = () => { setMode(null); show(null); };
/* ===== SIDEBAR PAGES START ===== */
{
  const side = $("side"), main = page.querySelector(".main");
  const css = document.createElement("style");
  css.textContent = `
  #oaiPage .side{overflow-y:auto}
  #oaiPage .hist{flex:1 1 0;min-height:110px;overflow-y:auto;overscroll-behavior:contain;padding:22px 0 18px;border-radius:22px;-webkit-mask-image:linear-gradient(transparent,#000 30px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(transparent,#000 30px,#000 calc(100% - 24px),transparent)}
  #oaiPage .hist-t{margin-bottom:-14px;padding-top:14px;position:relative}
  #oaiPage .hist-t:before{content:"";position:absolute;top:0;left:6px;right:6px;height:2px;border-radius:99px;background:linear-gradient(90deg,transparent,rgba(255,120,190,.55),transparent)}
  #oaiPage .mi{width:19px;height:19px;flex:0 0 19px;fill:none;stroke:var(--rose);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #oaiPage .menu2 button{align-items:center}
  #oaiPage .mode .mi{width:15px;height:15px;vertical-align:-3px}
  #oaiPage .newchat,#oaiPage .xnav,#oaiPage .hist-t,#oaiPage .back{flex:0 0 auto}
  #oaiPage .xnav{display:flex;flex-direction:column;gap:2px}
  #oaiPage .xnav button{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:12px;font-size:14px;text-align:left}
  #oaiPage .xnav button:hover,#oaiPage .xnav button.on{background:rgba(255,255,255,.1)}
  #oaiPage .xnav svg{width:19px;height:19px;fill:none;stroke:var(--rose);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #oaiPage .main{position:relative}
  #oaiPage .xp{position:absolute;inset:0;z-index:10;overflow:auto;padding:20px 24px;background:#1a0712}
  #oaiPage .xp[hidden]{display:none}
  #oaiPage .xp header{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;font:700 22px "Space Grotesk",sans-serif}
  #oaiPage .xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
  #oaiPage .xcard{display:flex;flex-direction:column;gap:8px;padding:8px;border-radius:16px;background:rgba(255,255,255,.07);min-width:0}
  #oaiPage .xcard img,#oaiPage .xcard video{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:pointer}
  #oaiPage .xcard a{color:var(--rose);font-size:13px;overflow-wrap:anywhere}
  #oaiPage .xrow{display:block;width:100%;text-align:left;padding:13px 16px;margin-bottom:8px;border-radius:14px;background:rgba(255,255,255,.07)}
  #oaiPage .xrow small{display:block;color:var(--muted);margin-top:4px}
  #oaiPage .userfile{display:block;max-width:240px;border-radius:14px;margin-bottom:6px}
  `;
  document.head.appendChild(css);

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const NAV = [
    ["new", "New chat", "M12 4H5v15h15v-7M10 14l1-3 8-8 2 2-8 8z"],
    ["images", "Images", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01"],
    ["library", "Library", "M5 4v16M10 4v16M14 5l5 15"],
    ["files", "Plugins", "M20 11l-8 8a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8"],
    ["deep", "Deep search", "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4"]
  ];

  const nav = el("nav", "xnav"), view = el("div", "xp");
  view.hidden = true;
  main.appendChild(view);
  side.insertBefore(nav, side.querySelector(".hist-t"));

  const close = () => {
    view.hidden = true;
    view.replaceChildren();
    nav.querySelectorAll("button").forEach(b => b.classList.remove("on"));
  };
  const openChat = c => { close(); show(c); };

  /* image / video / file ka card */
  const card = (src, type, name, chat) => {
    const box = el("div", "xcard");
    if (/^(image|video)\//.test(type)) {
      const m = el(type.startsWith("image") ? "img" : "video");
      m.src = src;
      m.title = "Open conversation";
      m.onclick = () => openChat(chat);
      box.appendChild(m);
    }
    const a = el("a", "", "⬇ " + name);
    a.href = src; a.download = name;
    box.appendChild(a);
    return box;
  };
  const row = (title, sub, chat) => {
    const b = el("button", "xrow", title);
    b.type = "button";
    if (sub) b.appendChild(el("small", "", sub));
    b.onclick = () => openChat(chat);
    return b;
  };

  function open(key, title) {
    close();
    side.classList.remove("show");
    nav.querySelector(`[data-k="${key}"]`).classList.add("on");
    const head = el("header", "", title), x = el("button", "", "✕");
    x.type = "button"; x.onclick = close;
    head.appendChild(x);
    const grid = el("div", key === "images" || key === "files" ? "xgrid" : "");
    view.append(head, grid);

    chats.forEach(c => {
      if (key === "library") grid.appendChild(row(c.title, c.msgs.length + " messages", c));
      c.msgs.forEach((m, i) => {
        const f = m.file;
        if (key === "images") {
          if (m.image) grid.appendChild(card(m.image, "image/jpeg", "ORVANTA-" + c.id + "-" + i + ".jpg", c));
          else if (f?.type.startsWith("image/")) grid.appendChild(card(f.data, f.type, f.name, c));
        }
        if (key === "files" && f) grid.appendChild(card(f.data, f.type, f.name, c));
        if (key === "deep" && m.role === "user" && !f) {
          const answer = c.msgs[i + 1];
          if (m.deep || /deep|detail|tafs/i.test(m.text) || (answer?.text?.length > 1200))
            grid.appendChild(row(m.text, (answer?.text || "").slice(0, 140), c));
        }
      });
    });
    if (!grid.children.length) grid.textContent = "Nothing here yet.";
    view.hidden = false;
  }

  NAV.forEach(([key, title, d]) => {
    const b = el("button");
    b.type = "button"; b.dataset.k = key;
    b.innerHTML = icon(d) + "<span>" + title + "</span>";
    b.onclick = () => key === "new" ? newBtn.click() : open(key, title);
    nav.appendChild(b);
  });
  newBtn.addEventListener("click", () => { close(); side.classList.remove("show"); });
  hist.addEventListener("click", close, true);


picker.onchange = () => {
  const file = picker.files[0];
  picker.value = "";

  if (!file) return;

  if (file.size > 8 * 1024 * 1024) {
    return alert("Please choose a file smaller than 8 MB.");
  }

  const reader = new FileReader();

  reader.onload = () => {
    pendingFile = {
      name: file.name,
      type: file.type || "application/octet-stream",
      data: reader.result
    };

    alert("File attached. Enter your message and press Send.");
  };

  reader.readAsDataURL(file);
};

/* ORVANTA AI — PROFESSIONAL MULTI-FILE ATTACHMENTS */

let pendingFiles = [];

const attachmentPreview = el("div", "oai-attachment-preview");
const attachmentList = el("div", "oai-attachment-list");

attachmentPreview.hidden = true;
attachmentPreview.appendChild(attachmentList);

/* Preview ko composer ke andar rakhna */
box.insertBefore(attachmentPreview, input);

function renderAttachmentPreview() {
  attachmentList.replaceChildren();

  attachmentPreview.hidden = pendingFiles.length === 0;

  pendingFiles.forEach((file, index) => {
    const card = el("div", "oai-file-card");
    const iconBox = el("div", "oai-file-icon");
    const info = el("div", "oai-file-info");
    const name = el("div", "oai-file-name");
    const remove = el("button", "oai-file-remove", "×");

    const type = file.type || "";

    iconBox.textContent = type.startsWith("image/")
      ? "▧"
      : type.includes("pdf") ? "PDF"
      : type.includes("zip") ? "ZIP"
      : "FILE";

    name.textContent = file.name;
    name.title = file.name;

    info.appendChild(name);
    remove.type = "button";
    remove.title = "Remove attachment";

    remove.onclick = () => {
      pendingFiles.splice(index, 1);
      renderAttachmentPreview();
    };

    card.append(iconBox, info, remove);
    attachmentList.appendChild(card);
  });
}

/* Multiple file selection */
picker.multiple = true;
picker.accept = "*/*";

picker.onchange = () => {
  const selected = Array.from(picker.files);
  picker.value = "";

  selected.forEach(file => {
    if (file.size > 20 * 1024 * 1024) {
      alert(file.name + " exceeds the 20 MB file limit.");
      return;
    }

    if (pendingFiles.some(f =>
      f.name === file.name &&
      f.size === file.size &&
      f.lastModified === file.lastModified
    )) return;

    pendingFiles.push(file);
  });

  const readers = selected.filter(file =>
    pendingFiles.includes(file) &&
    !pendingFiles.find(f => f.name === file.name && f.data)
  );

   readers.forEach(file => {
    const reader = new FileReader();

    file._readPromise = new Promise(resolve => {
      reader.onload = () => {
        const target = pendingFiles.find(f =>
          f.name === file.name &&
          f.size === file.size &&
          f.lastModified === file.lastModified
        );

        if (target) {
          target.data = reader.result;
          renderAttachmentPreview();
        }

        resolve();
      };

      reader.onerror = () => resolve();
    });

    reader.readAsDataURL(file);
  });

  renderAttachmentPreview();
};

/* Remove all pending files after successful selection/send reset */
function clearPendingAttachments() {
  pendingFiles = [];
  picker.value = "";
  renderAttachmentPreview();
}

/* Attachment styling */
const attachmentCSS = document.createElement("style");

attachmentCSS.textContent = `
  #oaiPage .box {
    flex-wrap: wrap;
  }

  #oaiPage .oai-attachment-preview {
    flex: 0 0 100%;
    width: 100%;
    min-width: 0;
    order: -1;
    padding: 7px 5px 10px;
    overflow: hidden;
  }

  #oaiPage .oai-attachment-preview[hidden] {
    display: none !important;
  }

  #oaiPage .oai-attachment-list {
    display: flex;
    flex-wrap: nowrap;
    gap: 9px;
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 3px 3px 8px;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,.3) transparent;
  }

  #oaiPage .oai-file-card {
    position: relative;
    flex: 0 0 112px;
    width: 112px;
    height: 76px;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px;
    border-radius: 13px;
    background: rgba(160,75,155,.17);
    border: 1px solid rgba(255,255,255,.13);
    min-width: 0;
  }

  #oaiPage .oai-file-icon {
    flex: 0 0 30px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: rgba(231,83,183,.2);
    color: #ff9bdc;
    font-size: 10px;
    font-weight: 800;
  }

  #oaiPage .oai-file-info {
    min-width: 0;
    flex: 1;
  }

  #oaiPage .oai-file-name {
    color: #fff;
    font-size: 10px;
    line-height: 1.4;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow-wrap: anywhere;
  }

  #oaiPage .oai-file-remove {
    position: absolute;
    top: 3px;
    right: 4px;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    background: rgba(0,0,0,.45);
    color: #fff;
    border: 0;
    font-size: 13px;
    cursor: pointer;
  }

  #oaiPage .box > textarea {
    flex: 1 1 120px;
    min-width: 0;
  }

  #oaiPage .oai-message-files {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 9px;
  }

  #oaiPage .oai-message-file {
    width: 175px;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px;
    border-radius: 12px;
    background: rgba(35,12,39,.24);
    border: 1px solid rgba(255,255,255,.18);
  }

  #oaiPage .oai-message-file .oai-file-icon {
    flex-shrink: 0;
  }

  #oaiPage .oai-message-file .oai-file-name {
    color: #fff;
    font-size: 11px;
  }

  #oaiPage .msg.me .bub {
    max-width: 90%;
  }
`;

document.head.appendChild(attachmentCSS);

  /* deep search wale sawal yaad rakhna */
  const oldSubmit = submit;
  submit = text => {
    const deep = !busy && (mode || detect(text.trim())) === "deep";
    const done = oldSubmit(text);
    if (deep && current) {
      const last = [...current.msgs].reverse().find(m => m.role === "user");
      if (last) { last.deep = true; save(current); }
    }
    return done;
  };
}
/* ===== SIDEBAR PAGES END ===== */
/* ===== MENU BAND / KHOLNA START ===== */
{
  const app = page.querySelector(".app"), side = $("side"), brand = side.querySelector(".brand");
  const css = document.createElement("style");
  css.textContent = `
  #oaiPage .rail,#oaiPage .shut{display:none}
  @media (min-width:861px){
    #oaiPage .app{transition:grid-template-columns .32s cubic-bezier(.2,.8,.2,1)}
    #oaiPage .app.mini{grid-template-columns:68px 1fr}
    #oaiPage .side{min-width:0;overflow-x:hidden}
    #oaiPage .shut{display:grid;margin-left:auto}
    #oaiPage .app.mini .side{margin:0;padding:14px 0;border-radius:0;align-items:center}
    #oaiPage .app.mini .side>:not(.rail){display:none}
    #oaiPage .app.mini .rail{display:flex;flex-direction:column;align-items:center;gap:8px;animation:xfade .35s ease}
    #oaiPage .app:not(.mini) .side>*{animation:xfade .35s ease}
  }
  @keyframes xfade{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
  #oaiPage .rb,#oaiPage .shut{width:40px;height:40px;flex:0 0 40px;border-radius:12px;place-items:center;transition:background .2s}
  #oaiPage .rb{display:grid;position:relative}
  #oaiPage .rb:hover,#oaiPage .shut:hover{background:rgba(255,255,255,.1)}
  #oaiPage .rb svg,#oaiPage .shut svg{width:21px;height:21px;fill:none;stroke:var(--rose);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:none}
  #oaiPage .logo-btn{margin-bottom:10px}
  #oaiPage .logo-btn>svg{position:absolute;transition:opacity .2s,transform .2s}
  #oaiPage .logo-btn>svg:first-child{width:30px;height:30px;fill:initial;stroke:none;filter:drop-shadow(0 0 10px rgba(255,79,163,.8))}
  #oaiPage .logo-btn>svg:last-child{opacity:0;transform:scale(.7)}
  #oaiPage .logo-btn:hover>svg:first-child{opacity:0;transform:scale(.7)}
  #oaiPage .logo-btn:hover>svg:last-child{opacity:1;transform:none}
  `;
  document.head.appendChild(css);

  const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const PANEL = "M6 4h12a3 3 0 013 3v10a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3zM9 4v16";
  const button = (cls, title, html, onClick) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.title = title;
    b.setAttribute("aria-label", title);
    b.innerHTML = html; b.onclick = onClick;
    return b;
  };
  const setMini = on => {
    app.classList.toggle("mini", on);
    try { localStorage.setItem("oaiMini", on ? "1" : "0"); } catch (e) {}
  };

  brand.appendChild(button("shut", "Collapse menu", svg(PANEL), () => setMini(true)));

  const rail = document.createElement("div");
  rail.className = "rail";
  const logo = brand.querySelector("svg");
  rail.appendChild(button("rb logo-btn", "Expand menu", (logo ? logo.outerHTML.replaceAll("oaplg", "oaprail") : "<svg></svg>") + svg(PANEL), () => setMini(false)));
  const go = key => () => side.querySelector(`.xnav [data-k="${key}"]`)?.click();
  [["new", "New chat", "M12 4H5v15h15v-7M10 14l1-3 8-8 2 2-8 8z"],
   ["images", "Images", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01"],
   ["library", "Library", "M5 4v16M10 4v16M14 5l5 15"]
  ].forEach(([key, title, d]) => rail.appendChild(button("rb", title, svg(d), go(key))));
  side.appendChild(rail);

  try { setMini(localStorage.getItem("oaiMini") === "1"); } catch (e) {}
}
/* ===== MENU BAND / KHOLNA END ===== */
db("getAll").then(all => { chats = [...chats, ...all.reverse().filter(c => !chats.some(x => x.id === c.id))]; renderHist(); });
})();
/* ===== ORVANTA ANIMATION START ===== */
;(() => {
  /* ---------- YAHAN SE APNI MARZI SE BADLO ---------- */
  const SET = {
    bg: "#fbd5e7",          // box ka rang (pink chahiye to "#fbd5e7")
    light: "219,39,119",   // lehrati roshni (pink box mein "219,39,119")
    speed: 1,               // 2 = tez, 0.5 = ahista
    revealTime: 900,        // image khulne ka waqt (1000 = 1 second)
    size: "min(480px,85vw)" // box ki chaurai
  };
  /* -------------------------------------------------- */

  const css = document.createElement("style");
  css.textContent = `
  #oaiPage .gen.ogx{width:${SET.size};position:relative;overflow:hidden;border-radius:32px;background:${SET.bg}}
  #oaiPage .gen.ogx:before, #oaiPage .gen.ogx:after{content:none}
  #oaiPage .ogx canvas{position:absolute;inset:0;width:100%;height:100%;filter:blur(9px);transform:scale(1.2);pointer-events:none}
  #oaiPage .ogx-wrap{width:${SET.size};position:relative;overflow:hidden;border-radius:32px}
  #oaiPage .ogx-wrap .pic{width:100%;height:100%;object-fit:cover;border-radius:32px;clip-path:none;animation:none}
  #oaiPage .ogx-wrap canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #oaiPage .bub:has(.ogx), #oaiPage .bub:has(.ogx-wrap){max-width:100%}
  `;
  document.head.appendChild(css);

  const makeCanvas = (box, n) => {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    box.appendChild(c);
    return c;
  };

  /* 1) LOADING: pehle tirchi chamak, phir ghoomti lehrati roshni */
  function loading(box) {
    box.classList.add("ogx");
    const W = 120, g = makeCanvas(box, W).getContext("2d");
    const light = a => `rgba(${SET.light},${a})`;
    let start, seen = false;

    const draw = now => {
      if (box.isConnected) seen = true;
      else if (seen) return;
      start ??= now;
      const t = ((now - start) / 1000) * SET.speed;

      g.clearRect(0, 0, W, W);
      g.save();
      g.beginPath();
      if (g.roundRect) g.roundRect(4, 4, W - 8, W - 8, 18);
      else g.rect(4, 4, W - 8, W - 8);
      g.clip();
      g.fillStyle = SET.bg;
      g.fillRect(0, 0, W, W);

      // pehle 1.6 second: tirchi chamak
      const first = Math.max(0, Math.min(1, (1.9 - t) / 0.3));
      if (first) {
        const x = -W + (t / 1.6) * W * 2.2;
        const f = g.createLinearGradient(x, 0, x + W, W * 0.5);
        f.addColorStop(0, light(0));
        f.addColorStop(0.5, light(0.9 * first));
        f.addColorStop(1, light(0));
        g.fillStyle = f;
        g.fillRect(0, 0, W, W);
      }

      // phir lehrati patti jo ghoomti aur khisakti hai
      const show = Math.max(0, Math.min(1, (t - 1.4) / 0.6));
      if (show) {
        const a = -0.7 + t * 1.25, off = Math.sin(t * 1.9) * 0.33;
        const dx = Math.cos(a), dy = Math.sin(a);
        g.beginPath();
        for (let i = 0; i <= 24; i++) {
          const s = (i / 24 - 0.5) * 1.7;
          const o = off + Math.sin(s * 7 + t * 2.6) * 0.06;
          const px = (0.5 + dx * s - dy * o) * W, py = (0.5 + dy * s + dx * o) * W;
          i ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.lineCap = g.lineJoin = "round";
        for (const [width, alpha] of [[0.38, 0.25], [0.28, 0.4], [0.17, 0.75]]) {
          g.lineWidth = width * W;
          g.strokeStyle = light(alpha * show);
          g.stroke();
        }
      }
      g.restore();
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* 2) REVEAL: image beech se bahar ki taraf chamak ke sath khulti hai */
  async function reveal(img) {
    const wrap = document.createElement("div");
    wrap.className = "ogx-wrap";
    wrap.style.aspectRatio = "1 / 1";
    img.replaceWith(wrap);
    wrap.appendChild(img);
    img.style.opacity = 0;
    try { await img.decode(); } catch (e) {}
    if (img.naturalWidth) wrap.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;

    const N = 200, c = makeCanvas(wrap, N), g = c.getContext("2d");
    const mask = v => { img.style.maskImage = img.style.webkitMaskImage = v; };
    wrap.style.background = SET.bg;
    img.animate([
      { transform: "scale(1.08)", filter: "brightness(1.7) saturate(.6)" },
      { transform: "scale(1)", filter: "none" }
    ], { duration: SET.revealTime * 1.8, easing: "cubic-bezier(.2,.7,.2,1)" });

    let start;
    const draw = now => {
      start ??= now;
      const p = Math.min(1, (now - start) / SET.revealTime);
      const r = 8 + (1 - Math.pow(1 - p, 2)) * 125;   // khulne wala daira (%)
      mask(`radial-gradient(circle farthest-corner at 50% 52%, #000 ${r - 25}%, transparent ${r}%)`);
      img.style.opacity = Math.min(1, p * 4);

      // daire ke kinare par chamak aur nuqte
      g.clearRect(0, 0, N, N);
      const R = (r / 100) * N * 0.71, cx = N / 2, cy = N * 0.52;
      const f = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, R);
      f.addColorStop(0, "rgba(255,255,255,0)");
      f.addColorStop(0.65, `rgba(255,255,255,${0.55 * (1 - p)})`);
      f.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = f;
      g.fillRect(0, 0, N, N);
      g.fillStyle = `rgba(255,255,255,${0.9 * (1 - p)})`;
      for (let x = 2; x < N; x += 5)
        for (let y = 2; y < N; y += 5)
          if (Math.abs(Math.hypot(x - cx, y - cy) - R * 0.8) < 14) g.fillRect(x, y, 1, 1);

      if (p < 1 && wrap.isConnected) return requestAnimationFrame(draw);
      mask("");
      img.style.opacity = "";
      wrap.style.background = "";
      c.remove();
    };
    requestAnimationFrame(draw);
  }

  /* 3) Loading box aaye to animation, nayi image aaye to reveal */
  const find = (nodes, sel) => [...nodes].flatMap(n =>
    n.nodeType !== 1 ? [] : n.matches(sel) ? [n] : [...n.querySelectorAll(sel)]);

  const page = document.getElementById("oaiPage");
  if (!page) return console.warn("orvanta-gen-animation: oaiPage nahi mila");

  new MutationObserver(list => {
    const added = list.flatMap(m => [...m.addedNodes]);
    const removed = list.flatMap(m => [...m.removedNodes]);
    find(added, ".gen:not(.ogx)").forEach(loading);
    if (find(removed, ".gen").length) {
      const img = find(added, "img.pic").pop();
      if (img && !img.closest(".ogx-wrap")) reveal(img);
    }
  }).observe(page, { childList: true, subtree: true });
})();
/* ===== ORVANTA ANIMATION END ===== */