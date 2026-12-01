/* Mulugeta Tsige Coffee Export — navigation, motion and certificate carousel. */

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = document.querySelectorAll(".primary-nav a");
const yearElement = document.querySelector("#current-year");

// Mobile navigation
function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
    primaryNav.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 800) closeMenu();
  });
}

// Header shadow after scrolling
function updateHeader() {
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Subtle reveal motion as sections enter the viewport
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Keep footer year current
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

// Certificates: replace the four files in assets/certificates/ with approved scans.
const certificateTrack = document.querySelector("#certificate-track");
const certificateSlides = Array.from(document.querySelectorAll(".certificate-slide"));
const certificateDots = Array.from(document.querySelectorAll(".certificate-dot"));
const previousCertificate = document.querySelector("#certificate-prev");
const nextCertificate = document.querySelector("#certificate-next");
const certificateCarousel = document.querySelector(".certificate-carousel");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let activeCertificate = 0;
let certificateTimer = null;

// Missing files display a designed placeholder instead of a broken image icon.
document.querySelectorAll(".certificate-media img").forEach((image) => {
  const media = image.closest(".certificate-media");
  const markAsLoaded = () => media?.classList.add("has-image");
  image.addEventListener("load", markAsLoaded, { once: true });
  image.addEventListener("error", () => {
    image.hidden = true;
    media?.classList.remove("has-image");
  }, { once: true });
  if (image.complete && image.naturalWidth > 0) markAsLoaded();
});

function showCertificate(index) {
  if (!certificateSlides.length || !certificateTrack) return;
  activeCertificate = (index + certificateSlides.length) % certificateSlides.length;
  certificateTrack.style.transform = `translateX(-${activeCertificate * 100}%)`;

  certificateSlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeCertificate;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  certificateDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeCertificate;
    dot.classList.toggle("is-active", isActive);
    if (isActive) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

function stopCertificateAutoplay() {
  if (certificateTimer) window.clearInterval(certificateTimer);
  certificateTimer = null;
}

function startCertificateAutoplay() {
  stopCertificateAutoplay();
  if (reducedMotion || certificateSlides.length < 2) return;
  certificateTimer = window.setInterval(() => showCertificate(activeCertificate + 1), 5200);
}

if (certificateSlides.length) {
  previousCertificate?.addEventListener("click", () => {
    showCertificate(activeCertificate - 1);
    startCertificateAutoplay();
  });
  nextCertificate?.addEventListener("click", () => {
    showCertificate(activeCertificate + 1);
    startCertificateAutoplay();
  });
  certificateDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showCertificate(index);
      startCertificateAutoplay();
    });
  });

  certificateCarousel?.addEventListener("mouseenter", stopCertificateAutoplay);
  certificateCarousel?.addEventListener("mouseleave", startCertificateAutoplay);
  certificateCarousel?.addEventListener("focusin", stopCertificateAutoplay);
  certificateCarousel?.addEventListener("focusout", (event) => {
    if (!certificateCarousel.contains(event.relatedTarget)) startCertificateAutoplay();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCertificateAutoplay();
    else startCertificateAutoplay();
  });
  showCertificate(0);
  startCertificateAutoplay();
}
