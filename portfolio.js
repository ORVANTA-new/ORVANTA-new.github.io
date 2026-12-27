document.addEventListener("DOMContentLoaded", () => {
  const shortGrid = document.getElementById("shortVideos");
  const longGrid = document.getElementById("longVideos");
  const status = document.getElementById("portfolioStatus");
  const graphicGrid = document.getElementById("graphicDesignGrid");
const graphicStatus = document.getElementById("graphicDesignStatus");
  /* =====================================================
     ORVANTA — GRAPHIC DESIGN LAYOUT SWITCHER
  ===================================================== */

  const gdViewControl = document.getElementById("gdViewControl");
  const gdViewToggle = document.getElementById("gdViewToggle");
  const gdViewMenu = document.getElementById("gdViewMenu");

  const gdViewButtons = gdViewMenu
    ? gdViewMenu.querySelectorAll("[data-gd-view]")
    : [];

  function setGraphicView(view) {
    if (!graphicGrid) return;

    graphicGrid.classList.remove(
      "view-landscape",
      "view-grid-2",
      "view-grid-3",
      "view-list"
    );

    graphicGrid.classList.add(`view-${view}`);

    gdViewButtons.forEach(button => {
      const active = button.dataset.gdView === view;

      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (gdViewMenu) gdViewMenu.hidden = true;

    gdViewToggle?.setAttribute("aria-expanded", "false");
  }

  gdViewToggle?.addEventListener("click", event => {
    event.stopPropagation();

    const isOpen = gdViewMenu.hidden;

    gdViewMenu.hidden = !isOpen;
    gdViewToggle.setAttribute("aria-expanded", String(isOpen));
  });

  gdViewButtons.forEach(button => {
    button.addEventListener("click", () => {
      setGraphicView(button.dataset.gdView);
    });
  });

  document.addEventListener("click", event => {
    if (
      gdViewControl &&
      !gdViewControl.contains(event.target)
    ) {
      if (gdViewMenu) gdViewMenu.hidden = true;

      gdViewToggle?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && gdViewMenu && !gdViewMenu.hidden) {
      gdViewMenu.hidden = true;
      gdViewToggle?.setAttribute("aria-expanded", "false");
    }
  });

  // Existing three-column layout remains the default.
  setGraphicView("grid-3");
  const viewer = document.getElementById("videoViewer");
  const player = document.getElementById("portfolioPlayer");
  const shortVideoWrap = document.querySelector(".viewer-video-wrap");
  const landscapeViewerContent = document.getElementById("landscapeViewerContent");
  const landscapeVideoWrap = document.getElementById("landscapeVideoWrap");
  const landscapeViewerTitle = document.getElementById("landscapeViewerTitle");
  const landscapeShortDescription = document.getElementById("landscapeShortDescription");
  const landscapeShowMore = document.getElementById("landscapeShowMore");
  const landscapeFullDetails = document.getElementById("landscapeFullDetails");
  const landscapeFullDescription = document.getElementById("landscapeFullDescription");
  const landscapeExtraDetails = document.getElementById("landscapeExtraDetails");
  const closeViewer = document.getElementById("closeVideoViewer");
  const viewerTitle = document.getElementById("viewerTitle");
  const viewerDescription = document.getElementById("viewerDescription");
  const viewerShortDescription = document.getElementById("viewerShortDescription");
const viewerDetailsTitle = document.getElementById("viewerDetailsTitle");
const viewerDetailsShortDescription =
  document.getElementById("viewerDetailsShortDescription");
const viewerDetailsPanel = document.getElementById("viewerDetailsPanel");
const toggleViewerDetails = document.getElementById("toggleViewerDetails");
const closeViewerDetails = document.getElementById("closeViewerDetails");
  const toggleDescription = document.getElementById("toggleViewerDescription");
  

  /* =====================================================
     ORVANTA — PREMIUM VIDEO LOADING SYSTEM
  ===================================================== */

  let portfolioVideoLoader = null;

  function showPortfolioVideoLoader(message = "LOADING VIDEO") {
    if (!player?.parentElement) return;

    const wrapper = player.parentElement;
    wrapper.classList.add("portfolio-video-loading-wrap");

    if (!portfolioVideoLoader || portfolioVideoLoader.parentElement !== wrapper) {
      portfolioVideoLoader?.remove();

      portfolioVideoLoader = document.createElement("div");
      portfolioVideoLoader.className = "portfolio-video-loading";

      portfolioVideoLoader.innerHTML = `
        <div class="portfolio-loader-ring">
          <div class="portfolio-loader-core">
            <span>O</span>
          </div>
        </div>
        <div class="portfolio-loader-text">${message}</div>
        <div class="portfolio-loader-subtext">ORVANTA / MEDIA ENGINE</div>
      `;

      wrapper.appendChild(portfolioVideoLoader);
    }

    const text = portfolioVideoLoader.querySelector(
      ".portfolio-loader-text"
    );

    if (text) text.textContent = message;

    portfolioVideoLoader.classList.remove("is-hidden");
  }

  function hidePortfolioVideoLoader() {
    portfolioVideoLoader?.classList.add("is-hidden");
  }

  player?.addEventListener("loadstart", () => {
    showPortfolioVideoLoader();
  });

  player?.addEventListener("waiting", () => {
    showPortfolioVideoLoader("BUFFERING VIDEO");
  });

  player?.addEventListener("stalled", () => {
    showPortfolioVideoLoader("PLEASE WAIT");
  });

  player?.addEventListener("canplay", hidePortfolioVideoLoader);
  player?.addEventListener("playing", hidePortfolioVideoLoader);

  player?.addEventListener("error", () => {
    showPortfolioVideoLoader("VIDEO UNAVAILABLE");
  });


toggleViewerDetails?.addEventListener("click", () => {
  const isOpen = viewer.classList.toggle("viewer-details-open");
  toggleViewerDetails.setAttribute("aria-expanded", String(isOpen));
  viewerDetailsPanel?.setAttribute("aria-hidden", String(!isOpen));
});

closeViewerDetails?.addEventListener("click", () => {
  viewer.classList.remove("viewer-details-open");
  toggleViewerDetails?.setAttribute("aria-expanded", "false");
  viewerDetailsPanel?.setAttribute("aria-hidden", "true");
});

landscapeShowMore?.addEventListener("click", () => {
  const isOpen = landscapeShowMore.getAttribute("aria-expanded") !== "true";
  landscapeShowMore.setAttribute("aria-expanded", String(isOpen));
  landscapeFullDetails.hidden = !isOpen;
  landscapeShowMore.textContent = isOpen ? "Show less" : "Show more";
});

  // Live Server runs on port 5500, while the ORVANTA FastAPI backend runs on 8000.
  // On a deployed site, use the same origin as the website.
  const isLocalPreview =
  ["localhost", "127.0.0.1"].includes(window.location.hostname) ||
  window.location.port === "5500";

const API_BASE = isLocalPreview
  ? "http://127.0.0.1:8000"
  : window.location.origin;
const mediaUrl = (value) => {
  if (!value) return "";

  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }

  return new URL(
    value.startsWith("/") ? value : `/${value}`,
    API_BASE
  ).href;
};  
/* =====================================================
   ORVANTA — CENTRAL BRAND LOGO LOADER
===================================================== */

async function loadBrandLogo() {
  const defaultLogo = mediaUrl("/brand-default-logo");
  let logoSrc = defaultLogo;

  try {
    const response = await fetch(
      `${API_BASE}/api/brand/logo`,
      { cache: "no-store" }
    );

    if (response.ok) {
      const payload = await response.json();

      const customLogo =
        typeof payload === "string"
          ? payload
          : (
              payload.logo ||
              payload.logoUrl ||
              payload.logo_url ||
              payload.url ||
              payload.src ||
              ""
            );

      if (customLogo) {
        logoSrc = mediaUrl(customLogo);
      }
    }
  } catch (error) {
    console.warn("ORVANTA brand logo loading error:", error);
  }

  // Update the main website header logo
  const headerLogo = document.querySelector("[data-brand-logo]");

  if (headerLogo) {
    headerLogo.src = logoSrc;
  }

  // Update existing video channel avatars
  document.querySelectorAll(".channel-avatar img").forEach(img => {
    img.src = logoSrc;
  });

  console.log("ORVANTA: Brand logo updated.");
}

// Load the central logo
loadBrandLogo();
/* =====================================================
   ORVANTA — CREATOR IMAGE LOADER
===================================================== */

async function loadCreatorImage() {
  const creatorImage = document.querySelector(
    ".creator-profile-image"
  );

  if (!creatorImage) return;

  try {
    const response = await fetch(
      `${API_BASE}/api/creator-image`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Creator image request failed.");
    }

    const data = await response.json();

    if (data.url) {
      creatorImage.src = mediaUrl(data.url);
    }

  } catch (error) {
    console.warn(
      "ORVANTA creator image loading error:",
      error
    );
  }
}

loadCreatorImage();


/* =====================================================
   ORVANTA — RESPONSIVE HERO IMAGE LOADER
===================================================== */
/* =====================================================
   ORVANTA — FOUR SCENE 3D HERO SYSTEM
===================================================== */


async function loadHeroImages() {
  const heroImage = document.querySelector(".hero-background-image img");
  const heroSection = document.querySelector(".hero-section");
  const sceneStage = document.getElementById("heroSceneStage");

  if (!heroSection || !sceneStage) return;

  const imageLayers = Array.from(
    sceneStage.querySelectorAll(".hero-scene-layer")
  );

  const sequenceLayers = Array.from(
    sceneStage.querySelectorAll(".hero-scene-layer, .hero-3d-layer")
  );

  const sceneButtons = document.querySelectorAll("[data-hero-scene]");
  const mobileQuery = window.matchMedia("(max-width: 760px)");

  if (sequenceLayers.length !== 8 || imageLayers.length !== 4) {
    console.warn("ORVANTA: Expected 4 image scenes and 4 3D scenes.");
    return;
  }

  let activeScene = 0;
  let autoTimer = null;
  let transitionTimer = null;
    let autoEnabled = true;

  window.OrvantaHero = {
    show(i) { showScene(i); startAutoRotation(); },
    setAuto(on) {
      autoEnabled = !!on;
      startAutoRotation();
      window.dispatchEvent(new CustomEvent("orvanta:heroauto", { detail: { auto: autoEnabled } }));
    },
    get auto() { return autoEnabled; },
    get index() { return activeScene; }
  };
  function showScene(index, instant = false) {
    if (index < 0 || index >= sequenceLayers.length) return;

    const previousLayer = sequenceLayers[activeScene];
    const nextLayer = sequenceLayers[index];

    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    sequenceLayers.forEach(layer => {
      layer.classList.remove("is-exiting");
    });

    if (previousLayer && previousLayer !== nextLayer) {
      previousLayer.classList.remove("is-active");

      if (!instant) {
        previousLayer.classList.add("is-exiting");
      }
    }

    activeScene = index;

    if (instant) {
      sequenceLayers.forEach(layer => {
        layer.classList.remove("is-active", "is-exiting");
      });
    }

    nextLayer.classList.add("is-active");
    window.dispatchEvent(new CustomEvent("orvanta:herochange", { detail: { index } }));
    sceneButtons.forEach((button, i) => {
      const active = i === Math.floor(index / 2);
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (!instant && previousLayer && previousLayer !== nextLayer) {
      transitionTimer = setTimeout(() => {
  previousLayer.style.transition = "none";
  previousLayer.classList.remove("is-exiting");
  previousLayer.style.transform = "translate3d(0, -105%, 0)";
  previousLayer.offsetHeight;
  previousLayer.style.removeProperty("transition");
  previousLayer.style.removeProperty("transform");
  transitionTimer = null;
}, 1400);
    }
  }

    function startAutoRotation() {
    clearTimeout(autoTimer);
    if (!autoEnabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = activeScene % 2 ? 15000 : 6000; // 3D scene 15s, image 6s
    autoTimer = setTimeout(() => {
      showScene((activeScene + 1) % sequenceLayers.length);
      startAutoRotation();
    }, wait);
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/hero/images`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Hero scene request failed.");
    }

    const images = await response.json();
    const scenes = Array.isArray(images.scenes) ? images.scenes : [];

    let loadedScenes = 0;

    imageLayers.forEach((layer, index) => {
      const scene = scenes[index];
      if (!scene) return;

      const desktopImage = layer.querySelector(".hero-scene-desktop");
      const mobileImage = layer.querySelector(".hero-scene-mobile");

      if (desktopImage && scene.desktop_url) {
        desktopImage.src = mediaUrl(scene.desktop_url);
      }

      if (mobileImage && scene.mobile_url) {
        mobileImage.src = mediaUrl(scene.mobile_url);
      }

      if (scene.desktop_url || scene.mobile_url) {
        loadedScenes++;
      }
    });

    function updateDeviceImages() {
      imageLayers.forEach((layer, index) => {
        const scene = scenes[index];
        if (!scene) return;

        const desktopImage = layer.querySelector(".hero-scene-desktop");
        const mobileImage = layer.querySelector(".hero-scene-mobile");

        const selectedImage = mobileQuery.matches
          ? scene.mobile_url
          : scene.desktop_url;

        const fallbackImage = mobileQuery.matches
          ? scene.desktop_url
          : scene.mobile_url;

        const selectedElement = mobileQuery.matches
          ? mobileImage
          : desktopImage;

        const fallbackElement = mobileQuery.matches
          ? desktopImage
          : mobileImage;

        if (selectedElement && selectedImage) {
          selectedElement.src = mediaUrl(selectedImage);
        } else if (fallbackElement && fallbackImage) {
          fallbackElement.src = mediaUrl(fallbackImage);
        }
      });

      if (heroImage && loadedScenes === 0) {
        const fallback = mobileQuery.matches
          ? images.mobile_url
          : images.desktop_url;

        if (fallback) heroImage.src = mediaUrl(fallback);
      }
    }

    updateDeviceImages();
    mobileQuery.addEventListener("change", updateDeviceImages);

    sceneButtons.forEach(button => {
      button.addEventListener("click", () => {
        const departmentIndex = Number(button.dataset.heroScene);

        showScene(departmentIndex * 2);
        startAutoRotation();
      });
    });

    showScene(0, true);

    if (loadedScenes > 0 || sequenceLayers.length === 8) {
      startAutoRotation();
      heroSection.classList.add("hero-scenes-ready");
    }

    console.log(
      `ORVANTA: ${loadedScenes} image scenes and 4 3D scenes ready.`
    );

  } catch (error) {
    console.warn("ORVANTA hero scene loading error:", error);
    showScene(0, true);
  }

  /* 3D MOUSE PARALLAX */
  heroSection.addEventListener("pointermove", event => {
    if (mobileQuery.matches) return;

    const bounds = heroSection.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    const activeLayer = sceneStage.querySelector(
      ".hero-scene-layer.is-active, .hero-3d-layer.is-active"
    );

    if (!activeLayer) return;

    activeLayer.style.setProperty("--scene-x", `${x * -18}px`);
    activeLayer.style.setProperty("--scene-y", `${y * -18}px`);
  });

  heroSection.addEventListener("pointerleave", () => {
    sequenceLayers.forEach(layer => {
      layer.style.setProperty("--scene-x", "0px");
      layer.style.setProperty("--scene-y", "0px");
    });
  });
}

loadHeroImages();


  const firstVideo = (project) => {
    const media = Array.isArray(project.media) ? project.media : [];
    return media.find(item => item && item.type === "video" && item.src) || null;
  };

  function emptyState(container, message) {
    if (!container) return;
    container.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "portfolio-empty";
    empty.textContent = message;
    container.appendChild(empty);
  }

  
function openVideo(project, video, isShort = false) {
  const src = mediaUrl(video.src);
  if (!src) return;

  player.pause();
  player.removeAttribute("src");
  player.load();
  player.src = src;

  const poster = video.poster || video.thumbnail || project.coverImage;

  if (poster) player.poster = mediaUrl(poster);
  else player.removeAttribute("poster");

  viewerTitle.textContent = project.title || "ORVANTA Video";
  if (viewerShortDescription) {
  viewerShortDescription.textContent = project.shortDescription || "";
}
  viewerDetailsTitle.textContent = project.title || "ORVANTA Video";
  if (viewerDetailsShortDescription) {
  viewerDetailsShortDescription.textContent = project.shortDescription || "";
}
  viewerDescription.textContent = project.description || project.shortDescription || "";

  if (landscapeViewerTitle) landscapeViewerTitle.textContent = project.title || "ORVANTA Video";
  if (landscapeShortDescription) landscapeShortDescription.textContent = project.shortDescription || "";
  if (landscapeFullDescription) landscapeFullDescription.textContent = project.description || "";
  if (landscapeShowMore) {
    landscapeShowMore.setAttribute("aria-expanded", "false");
    landscapeShowMore.textContent = "Show more";
  }
  if (landscapeFullDetails) landscapeFullDetails.hidden = true;

  const details = document.getElementById("viewerExtraDetails");
  const longDetails = landscapeExtraDetails;
  details.replaceChildren();
  if (longDetails) longDetails.replaceChildren();

  function addDetail(label, value) {
    if (value === undefined || value === null || value === "") return;

    const section = document.createElement("div");
    section.className = "viewer-detail-item";

    const heading = document.createElement("h4");
    heading.textContent = label;

    const content = document.createElement("p");
    content.textContent = Array.isArray(value) ? value.join(", ") : String(value);

    section.append(heading, content);
    details.appendChild(section);
    if (longDetails) longDetails.appendChild(section.cloneNode(true));
  }

  addDetail("Challenge", project.challenge);
  addDetail("Solution", project.solution);
  addDetail("Outcome", project.outcome);
  addDetail("Technologies", project.technologies);

  if (isShort) {
    if (shortVideoWrap && player.parentElement !== shortVideoWrap) shortVideoWrap.insertBefore(player, shortVideoWrap.firstChild);
  } else {
    if (landscapeVideoWrap && player.parentElement !== landscapeVideoWrap) landscapeVideoWrap.appendChild(player);
  }

  viewer.classList.remove("viewer-details-open");
  toggleViewerDetails?.setAttribute("aria-expanded", "false");
  viewerDetailsPanel?.setAttribute("aria-hidden", "true");
  viewer.classList.toggle("viewer-short", isShort);
  viewer.classList.toggle("viewer-long", !isShort);
  landscapeViewerContent?.setAttribute("aria-hidden", String(isShort));
  showPortfolioVideoLoader("LOADING VIDEO");

  viewer.classList.add("viewer-open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  player.play().catch(() => {});
}


  function closeVideo() {
    player.pause();
    player.removeAttribute("src");
    player.load();
    viewer.classList.remove("viewer-open", "viewer-details-open", "viewer-short", "viewer-long");
    landscapeViewerContent?.setAttribute("aria-hidden", "true");
    toggleViewerDetails?.setAttribute("aria-expanded", "false");
    viewerDetailsPanel?.setAttribute("aria-hidden", "true");
    viewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
        document.querySelectorAll(".portfolio-video-card.glass-hold")
      .forEach(el => el.classList.remove("glass-hold"));
  }

  closeViewer?.addEventListener("click", closeVideo);
  viewer?.addEventListener("click", event => {
    if (event.target === viewer) closeVideo();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && viewer?.classList.contains("viewer-open")) closeVideo();
  });

  

function makeCard(project, video, isShort) {
  const card = document.createElement("article");

  card.className = `portfolio-video-card ${
    isShort ? "short-video-card" : "long-video-card"
  }`;

  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Play ${project.title || "video"}`);

  const thumb = document.createElement("div");
  thumb.className = "portfolio-thumb";

  let image = null;

  if (project.coverImage) {
    image = document.createElement("img");

image.crossOrigin = "anonymous";
image.src = mediaUrl(project.coverImage);
    image.alt = project.title
      ? `${project.title} thumbnail`
      : "Video thumbnail";
    image.loading = "lazy";
    image.onerror = () => image.remove();

    thumb.appendChild(image);
  }

  const play = document.createElement("span");
  play.className = "portfolio-play";
  play.textContent = "▶";
  thumb.appendChild(play);

  const copy = document.createElement("div");
  copy.className = "portfolio-card-copy";

  const title = document.createElement("h4");
  title.textContent = project.title || "Untitled video";

  const description = document.createElement("p");
  description.textContent = project.shortDescription || "";

  copy.append(title, description);
    // YouTube-style channel row — sirf landscape (long) videos par
  if (!isShort) {
    const channel = document.createElement("div");
    channel.className = "channel-row";

    const logoSrc = document.querySelector(".brand-symbol")?.getAttribute("src");
    if (logoSrc) {
      const avatar = document.createElement("span");
      avatar.className = "channel-avatar";
      const avatarImg = document.createElement("img");
      avatarImg.src = logoSrc;
      avatarImg.alt = "ORVANTA";
      avatar.appendChild(avatarImg);
      channel.appendChild(avatar);
    }

    const headerName = document.querySelector(".main-header .brand-name");
    let channelName;
    if (headerName) {
      channelName = headerName.cloneNode(true);
    } else {
      channelName = document.createElement("span");
      channelName.className = "brand-name";
      channelName.textContent = "ORVANTA";
    }
    channelName.classList.add("channel-name");
    channel.appendChild(channelName);

    copy.appendChild(channel);
  }

 if (isShort) {
  copy.classList.add("short-overlay-copy");
} else {
  copy.classList.add("long-overlay-copy");
}

  // Both cards keep the same safe HTML structure
  card.append(thumb, copy);

  // Read a thumbnail color for the hover glow
  
function setThumbnailGlow() {
  if (!image || !image.naturalWidth) return;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;

    const context = canvas.getContext("2d", {
      willReadFrequently: true
    });

    context.drawImage(image, 0, 0, 32, 32);

    const pixels = context.getImageData(0, 0, 32, 32).data;
    const colorMap = new Map();

    for (let i = 0; i < pixels.length; i += 16) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      const brightness = (r + g + b) / 3;
      if (brightness < 20 || brightness > 248) continue;

      const qr = Math.min(255, Math.round(r / 32) * 32);
      const qg = Math.min(255, Math.round(g / 32) * 32);
      const qb = Math.min(255, Math.round(b / 32) * 32);

      const key = `${qr},${qg},${qb}`;
      colorMap.set(key, (colorMap.get(key) || 0) + 1);
    }

    const colors = [...colorMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 150)
      .map(([key]) => {
        const [r, g, b] = key.split(",").map(Number);
        return `rgb(${r}, ${g}, ${b})`;
      });

    if (!colors.length) return;

    const primary = colors[0].match(/\d+/g).map(Number);

    

    card.style.setProperty(
      "--thumb-glow",
      `rgba(${primary[0]}, ${primary[1]}, ${primary[2]}, 0.65)`
    );

    const c1 = colors[0];
    const c2 = colors[1] || colors[0];
    const c3 = colors[2] || c2;

    card.style.setProperty(
      "--thumb-gradient",
      `radial-gradient(circle at 18% 25%, ${c1} 0%, transparent 62%),
       radial-gradient(circle at 82% 30%, ${c2} 0%, transparent 62%),
       radial-gradient(circle at 50% 95%, ${c3} 0%, transparent 68%)`
    );
  
} catch (error) {
  card.style.setProperty(
    "--thumb-glow",
    "rgba(84, 214, 207, 0.65)"
  );

  card.style.setProperty(
    "--thumb-gradient",
    "radial-gradient(circle at 50% 50%, rgba(84, 214, 207, 0.35), transparent 70%)"
  );
}

}


  if (image) {
    if (image.complete) {
      setThumbnailGlow();
    } else {
      image.addEventListener("load", setThumbnailGlow, {
        once: true
      });
    }
  }

  function openWithGlass() {
    card.classList.add("glass-hold");
    setTimeout(() => {
      openVideo(project, video, isShort);
    }, 350);
  }

  card.addEventListener("click", openWithGlass);

  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openWithGlass();
    }
  });

  return card;
}

/* =========================================================
   GRAPHIC DESIGN — LIVE PORTFOLIO
========================================================= */




/* =========================================================
   GRAPHIC DESIGN — IMAGE VIEWER
========================================================= */

function openGraphicDesignImage(project) {
  let viewer = document.getElementById("gdImageViewer");

  if (!viewer) {
    viewer = document.createElement("div");
    viewer.id = "gdImageViewer";
    viewer.className = "gd-image-viewer";
    viewer.setAttribute("aria-hidden", "true");

    viewer.innerHTML = `
      <button
        type="button"
        class="gd-image-viewer-close"
        aria-label="Close image viewer">×</button>

      <div class="gd-image-viewer-content">
        <img class="gd-image-viewer-photo" alt="">
        <div class="gd-image-viewer-caption">
          <h3></h3>
          <p></p>
        </div>
      </div>
    `;

    document.body.appendChild(viewer);

    viewer.querySelector(".gd-image-viewer-close")
      .addEventListener("click", closeGraphicDesignImage);

    viewer.addEventListener("click", event => {
      if (event.target === viewer) {
        closeGraphicDesignImage();
      }
    });
  }

  const photo = viewer.querySelector(".gd-image-viewer-photo");
  const title = viewer.querySelector(".gd-image-viewer-caption h3");
  const description = viewer.querySelector(".gd-image-viewer-caption p");

  photo.src = mediaUrl(project.coverImage);
  photo.alt = project.title || "Graphic design project";

  title.textContent = project.title || "Graphic Design";
  description.textContent = project.description || project.shortDescription || "";

  viewer.classList.add("gd-image-viewer-open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeGraphicDesignImage() {
  const viewer = document.getElementById("gdImageViewer");

  if (!viewer) return;

  viewer.classList.remove("gd-image-viewer-open");
  viewer.setAttribute("aria-hidden", "true");

  const photo = viewer.querySelector(".gd-image-viewer-photo");
  photo.removeAttribute("src");

  document.body.style.overflow = "";
}

document.addEventListener("keydown", event => {
  if (
    event.key === "Escape" &&
    document.getElementById("gdImageViewer")?.classList.contains("gd-image-viewer-open")
  ) {
    closeGraphicDesignImage();
  }
});
  function firstImage(project) {
  const media = Array.isArray(project.media) ? project.media : [];

  return media.find(item =>
    item &&
    item.type === "image" &&
    item.src
  ) || null;
}


function openGraphicImage(project, image) {
  const gallery = Array.isArray(project.media)
    ? project.media.filter(item =>
        item && item.type === "image" && item.src
      )
    : [];

  if (!gallery.length && image?.src) {
    gallery.push(image);
  }

  if (!gallery.length && project.coverImage) {
    gallery.push({ src: project.coverImage });
  }

  if (!gallery.length) return;

  let currentIndex = 0;

  const overlay = document.createElement("div");
  overlay.className = "gd-image-viewer";

  const inner = document.createElement("div");
  inner.className = "gd-image-viewer-inner";

  const close = document.createElement("button");
  close.className = "gd-image-viewer-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close gallery");

  const fullImage = document.createElement("img");
    const imageLoader = document.createElement("div");
  imageLoader.className = "gd-viewer-loading";
  imageLoader.innerHTML = `
    <div class="gd-viewer-spinner"></div>
    <span>IMAGE IS LOADING</span>
  `;
  fullImage.className = "gd-viewer-image";
  fullImage.alt = project.title || "Graphic design artwork";

  const prev = document.createElement("button");
  prev.className = "gd-viewer-nav gd-viewer-prev";
  prev.type = "button";
  prev.textContent = "‹";
  prev.setAttribute("aria-label", "Previous image");

  const next = document.createElement("button");
  next.className = "gd-viewer-nav gd-viewer-next";
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Next image");

  const counter = document.createElement("span");
  counter.className = "gd-viewer-counter";

  const copy = document.createElement("div");
  copy.className = "gd-image-viewer-copy";

  const title = document.createElement("h2");
  title.textContent = project.title || "Graphic Design";

  const description = document.createElement("p");
  description.textContent =
    project.description || project.shortDescription || "";
    const format = document.createElement("span");
format.className = "gd-viewer-format";

format.textContent = project.designFormat
  ? project.designFormat.replaceAll("-", " ").toUpperCase()
  : "";

  copy.append(title, description);

  inner.append(close, fullImage, imageLoader, prev, next, counter, copy);
  overlay.appendChild(inner);
  document.body.appendChild(overlay);

  document.body.style.overflow = "hidden";

  function showImage(index) {
  currentIndex = (index + gallery.length) % gallery.length;

  imageLoader.classList.remove("is-error");
  imageLoader.querySelector("span").textContent = "IMAGE IS LOADING";

  imageLoader.style.display = "flex";
  fullImage.classList.add("is-loading");

  fullImage.onload = () => {
    fullImage.classList.remove("is-loading");
    imageLoader.style.display = "none";
  };

  fullImage.onerror = () => {
    fullImage.classList.add("is-loading");
    imageLoader.classList.add("is-error");
    imageLoader.querySelector("span").textContent =
      "IMAGE COULD NOT BE LOADED";
    imageLoader.style.display = "flex";
  };

  fullImage.src = mediaUrl(gallery[currentIndex].src);

  counter.textContent =
    `${currentIndex + 1} / ${gallery.length}`;

  prev.style.display = gallery.length > 1 ? "grid" : "none";
  next.style.display = gallery.length > 1 ? "grid" : "none";
}

  function closeViewer() {
    overlay.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", handleKeyboard);
  }

  function handleKeyboard(event) {
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowRight") showImage(currentIndex + 1);
    if (event.key === "ArrowLeft") showImage(currentIndex - 1);
  }

  close.addEventListener("click", closeViewer);
  prev.addEventListener("click", () => showImage(currentIndex - 1));
  next.addEventListener("click", () => showImage(currentIndex + 1));

  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeViewer();
  });

  document.addEventListener("keydown", handleKeyboard);

  showImage(0);
}



