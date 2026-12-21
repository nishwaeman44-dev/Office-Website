document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");
  const topbar = document.querySelector(".topbar");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const closeMenu = () => {
    if (!menuToggle || !navigation) return;

    menuToggle.classList.remove("is-open");
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  };

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.classList.toggle("is-open", !isOpen);
      navigation.classList.toggle("is-open", !isOpen);
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  const cards = document.querySelectorAll(".space-card");
  cards.forEach((card) => {
    const typeLabel = card.querySelector(".space-art span");
    if (typeLabel) card.dataset.spaceType = typeLabel.textContent.trim().toLowerCase();
  });

  const filters = document.querySelectorAll(".space-filter");
  const filterStatus = document.querySelector(".space-filter-status");

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const selectedType = filter.dataset.filter;
      let visibleCount = 0;

      filters.forEach((item) => {
        const isActive = item === filter;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      cards.forEach((card) => {
        const isVisible = selectedType === "all" || card.dataset.spaceType === selectedType;
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "space" : "spaces"}`;
      }
    });
  });

  if ("IntersectionObserver" in window) {
    const revealItems = document.querySelectorAll(".stats article, .space-card, .cta");

    revealItems.forEach((item) => item.classList.add("reveal"));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const updateHeader = () => {
    if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = navigation ? navigation.querySelectorAll("a[href^='#']") : [];

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visibleSection) return;

      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${visibleSection.target.id}`;
        link.classList.toggle("is-active", isActive);
      });
    }, { rootMargin: "-20% 0px -65%", threshold: [0.05, 0.25, 0.5] });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const statNumbers = document.querySelectorAll(".stats strong");

  const animateNumber = (element) => {
    const text = element.dataset.originalText || element.textContent.trim();
    const match = text.match(/^(\d+)(.*)$/);
    if (!match) return;

    const target = Number(match[1]);
    const suffix = match[2];
    const duration = 900;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  if (!reduceMotion && statNumbers.length) {
    statNumbers.forEach((number) => {
      number.dataset.originalText = number.textContent.trim();
      number.textContent = "0";
    });

    const statsSection = document.querySelector(".stats");
    if (statsSection) {
      const statsObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        statNumbers.forEach((number) => animateNumber(number));
        observer.disconnect();
      }, { threshold: 0.35 });

      statsObserver.observe(statsSection);
    }
  }

  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const heroVisual = document.querySelector(".hero-visual");
    const officeScene = document.querySelector(".image-placeholder");

    if (heroVisual && officeScene) {
      heroVisual.addEventListener("pointermove", (event) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        officeScene.style.setProperty("--scene-x", `${x * 8}px`);
        officeScene.style.setProperty("--scene-y", `${y * 6}px`);
      });

      heroVisual.addEventListener("pointerleave", () => {
        officeScene.style.setProperty("--scene-x", "0px");
        officeScene.style.setProperty("--scene-y", "0px");
      });
    }

    cards.forEach((card) => {
      const art = card.querySelector(".space-art");
      if (!art) return;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        art.style.setProperty("--art-x", `${x * 10}px`);
        art.style.setProperty("--art-y", `${y * 8}px`);
      });

      card.addEventListener("pointerleave", () => {
        art.style.setProperty("--art-x", "0px");
        art.style.setProperty("--art-y", "0px");
      });
    });
  }
});