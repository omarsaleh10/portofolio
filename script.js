// Loading animation
const loader = document.querySelector(".loader");
window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hidden"), 450);
});

// Sticky navigation and mobile menu
const header = document.querySelector("#header");
const navToggle = document.querySelector("#navToggle");
const navLinks = document.querySelector("#navLinks");
const navOverlay = document.querySelector("#navOverlay");
const navItems = document.querySelectorAll(".nav-links a");

const closeMenu = () => {
  navToggle.classList.remove("active");
  navToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
  if (navOverlay) navOverlay.classList.remove("open");
  document.body.classList.remove("menu-open");
};

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("active", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  if (navOverlay) navOverlay.classList.toggle("open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
});

if (navOverlay) {
  navOverlay.addEventListener("click", closeMenu);
}

navItems.forEach((link) => link.addEventListener("click", closeMenu));

// Typing animation
const typingText = document.querySelector("#typingText");
const phrases = [
  "web development",
  "frontend engineering",
  "MERN stack",
  "AI chatbot systems",
  "software engineering",
];
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const current = phrases[phraseIndex];
  typingText.textContent = current.slice(0, charIndex);

  if (!deleting && charIndex < current.length) {
    charIndex += 1;
    setTimeout(typeLoop, 70);
    return;
  }

  if (!deleting && charIndex === current.length) {
    deleting = true;
    setTimeout(typeLoop, 1200);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    setTimeout(typeLoop, 34);
    return;
  }

  deleting = false;
  phraseIndex = (phraseIndex + 1) % phrases.length;
  setTimeout(typeLoop, 220);
}

typeLoop();

// Scroll reveal animations and active section highlighting
const revealElements = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main section[id]");
const backToTop = document.querySelector("#backToTop");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
);

sections.forEach((section) => sectionObserver.observe(section));

function updateScrollUI() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("visible", window.scrollY > 650);
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Animated counters
const counters = document.querySelectorAll("[data-count]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.count);
      const duration = 1100;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.65 }
);

counters.forEach((counter) => counterObserver.observe(counter));

// Cursor glow
const cursorGlow = document.querySelector(".cursor-glow");
window.addEventListener(
  "pointermove",
  (event) => {
    cursorGlow.style.setProperty("--x", `${event.clientX}px`);
    cursorGlow.style.setProperty("--y", `${event.clientY}px`);
  },
  { passive: true }
);

// Animated particles
const canvas = document.querySelector("#particleCanvas");
const context = canvas.getContext("2d");
let particles = [];
let animationFrame;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * pixelRatio);
  canvas.height = Math.floor(window.innerHeight * pixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function createParticles() {
  const count = Math.min(Math.floor(window.innerWidth / 18), 72);
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.7 + 0.7,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
  }));
}

function drawParticles() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  context.fillStyle = "rgba(40, 215, 255, 0.75)";
  context.strokeStyle = "rgba(40, 215, 255, 0.1)";

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
    if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();

    for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
      const next = particles[nextIndex];
      const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
      if (distance < 120) {
        context.globalAlpha = 1 - distance / 120;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(next.x, next.y);
        context.stroke();
        context.globalAlpha = 1;
      }
    }
  });

  animationFrame = requestAnimationFrame(drawParticles);
}

function initParticles() {
  cancelAnimationFrame(animationFrame);
  resizeCanvas();
  createParticles();
  drawParticles();
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  initParticles();
  window.addEventListener("resize", initParticles);
}

// Contact form submission via FormSubmit.co
const contactForm = document.querySelector("#contactForm");
const formNote = document.querySelector("#formNote");
const contactSubmitBtn = document.querySelector("#contactSubmitBtn");