function makeGraphicCard(project) {
  // Main card always uses the dashboard thumbnail
  const imageSrc = project.coverImage || firstImage(project)?.src || "";

  if (!imageSrc) return null;

  const card = document.createElement("article");

  card.className = "gd-live-card";

  card.style.setProperty(
    "--gd-thumb-image",
    `url("${mediaUrl(imageSrc)}")`
  );

  card.tabIndex = 0;
  card.setAttribute("role", "button");

  card.setAttribute(
    "aria-label",
    `View ${project.title || "graphic design"}`
  );

  const visual = document.createElement("div");
visual.className = "gd-live-card-visual is-loading";

const loader = document.createElement("div");
loader.className = "gd-image-loading";
loader.innerHTML = `
  <div class="gd-loader-orbit">
    <span></span>
    <span></span>
    <span></span>
  </div>
  <div class="gd-loader-line"></div>
  <small>CRAFTING PREVIEW</small>
`;

const thumbnail = document.createElement("img");

thumbnail.alt = project.title || "Graphic design project";
thumbnail.loading = "eager";
thumbnail.fetchPriority = "high";

thumbnail.addEventListener("load", () => {
  visual.classList.remove("is-loading");
  visual.classList.add("is-loaded");
}, { once: true });

thumbnail.addEventListener("error", () => {
  visual.classList.remove("is-loading");
  loader.innerHTML = "<small>PREVIEW UNAVAILABLE</small>";
}, { once: true });

visual.appendChild(loader);
visual.appendChild(thumbnail);

thumbnail.src = mediaUrl(imageSrc);

  const copy = document.createElement("div");
  copy.className = "gd-live-card-copy";

  const category = document.createElement("span");
  category.textContent = project.designType
    ? project.designType.replaceAll("-", " ").toUpperCase()
    : "ORVANTA / VISUAL DESIGN";

  const title = document.createElement("h3");
  title.textContent = project.title || "Untitled Design";

  const description = document.createElement("p");
  description.textContent = project.shortDescription || "";

  copy.append(category, title, description);
  card.append(visual, copy);

  function openCard() {

  if (card.dataset.opening === "true") return;

  card.dataset.opening = "true";
  card.classList.add("is-touch-active");

  setTimeout(() => {

    card.classList.remove("is-touch-active");
    openGraphicImage(project, { src: imageSrc });

    card.dataset.opening = "false";

  }, 600);
}

  card.addEventListener("click", openCard);

  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCard();
    }
  });

  return card;
}

