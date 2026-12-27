
document.addEventListener("DOMContentLoaded", () => {
  const projectsGrid = document.getElementById("projectsGrid");
  const portfolioStatus = document.getElementById("portfolioStatus");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const currentYear = document.getElementById("currentYear");

  let allProjects = [];
  let activeFilter = "all";

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  const categoryNames = {
    "ai-development": "AI Development",
    "video-editing": "Video Editing",
    "graphic-design": "Graphic Design",
    "software-engineering": "Software Engineering",
    "youtube-automation": "YouTube Automation",
    "tiktok-automation": "TikTok UK Automation"
  };

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  function renderEmptyState(message) {
    if (!projectsGrid) return;

    projectsGrid.replaceChildren();

    const empty = createElement("div", "portfolio-empty");
    const title = createElement("h3", "", "Projects Coming Soon");
    const description = createElement(
      "p",
      "",
      message
    );

    empty.append(title, description);
    projectsGrid.appendChild(empty);
  }

  function createProjectCard(project) {
    const card = createElement("article", "project-card");

    const media = createElement("div", "project-card-media");

    if (project.coverImage) {
      const image = document.createElement("img");
      image.src = project.coverImage.startsWith("http")
  ? project.coverImage
  : `${["localhost", "127.0.0.1"].includes(window.location.hostname) && window.location.port !== "8000" ? "http://127.0.0.1:8000" : window.location.origin}${project.coverImage}`;
      image.alt = project.title || "Project preview";
      image.loading = "lazy";

      image.addEventListener("error", () => {
        image.remove();
        media.classList.add("project-media-empty");
        media.textContent = "ORVANTA PROJECT";
      });

      media.appendChild(image);
    } else {
      media.classList.add("project-media-empty");
      media.textContent = "ORVANTA PROJECT";
    }

    const category = createElement(
      "span",
      "project-card-category",
      categoryNames[project.category] || "Creative Project"
    );

    const content = createElement("div", "project-card-content");

    const title = createElement(
      "h3",
      "",
      project.title || "Untitled Project"
    );

    const description = createElement(
      "p",
      "",
      project.shortDescription || project.description || ""
    );

    const link = createElement(
      "a",
      "project-card-link",
      "Explore Project"
    );

    link.href = `project.html?id=${encodeURIComponent(project.id)}`;

    content.append(title, description, link);
    card.append(media, category, content);

    return card;
  }

  function renderProjects() {
    if (!projectsGrid) return;

    const visibleProjects = allProjects.filter((project) => {
      const isPublished = project.status === "published";
      const matchesFilter =
        activeFilter === "all" || project.category === activeFilter;

      return isPublished && matchesFilter;
    });

    projectsGrid.replaceChildren();

    if (visibleProjects.length === 0) {
      const message =
        activeFilter === "all"
          ? "New creative work will appear here as soon as projects are published."
          : "There are currently no published projects in this department.";

      renderEmptyState(message);
      return;
    }

    visibleProjects.forEach((project) => {
      projectsGrid.appendChild(createProjectCard(project));
    });
  }

  function updateActiveFilter(selectedButton) {
    filterButtons.forEach((button) => {
      const isActive = button === selectedButton;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "all";
      updateActiveFilter(button);
      renderProjects();
    });
  });

  async function loadProjects() {
    try {
      if (portfolioStatus) {
        portfolioStatus.textContent = "Loading portfolio...";
      }

      const API_BASE = ["localhost", "127.0.0.1"].includes(window.location.hostname) && window.location.port !== "8000"
  ? "http://127.0.0.1:8000"
  : window.location.origin;

const response = await fetch(`${API_BASE}/api/projects`, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Projects file returned ${response.status}`);
      }

      const data = await response.json();

      allProjects = Array.isArray(data)
  ? data
  : Array.isArray(data.projects)
    ? data.projects
    : [];

      renderProjects();

      if (portfolioStatus) {
        portfolioStatus.textContent =
          `${allProjects.filter(p => p.status === "published").length} published projects`;
      }
    } catch (error) {
      console.error("ORVANTA portfolio loading error:", error);

      renderEmptyState(
        "The portfolio could not be loaded. Please refresh the page or try again later."
      );

      if (portfolioStatus) {
        portfolioStatus.textContent = "Portfolio unavailable";
      }
    }
  }

  loadProjects();
});