if (contactForm && formNote) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitBtnText = contactSubmitBtn ? (contactSubmitBtn.querySelector(".btn-text") || contactSubmitBtn) : null;
    const originalText = submitBtnText ? submitBtnText.textContent : "Send Message";

    if (contactSubmitBtn) {
      contactSubmitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = "Sending...";
    }

    formNote.className = "form-note";
    formNote.textContent = "";

    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("https://formsubmit.co/ajax/osaleh369@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
          _subject: `Portfolio Contact from ${data.name}`,
          _template: "table",
          _captcha: "false"
        }),
      });

      const result = await response.json();

      if (response.ok && (result.success === "true" || result.success === true)) {
        formNote.classList.add("success");
        formNote.textContent = "✓ Thank you! Your message has been sent directly to Omar.";
        contactForm.reset();
      } else if (result.message && result.message.toLowerCase().includes("activate")) {
        formNote.classList.add("warning");
        formNote.textContent = "Please check osaleh369@gmail.com to confirm the one-time FormSubmit activation link!";
      } else {
        throw new Error(result.message || "Failed to deliver message");
      }
    } catch (err) {
      formNote.classList.add("error");
      formNote.textContent = "Couldn't send automatically. You can email directly at osaleh369@gmail.com";
    } finally {
      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = false;
        if (submitBtnText) submitBtnText.textContent = originalText;
      }
    }
  });
}

// Interactive Workflow Carousels for Featured Projects (Manual Only)
const featuredCards = document.querySelectorAll(".featured-project");

featuredCards.forEach((card) => {
  const stepPills = card.querySelectorAll(".step-pill");
  const slides = card.querySelectorAll(".carousel-slide");
  const captionEl = card.querySelector(".phone-caption span, .desktop-caption-bar .caption-text");

  if (stepPills.length === 0 || slides.length === 0) return;

  let currentStep = 0;

  function setActiveStep(index) {
    currentStep = index;

    stepPills.forEach((pill, idx) => {
      pill.classList.toggle("active", idx === index);
    });

    slides.forEach((slide, idx) => {
      const isActive = idx === index;
      slide.classList.toggle("active", isActive);
      if (isActive && captionEl) {
        captionEl.textContent = slide.getAttribute("data-caption") || "";
      }
    });
  }

  stepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const targetStep = parseInt(pill.getAttribute("data-step"), 10);
      if (!isNaN(targetStep)) {
        setActiveStep(targetStep);
      }
    });

    pill.addEventListener("mouseenter", () => {
      const targetStep = parseInt(pill.getAttribute("data-step"), 10);
      if (!isNaN(targetStep)) {
        setActiveStep(targetStep);
      }
    });
  });
});

// High-Resolution Lightbox Modal Controller
const lightboxModal = document.querySelector("#imageLightbox");
const lightboxImg = document.querySelector("#lightboxImg");
const lightboxCaption = document.querySelector("#lightboxCaption");
const lightboxClose = document.querySelector("#lightboxClose");
const lightboxBackdrop = document.querySelector("#lightboxBackdrop");
const lightboxExternalLink = document.querySelector("#lightboxExternalLink");

function openLightbox(src, caption, linkUrl) {
  if (!lightboxModal || !lightboxImg) return;
  lightboxImg.src = src;
  if (lightboxCaption) lightboxCaption.textContent = caption || "";

  if (lightboxExternalLink) {
    if (linkUrl) {
      lightboxExternalLink.href = linkUrl;
      lightboxExternalLink.style.display = "inline-flex";
    } else {
      lightboxExternalLink.style.display = "none";
    }
  }

  lightboxModal.classList.add("open");
  lightboxModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightboxModal) return;
  lightboxModal.classList.remove("open");
  lightboxModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (lightboxModal) {
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightboxModal.classList.contains("open")) {
      closeLightbox();
    }
  });

  // Attach click-to-expand to all mockup screens
  featuredCards.forEach((card) => {
    const screens = card.querySelectorAll(".desktop-screen, .phone-screen");
    const expandBtn = card.querySelector(".lightbox-trigger-btn");
    const liveLinkEl = card.querySelector("a.project-link.primary");
    const liveUrl = liveLinkEl ? liveLinkEl.getAttribute("href") : null;

    function triggerActiveSlide() {
      const activeSlide = card.querySelector(".carousel-slide.active") || card.querySelector(".carousel-slide") || card.querySelector("img");
      if (activeSlide) {
        openLightbox(
          activeSlide.getAttribute("src"),
          activeSlide.getAttribute("data-caption") || activeSlide.getAttribute("alt"),
          liveUrl
        );
      }
    }

    screens.forEach((screen) => {
      screen.addEventListener("click", triggerActiveSlide);
    });

    if (expandBtn) {
      expandBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerActiveSlide();
      });
    }
  });
}