function renderGraphicDesign(projects) {
  if (!graphicGrid) return;

  graphicGrid.replaceChildren();

  const designs = projects.filter(project =>
    project.status === "published" &&
    project.category === "graphic-design" &&
    (project.coverImage || firstImage(project))
  );

  designs.forEach(project => {
    const card = makeGraphicCard(project);
    if (!card) return;

    const visual = card.querySelector(".gd-live-card-visual");
    const image = visual?.querySelector("img");

    graphicGrid.appendChild(card);
  });

  if (!designs.length) {
    emptyState(
      graphicGrid,
      "Graphic design projects will appear here when published from the dashboard."
    );
  }

  if (graphicStatus) {
    graphicStatus.textContent =
      `${designs.length} graphic design project${designs.length === 1 ? "" : "s"}`;
  }
}

/* ==========================================
   ORVANTA — CUSTOM GRAPHIC CATEGORY IMAGES
========================================== */


async function loadDesignCategoryThumbnails() {
  try {
    const response = await fetch(
      `${API_BASE}/api/design-category-thumbnails`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Thumbnail settings unavailable.");
    }

    const thumbnails = await response.json();

    document.querySelectorAll(
      ".gd-discipline-card[data-design-category]"
    ).forEach(card => {
      const category = card.dataset.designCategory;
      const saved = thumbnails[category];

      if (!saved) return;

      // Old single-image data remains supported
      const desktopImage =
        typeof saved === "string"
          ? saved
          : saved.desktop || saved.image || "";

      const mobileImage =
        typeof saved === "string"
          ? saved
          : saved.mobile || desktopImage;

      const art = card.querySelector(".gd-card-art");

      if (!art || !desktopImage) return;

      const picture = document.createElement("picture");

      const mobileSource = document.createElement("source");
      mobileSource.media = "(max-width: 700px)";
      mobileSource.srcset = mediaUrl(mobileImage);

      const image = document.createElement("img");

image.alt =
  `${category.replaceAll("-", " ")} thumbnail`;

image.loading = "eager";
image.fetchPriority = "high";
image.decoding = "async";

image.src = mediaUrl(desktopImage);
      image.style.cssText = `
        position:absolute;
        inset:0;
        width:100%;
        height:100%;
        object-fit:cover;
        display:block;
        z-index:5;
      `;

      picture.append(mobileSource, image);

      image.onload = () => {
        art.style.position = "relative";
        art.style.overflow = "hidden";
        art.replaceChildren(picture);
        art.classList.add("has-custom-thumbnail");
      };

      image.onerror = () => {
        console.warn(
          "ORVANTA category thumbnail failed:",
          category
        );
      };
    });

  } catch (error) {
    console.warn(
      "ORVANTA category thumbnails:",
      error
    );
  }
}

