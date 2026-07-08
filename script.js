const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

/* ---------- Mobile nav toggle ---------- */

const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Copy to clipboard ---------- */

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy");
    const status = button.querySelector("strong");

    if (!value || !status) return;

    try {
      await navigator.clipboard.writeText(value);
      status.textContent = "Copied";
      window.setTimeout(() => {
        status.textContent = "Tap to copy";
      }, 1600);
    } catch {
      status.textContent = value;
    }
  });
});

/* ---------- Hero 3D floating photo deck ---------- */

const hero = document.querySelector(".hero");
const tiltStage = document.getElementById("tiltStage");

if (hero && tiltStage && !prefersReducedMotion && !isCoarsePointer) {
  const maxTilt = 7;

  hero.addEventListener("mousemove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const xRatio = (event.clientX - bounds.left) / bounds.width - 0.5;
    const yRatio = (event.clientY - bounds.top) / bounds.height - 0.5;

    tiltStage.style.setProperty("--rx", `${(xRatio * maxTilt * 2).toFixed(2)}deg`);
    tiltStage.style.setProperty("--ry", `${(yRatio * -maxTilt).toFixed(2)}deg`);
  });

  hero.addEventListener("mouseleave", () => {
    tiltStage.style.setProperty("--rx", "0deg");
    tiltStage.style.setProperty("--ry", "0deg");
  });
}

/* ---------- Gallery tilt-on-hover ---------- */

const galleryItems = Array.from(document.querySelectorAll("#galleryGrid .gallery-item"));

if (!prefersReducedMotion && !isCoarsePointer) {
  galleryItems.forEach((item) => {
    const maxTilt = 8;

    item.addEventListener("mouseenter", () => {
      item.style.transition = "none";
    });

    item.addEventListener("mousemove", (event) => {
      const bounds = item.getBoundingClientRect();
      const xRatio = (event.clientX - bounds.left) / bounds.width - 0.5;
      const yRatio = (event.clientY - bounds.top) / bounds.height - 0.5;

      const rotateY = (xRatio * maxTilt).toFixed(2);
      const rotateX = (yRatio * -maxTilt).toFixed(2);

      item.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    item.addEventListener("mouseleave", () => {
      item.style.transition = "transform 0.35s ease, box-shadow 0.2s ease";
      item.style.transform = "none";
    });
  });
}

/* ---------- Lightbox ---------- */

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

if (lightbox && lightboxImg && lightboxCaption && galleryItems.length) {
  const slides = galleryItems.map((item) => {
    const img = item.querySelector("img");
    return {
      src: img ? img.getAttribute("src") : "",
      alt: img ? img.getAttribute("alt") : "",
      caption: item.getAttribute("data-caption") || "",
    };
  });

  let currentIndex = 0;

  const showSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    const slide = slides[currentIndex];
    lightboxImg.setAttribute("src", slide.src);
    lightboxImg.setAttribute("alt", slide.alt);
    lightboxCaption.textContent = slide.caption;
  };

  const openLightbox = (index) => {
    showSlide(index);
    lightbox.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.setAttribute("hidden", "");
    document.body.style.overflow = "";
    galleryItems[currentIndex].focus();
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => showSlide(currentIndex - 1));
  lightboxNext.addEventListener("click", () => showSlide(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hasAttribute("hidden")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (event.key === "ArrowRight") showSlide(currentIndex + 1);
  });
}