function renderAnimatedWebsites(allProjects) {
  const grid = document.getElementById("animatedWebsitesGrid");
  const status = document.getElementById("animatedWebsitesStatus");

  if (!grid) return;

  const projects = (Array.isArray(allProjects) ? allProjects : []).filter(project =>
    project &&
    project.status === "published" &&
    project.category === "3d-animated-website" &&
    project.websiteSiteId
  );

  grid.replaceChildren();

  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "animated-websites-empty";
    empty.textContent =
      "3D animated website experiences will appear here when published from the dashboard.";
    grid.appendChild(empty);
  } else {
    projects.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = "animated-website-card";

      const browser = document.createElement("div");
      browser.className = "animated-website-browser";

      const bar = document.createElement("div");
      bar.className = "animated-website-browserbar";
      bar.innerHTML = `
        <span class="browser-dots"><i></i><i></i><i></i></span>
        <span class="browser-address">ORVANTA LIVE EXPERIENCE</span>
        <span class="browser-live">LIVE</span>
      `;

      const viewport = document.createElement("div");
      viewport.className = "animated-website-viewport";

      const frame = document.createElement("iframe");
      frame.className = "animated-website-frame";
      frame.title = project.title || "3D animated website preview";
      // First two previews load immediately, the rest as you scroll to them
      frame.loading = index < 2 ? "eager" : "lazy";
      frame.setAttribute("sandbox", "allow-scripts allow-forms allow-popups");
      frame.tabIndex = -1;
      frame.setAttribute("aria-hidden", "true");

      frame.src = mediaUrl(
        `/website-preview/${encodeURIComponent(project.websiteSiteId)}/index.html`
      );

      viewport.appendChild(frame);

      const scaleFrame = () => {
        const scale = viewport.clientWidth / 1440;
        frame.style.width = "1440px";
        frame.style.height = "900px";
        frame.style.transform = `scale(${scale})`;
      };

      if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(scaleFrame);
        observer.observe(viewport);
      } else {
        window.addEventListener("resize", scaleFrame, { passive: true });
      }

      requestAnimationFrame(scaleFrame);

      const info = document.createElement("div");
      info.className = "animated-website-info";

      const tag = document.createElement("span");
      tag.className = "animated-website-tag";
      tag.textContent = "3D / INTERACTIVE / MOTION";

      const title = document.createElement("h3");
      title.textContent = project.title || "Untitled Experience";

      const description = document.createElement("p");
      description.textContent =
        project.shortDescription ||
        project.description ||
        "An immersive 3D web experience by ORVANTA.";

      info.append(tag, title, description);
      browser.append(bar, viewport);
      card.append(browser, info);
      grid.appendChild(card);
    });
  }

  if (status) {
    status.textContent =
      `${projects.length} published 3D animated website${projects.length === 1 ? "" : "s"}`;
  }
}
function renderWebsiteDevelopment(allProjects) {
  // New Shopify-style grid + press-glow + preview overlay lives in website-showcase.js
  if (!window.ORVANTA_WebShowcase) return;
  window.ORVANTA_WebShowcase.render({
    grid: document.getElementById("websiteDevelopmentGrid"),
    status: document.getElementById("websiteDevelopmentStatus"),
    projects: allProjects,
    mediaUrl,
    apiBase: API_BASE
  });
}  
  async function loadPortfolio() {
    const CACHE_KEY = "orvanta_public_projects_v1";

    function renderAllProjects(allProjects) {
      renderGraphicDesign(allProjects);
      renderWebsiteDevelopment(allProjects);
      renderAnimatedWebsites(allProjects);

      const projects = allProjects
        .filter(project =>
          project.status === "published" &&
          project.category === "video-editing"
        )
        .filter(project => firstVideo(project));

      const shorts = projects.filter(
        project => (project.videoFormat || "long") === "short"
      );

      const longs = projects.filter(
        project => (project.videoFormat || "long") === "long"
      );

      shortGrid?.replaceChildren();
      longGrid?.replaceChildren();

      if (shortGrid) {
        if (shorts.length) {
          shorts.forEach(project =>
            shortGrid.appendChild(
              makeCard(project, firstVideo(project), true)
            )
          );
        } else {
          emptyState(
            shortGrid,
            "Short-form videos will appear here when published from the dashboard."
          );
        }
      }

      if (longGrid) {
        if (longs.length) {
          longs.forEach(project =>
            longGrid.appendChild(
              makeCard(project, firstVideo(project), false)
            )
          );
        } else {
          emptyState(
            longGrid,
            "Long-form videos will appear here when published from the dashboard."
          );
        }
      }

      if (status) {
        status.textContent =
          `${shorts.length} short-form · ${longs.length} long-form videos`;
      }
    }

    let cachedProjects = null;

    // STEP 1: Show previously saved projects immediately
    try {
      const saved = localStorage.getItem(CACHE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          cachedProjects = parsed;
          renderAllProjects(cachedProjects);
        }
      }
    } catch (error) {
      console.warn("ORVANTA cache read error:", error);
    }

    // STEP 2: Fetch fresh project data in background
    try {
      const response = await fetch(
        `${API_BASE}/api/projects`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(
          `Portfolio request failed (${response.status})`
        );
      }

      const payload = await response.json();

      const freshProjects = Array.isArray(payload)
        ? payload
        : payload.projects || [];

      // Save latest projects for the next visit
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify(freshProjects)
        );
      } catch (error) {
        console.warn("ORVANTA cache save error:", error);
      }

      // Update the screen only if the data has changed
      if (
        !cachedProjects ||
        JSON.stringify(cachedProjects) !== JSON.stringify(freshProjects)
      ) {
        renderAllProjects(freshProjects);
      }

      console.log("ORVANTA: Portfolio cache updated successfully.");

    } catch (error) {
      console.error("ORVANTA portfolio loading error:", error);

      // Keep cached projects visible if network is unavailable
      if (!cachedProjects) {
        emptyState(
          shortGrid,
          "The portfolio could not be loaded. Please refresh the page."
        );

        emptyState(
          longGrid,
          "The portfolio could not be loaded. Please refresh the page."
        );

        if (status) {
          status.textContent = "Portfolio temporarily unavailable";
        }
      }
    }
  }


  loadPortfolio();
  loadDesignCategoryThumbnails();
});

/* ORVANTA — LIQUID PRESS FOR ALL GRAPHIC CARDS */

document.addEventListener("click", function (event) {

  const card = event.target.closest(
    ".gd-discipline-card, #graphicDesignGrid a"
  );

  if (!card) return;

  // Only handle links inside the graphic design section
  if (!card.closest("#graphic-design")) return;

  event.preventDefault();
  event.stopImmediatePropagation();

  if (card.dataset.opening === "true") return;

  card.dataset.opening = "true";
  card.classList.add("is-pressing");

  const art =
    card.querySelector(".gd-card-art") ||
    card.querySelector("img")?.parentElement ||
    card;

  const rect = art.getBoundingClientRect();

  const ripple = document.createElement("span");
  ripple.className = "gd-press-ripple";

  const x = event.clientX || rect.width / 2;
  const y = event.clientY || rect.height / 2;

  ripple.style.left = `${x - rect.left}px`;
  ripple.style.top = `${y - rect.top}px`;

  art.appendChild(ripple);

  ripple.addEventListener("animationend", function () {
    ripple.remove();
  }, { once: true });

  setTimeout(function () {
    window.location.assign(card.href);
  }, 600);

}, true);

/* ORVANTA — MOBILE SCROLL REVEAL */

(() => {
  const cards = document.querySelectorAll(".gd-discipline-card");

  if (!cards.length) return;

  if (!("IntersectionObserver" in window)) {
    cards.forEach(card =>
      card.classList.add("is-mobile-visible")
    );
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const card = entry.target;

      if (entry.isIntersecting) {
        card.classList.add("is-mobile-visible");
      } else if (entry.boundingClientRect.top > 0) {
        card.classList.remove("is-mobile-visible");
      }
    });
  }, {
    threshold: 0.45,
rootMargin: "-20% 0px -25% 0px"
  });

  cards.forEach(card => observer.observe(card));
})();
/* =========================================
   ORVANTA — SCROLL COLOR TRANSITION
========================================= */

/* ==========================================
   ORVANTA — UNIFIED SCROLL COLOR CONTROLLER
========================================== */

(() => {
  const sections = [
    {
      element: document.getElementById("portfolio"),
      variable: "--orvanta-video-flow"
    },
    {
      element: document.getElementById("graphic-design"),
      variable: "--orvanta-graphic-flow"
    },
    {
      element: document.getElementById("website-development"),
      variable: "--orvanta-website-flow"
    }
  ].filter(item => item.element);

  if (!sections.length) return;

  let ticking = false;

  function smoothStep(a, b, value) {
    const x = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  function updateColors() {
    const height = window.innerHeight;

    sections.forEach(({ element, variable }) => {
      const rect = element.getBoundingClientRect();

      const entering = smoothStep(
        height * 0.95,
        height * 0.20,
        rect.top
      );

      const leaving = smoothStep(
        -height * 0.65,
        height * 0.15,
        rect.bottom
      );

      const opacity = entering * leaving;

      document.documentElement.style.setProperty(
        variable,
        opacity.toFixed(3)
      );
    });

    ticking = false;
  }

  function requestUpdate() {
    if (ticking) return;

    ticking = true;
    requestAnimationFrame(updateColors);
  }

  updateColors();

  window.addEventListener("scroll", requestUpdate, {
    passive: true
  });

  window.addEventListener("resize", requestUpdate);

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(requestUpdate);
    observer.observe(document.body);
  }
})();

/* =========================================
   ORVANTA — GLOBAL TEXT SCROLL REVEAL
========================================= */

(() => {
  const textSelector = [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "small", "label", "li",
    "figcaption", "blockquote",
    ".section-kicker",
    ".hero-eyebrow",
    ".department-link",
    ".shelf-note",
    ".shelf-index"
  ].join(",");

  let revealObserver;

  function getRevealType(el) {
    if (el.closest(".hero-content")) return "hero";

    if (/^H[1-6]$/.test(el.tagName)) return "heading";

    if (
      el.matches("small, label, figcaption") ||
      el.classList.contains("section-kicker")
    ) return "detail";

    return "body";
  }

  function scanText(root = document) {
    const elements = [];

    if (root.nodeType === 1 && root.matches(textSelector)) {
      elements.push(root);
    }

    if (root.querySelectorAll) {
      elements.push(...root.querySelectorAll(textSelector));
    }

    const counters = new Map();

    elements.forEach(el => {
      if (el.dataset.orvantaReveal) return;
      if (!el.textContent.trim()) return;
      if (el.closest("[data-no-text-reveal]")) return;

      const type = getRevealType(el);
      el.dataset.orvantaReveal = type;

      const parent = el.parentElement;
      const count = counters.get(parent) || 0;
      counters.set(parent, count + 1);

      el.style.transitionDelay =
        `${Math.min(count, 5) * 75}ms`;

      if (revealObserver) {
  revealObserver.observe(el);
} else {
  el.classList.add("orvanta-text-visible");
}
    });
  }

  function init() {
    if ("IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("orvanta-text-visible");
          } else {
            entry.target.classList.remove("orvanta-text-visible");
          }
        });
      }, {
        threshold: 0.08,
        rootMargin: "0px 0px -5% 0px"
      });
    }

    scanText();

    if ("MutationObserver" in window) {
      const changes = new MutationObserver(records => {
        records.forEach(record => {
          record.addedNodes.forEach(node => {
            if (node.nodeType === 1) scanText(node);
          });
        });
      });

      changes.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
/* ORVANTA — REAL 3D PENCIL flying through the GRAPHIC DESIGN heading.
   Canvas sits BEHIND the title while the pencil is "behind" and IN FRONT
   while it is in front, so the big letters really cover it. */
(() => {
  const hero = document.querySelector(".gd-hero");
  if (!hero) return;

  const st = document.createElement("style");
  st.textContent = ".gd-pen{display:none!important}.gd-pencil3d{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.gd-pencil3d.is-front{z-index:5}";
  document.head.appendChild(st);

  const cv = document.createElement("canvas");
  cv.className = "gd-pencil3d";
  cv.setAttribute("aria-hidden", "true");
  hero.appendChild(cv);
  const c = cv.getContext("2d");
  if (!c) return;

  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  };
  resize();
  new ResizeObserver(resize).observe(hero);

  // Flight path (x,y: -1..1 of hero, z: >0 in front of letters, <0 behind them).
  // The z-crossings happen far outside the screen, so the layer swap is invisible.
  const P = [[-1.7,-.5,.6],[-.55,.12,.75],[.35,-.3,.55],[1.7,.3,.3],[1.75,.05,-.3],[.6,-.28,-.75],[-.3,.22,-.85],[-1.6,-.1,-.5],[-1.75,-.4,.05]];
  const pt = u => {
    const n = P.length; u = (((u % 1) + 1) % 1) * n;
    const i = Math.floor(u), f = u - i;
    const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], e = P[(i + 2) % n];
    return [0, 1, 2].map(k => .5 * (2 * b[k] + (-a[k] + d[k]) * f + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * f * f + (-a[k] + 3 * b[k] - 3 * d[k] + e[k]) * f * f * f));
  };

  const LIGHT = [-.5, -.7, .5];

  function pencil(len, r, lenScale, roll, angle) {
    const ly = LIGHT[0] * -Math.sin(angle) + LIGHT[1] * Math.cos(angle), lz = LIGHT[2];
    const X = v => (v - .5) * len * lenScale;
    // hexagonal body: only facets facing the camera are drawn, shaded by light
    for (let k = 0; k < 6; k++) {
      const th = roll + k * Math.PI / 3, nm = th + Math.PI / 6;
      if (Math.cos(nm) <= 0) continue;
      const shade = Math.max(0, Math.sin(nm) * ly + Math.cos(nm) * lz) * .8 + .25;
      const y0 = r * Math.sin(th), y1 = r * Math.sin(th + Math.PI / 3);
      c.fillStyle = `rgb(${245 * shade | 0},${184 * shade | 0},${46 * shade | 0})`;
      c.fillRect(X(.14), Math.min(y0, y1), X(.80) - X(.14), Math.abs(y1 - y0) + .6);
    }
    // wood cone + graphite tip
    const g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, "#f3dcb8"); g.addColorStop(.55, "#d9b588"); g.addColorStop(1, "#9c7a52");
    c.fillStyle = g; c.beginPath(); c.moveTo(X(.80), -r); c.lineTo(X(.955), -r * .2); c.lineTo(X(.955), r * .2); c.lineTo(X(.80), r); c.fill();
    c.fillStyle = "#2a2d33"; c.beginPath(); c.moveTo(X(.955), -r * .2); c.lineTo(X(1), 0); c.lineTo(X(.955), r * .2); c.fill();
    // metal ferrule
    const m = c.createLinearGradient(0, -r, 0, r);
    m.addColorStop(0, "#f4f7fa"); m.addColorStop(.3, "#9aa6b2"); m.addColorStop(.6, "#e6ecf1"); m.addColorStop(1, "#6b7683");
    c.fillStyle = m; c.fillRect(X(.06), -r * 1.02, X(.14) - X(.06), r * 2.04);
    c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(X(.085), -r * 1.02, 2, r * 2.04); c.fillRect(X(.115), -r * 1.02, 2, r * 2.04);
    // eraser
    const e = c.createLinearGradient(0, -r, 0, r);
    e.addColorStop(0, "#ffb3c1"); e.addColorStop(1, "#d6657f");
    c.fillStyle = e; c.beginPath(); c.roundRect ? c.roundRect(X(0), -r * .95, X(.06) - X(0), r * 1.9, r * .5) : c.rect(X(0), -r * .95, X(.06) - X(0), r * 1.9); c.fill();
    // highlight line
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(X(.15), -r * .55, X(.78) - X(.15), 2);
  }

  const DUR = 12;
  function frame(t) {
    const u = t / DUR, p = pt(u), q = pt(u - .004), n = pt(u + .004);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const D = W * .3;
    const vx = (n[0] - q[0]) * W / 2, vy = (n[1] - q[1]) * H / 2, vz = (n[2] - q[2]) * D;
    const flat = Math.hypot(vx, vy) || 1e-6, lenScale = Math.max(.35, flat / Math.hypot(vx, vy, vz));
    const s = 1 / (1 - p[2] * .35);
    const L = Math.min(W * .46, 560), r = Math.max(9, L * .028);
    cv.classList.toggle("is-front", p[2] >= 0);
    c.save();
    c.translate(W / 2 + p[0] * W / 2, H / 2 + p[1] * H / 2);
    c.rotate(Math.atan2(vy, vx)); c.scale(s, s);
    c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 18; c.shadowOffsetY = 10;
    c.globalAlpha = p[2] >= 0 ? 1 : .92;
    pencil(L, r, lenScale, t * 2.4, Math.atan2(vy, vx));
    c.restore();
  }

  let t0 = performance.now(), visible = true;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }, { threshold: .05 }).observe(hero);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) { frame(2); return; }
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    frame((now - t0) / 1000);
  })(t0);
})();

/* ==========================================
   ORVANTA — SMART PORTFOLIO PRELOADER
   Preload images before visitors open sections
========================================== */

(() => {
  "use strict";

  const API_BASE =
    ["localhost", "127.0.0.1"].includes(location.hostname) &&
    location.port !== "8000"
      ? "http://127.0.0.1:8000"
      : location.origin;

  const imageQueue = [];
  const queuedImages = new Set();
  const activeImages = new Set();

  const MAX_IMAGE_REQUESTS = 6;

  function mediaURL(value) {
    if (!value || typeof value !== "string") return "";

    if (/^(https?:)?\/\//i.test(value) ||
        value.startsWith("data:")) {
      return value;
    }

    return new URL(
      value.startsWith("/") ? value : `/${value}`,
      API_BASE
    ).href;
  }

  // Collect image URLs from project data
  function scanData(value, parentKey = "", parentType = "") {

    if (!value) return;

    if (Array.isArray(value)) {
      value.forEach(item =>
        scanData(item, parentKey, parentType)
      );
      return;
    }

    if (typeof value !== "object") return;

    const currentType = String(
      value.type || value.mediaType || parentType
    ).toLowerCase();

    for (const [key, item] of Object.entries(value)) {

      const name = key.toLowerCase();

      if (typeof item === "string") {

        const imageField =
          /coverimage|thumbnail|poster|logo|hero|desktopimage|mobileimage|website.*thumbnail|previewimage|imageurl|desktop_url|mobile_url|image_url/.test(name);

        const imageSource =
          name === "src" &&
          currentType.includes("image");

        const mediaPath =
  item.includes("/media/") &&
  !(name === "src" && !currentType.includes("image"));

const imageURL =
  imageField || imageSource || mediaPath;

        if (imageURL) {
          addImage(item);
        }

      } else if (item && typeof item === "object") {

        scanData(item, key, currentType);

      }
    }
  }

  function addImage(value) {

    const url = mediaURL(value);

    if (!url || queuedImages.has(url)) return;

    if (!/\.(avif|webp|png|jpe?g|gif|svg)(\?|#|$)/i.test(url) &&
        !url.includes("/media/") &&
        !url.includes("/brand-default-logo")) {
      return;
    }

    queuedImages.add(url);
    imageQueue.push(url);

    processQueue();
  }

  // Load images in controlled parallel batches
  function processQueue() {

    while (
      activeImages.size < MAX_IMAGE_REQUESTS &&
      imageQueue.length
    ) {

      const url = imageQueue.shift();

      const img = new Image();

      activeImages.add(img);

      img.decoding = "async";
      img.fetchPriority = "low";

      const finish = () => {
        activeImages.delete(img);
        processQueue();
      };

      img.onload = finish;
      img.onerror = finish;

      img.src = url;
    }
  }

  async function loadJSON(path) {

    try {
      const response = await fetch(
        `${API_BASE}${path}`,
        { cache: "no-store" }
      );

      if (!response.ok) return null;

      return await response.json();

    } catch (error) {
      console.warn("ORVANTA preload:", path, error);
      return null;
    }
  }

  async function startPreloading() {

    console.log("ORVANTA: Smart preloading started.");

    // Start all public media settings together
    const [
      projects,
      hero,
      logo,
      creator,
      design
    ] = await Promise.all([

      loadJSON("/api/projects"),
      loadJSON("/api/hero/images"),
      loadJSON("/api/brand/logo"),
      loadJSON("/api/creator-image"),
      loadJSON("/api/design-category-thumbnails")

    ]);

    // Portfolio images, thumbnails and gallery images
    if (projects) {

      const list = Array.isArray(projects)
        ? projects
        : projects.projects || [];

      scanData(list);

      // Prepare Website Development preview documents
      list.forEach(project => {

        if (
          project.status === "published" &&
          project.websiteSiteId
        ) {

          const previewURL =
            `${API_BASE}/website-preview/` +
            `${encodeURIComponent(project.websiteSiteId)}/index.html`;

          // (disabled) the iframe already requests this page; fetching it
          // here too doubled the load on the server.
        }

      });
    }

    // Hero images
    if (hero) scanData(hero);

    // Brand logo
    if (logo) scanData(logo, "logo");

    // Your own profile image
    if (creator) scanData(creator, "creator");

    // All six graphic design category thumbnails
    if (design) scanData(design);

    console.log(
      "ORVANTA: Images queued:",
      queuedImages.size
    );
  }

  // Start as soon as the page is available
  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      startPreloading,
      { once: true }
    );

  } else {

    startPreloading();

  }

  // Browser back/forward: preserve the existing page
  window.addEventListener("pageshow", event => {

    if (event.persisted) {
      console.log("ORVANTA: Portfolio restored from cache.");
    }

  });

})();

/* =========================================================
   ORVANTA — ADD-ON (portfolio.js ke bilkul AAKHIR mein paste karein)
   1) Mobile par long videos ka YouTube jaisa layout
   2) Viewer ke title/description ka clamp + bade dots + tap se khulna
========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1) MOBILE LONG VIDEOS — YOUTUBE JAISA PATTERN

     Har number = us jagah kitni videos hon:
       1      -> akeli video (poori width, neeche agli video)
       2,3,4… -> ek hi line mein itni videos, ungli se
                 left/right swipe karke agli videos nazar aayengi

     Misal: [1, 1, 3, 1, 4, 1, 2, 1, 6]
       video 1            -> akeli
       video 2            -> akeli
       video 3,4,5        -> ek swipe line (3 videos)
       video 6            -> akeli
       video 7,8,9,10     -> ek swipe line (4 videos)
       ...aur isi tarah.
     Jab pattern khatam ho jaye to dobara shuru se chalta hai,
     is liye future mein jitni bhi videos hon, system chalta rahega.
     Computer screen par is ka koi asar nahi (wahan 3 3 hi rahengi).
  --------------------------------------------------------- */
  const MOBILE_LONG_PATTERN = [1, 1, 3, 1, 4, 1, 2, 1, 1, 5, 1, 3, 1, 6];
  const MOBILE_QUERY = "(max-width: 650px)";

  const longGrid = document.getElementById("longVideos");
  const mobileMq = window.matchMedia(MOBILE_QUERY);
  let longObserver = null;

  function layoutLongVideos() {
    if (!longGrid) return;

    const cards = Array.from(longGrid.querySelectorAll(".long-video-card"));
    if (!cards.length) return;

    if (longObserver) longObserver.disconnect();

    const fragment = document.createDocumentFragment();

    if (mobileMq.matches) {
      let index = 0;
      let step = 0;

      while (index < cards.length) {
        const wanted = Math.max(1, MOBILE_LONG_PATTERN[step % MOBILE_LONG_PATTERN.length]);
        const take = Math.min(wanted, cards.length - index);
        const group = cards.slice(index, index + take);

        if (take === 1) {
          fragment.appendChild(group[0]);
        } else {
          const row = document.createElement("div");
          row.className = "long-swipe-row";
          group.forEach(card => row.appendChild(card));
          fragment.appendChild(row);
        }

        index += take;
        step += 1;
      }
    } else {
      cards.forEach(card => fragment.appendChild(card));
    }

    longGrid.replaceChildren(fragment);

    if (longObserver) longObserver.observe(longGrid, { childList: true });
  }

  if (longGrid) {
    longObserver = new MutationObserver(layoutLongVideos);
    longObserver.observe(longGrid, { childList: true });
    layoutLongVideos();

    if (mobileMq.addEventListener) mobileMq.addEventListener("change", layoutLongVideos);
    else mobileMq.addListener(layoutLongVideos);
  }

  /* ---------------------------------------------------------
     2) VIEWER TEXT — CLAMP + BADE DOTS + TAP SE KHULNA
  --------------------------------------------------------- */
  const viewer = document.getElementById("videoViewer");

  // [element id, kitni lines, tap se khule?]
  const CLAMP_TARGETS = [
    ["viewerTitle",                    2, false], // short video: video ke upar wala title (tap = side panel)
    ["viewerShortDescription",         2, false],
    ["viewerDetailsTitle",             2, true ], // side panel ka title
    ["viewerDetailsShortDescription",  2, true ], // side panel ki short description
    ["landscapeViewerTitle",           2, true ], // long video ka title
    ["landscapeShortDescription",      2, true ]  // long video ki short description
  ];

  function cutSafe(text, length) {
    let part = text.slice(0, length);
    const last = part.charCodeAt(part.length - 1);
    if (last >= 0xd800 && last <= 0xdbff) part = part.slice(0, -1); // emoji tootne se bachao
    return part.replace(/\s+$/, "");
  }

  function paint(el) {
    const full = el._orvFull || "";
    const lines = el._orvLines;

    el.classList.remove("orv-truncated", "orv-expanded");
    el.textContent = full;

    if (!full || el.clientWidth === 0) {
      el._orvWritten = el.textContent;
      return;
    }

    if (el._orvExpanded && el._orvTap) {
      el.classList.add("orv-expanded");
      el.setAttribute("aria-expanded", "true");
      el._orvWritten = el.textContent;
      return;
    }

    const style = getComputedStyle(el);
    let lineHeight = parseFloat(style.lineHeight);
    if (!lineHeight || Number.isNaN(lineHeight)) lineHeight = parseFloat(style.fontSize) * 1.3;
    const maxHeight = lineHeight * lines + 1;

    if (el.getBoundingClientRect().height <= maxHeight) {
      if (el._orvTap) el.setAttribute("aria-expanded", "false");
      el._orvWritten = el.textContent;
      return;
    }

    const dots = document.createElement("span");
    dots.className = "orv-dots";
    dots.textContent = "…";

    let low = 0;
    let high = full.length;

    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      el.textContent = cutSafe(full, mid);
      el.appendChild(dots);
      if (el.getBoundingClientRect().height <= maxHeight) low = mid;
      else high = mid - 1;
    }

    el.textContent = cutSafe(full, low);
    el.appendChild(dots);
    el.classList.add("orv-truncated");
    if (el._orvTap) el.setAttribute("aria-expanded", "false");
    el._orvWritten = el.textContent;
  }

  function sync(el) {
    // Agar text kisi ne naya set kiya hai (nayi video khuli) to naya "full" yaad karo
    if (el.textContent !== el._orvWritten) {
      el._orvFull = el.textContent;
      el._orvExpanded = false;
    }
    paint(el);
  }

  const clampElements = [];

  CLAMP_TARGETS.forEach(([id, lines, tap]) => {
    const el = document.getElementById(id);
    if (!el) return;

    el._orvLines = lines;
    el._orvTap = tap;
    el._orvFull = el.textContent;
    el._orvWritten = el.textContent;
    el.classList.add("orv-clamp");
    clampElements.push(el);

    if (tap) {
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");

      const toggle = () => {
        if (!el.classList.contains("orv-truncated") && !el.classList.contains("orv-expanded")) return;
        el._orvExpanded = !el._orvExpanded;
        paint(el);
      };

      el.addEventListener("click", toggle);
      el.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      });
    }
  });

  function syncAll() {
    clampElements.forEach(sync);
  }

  if (viewer && clampElements.length) {
    // Viewer khulne par (nayi video) sab dobara naap lo
    new MutationObserver(() => requestAnimationFrame(syncAll))
      .observe(viewer, { attributes: true, attributeFilter: ["class"] });

    // Screen/panel ki width badalne par dobara naap lo
    if (window.ResizeObserver) {
      const resizeObserver = new ResizeObserver(entries => {
        entries.forEach(entry => {
          const el = entry.target;
          if (el._orvWidth !== entry.contentRect.width) {
            el._orvWidth = entry.contentRect.width;
            paint(el);
          }
        });
      });
      clampElements.forEach(el => resizeObserver.observe(el));
    }

    window.addEventListener("resize", () => requestAnimationFrame(() => clampElements.forEach(paint)));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncAll);
  }
})();

/* ==========================================================
   ORVANTA — AUTOMATIC MEDIA RETRY
   If an image or video from /media/ fails once (Google Drive busy,
   network blip), try again a few times instead of staying blank.
   ========================================================== */
(() => {
  const MAX_TRIES = 4;

  function retry(el, attr) {
    const current = el.getAttribute(attr) || "";
    if (!current.includes("/media/")) return;

    const tries = Number(el.dataset.mediaTries || 0);
    if (tries >= MAX_TRIES) return;

    el.dataset.mediaTries = String(tries + 1);

    const base = current.replace(/([?&])mr=\d+&?/, "$1").replace(/[?&]$/, "");
    const next = base + (base.includes("?") ? "&" : "?") + "mr=" + (tries + 1);

    setTimeout(() => {
      el.setAttribute(attr, next);
      if (el.tagName === "VIDEO") el.load();
    }, 700 * (tries + 1) + Math.random() * 400);
  }

  // 'error' does not bubble, so listen in the capture phase.
  document.addEventListener("error", event => {
    const el = event.target;
    if (!el || !el.tagName) return;
    if (el.tagName === "IMG") retry(el, "src");
    else if (el.tagName === "VIDEO") retry(el, "src");
  }, true);
})();


