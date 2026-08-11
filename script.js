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

// Frontend-only contact form feedback
const contactForm = document.querySelector("#contactForm");
const formNote = document.querySelector("#formNote");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formNote.textContent = "Message preview captured. Connect this form to an email service when ready.";
  contactForm.reset();
});

// Interactive Workflow Carousels for Featured Projects
const featuredCards = document.querySelectorAll(".featured-project");

featuredCards.forEach((card) => {
  const stepPills = card.querySelectorAll(".step-pill");
  const slides = card.querySelectorAll(".carousel-slide");
  const captionEl = card.querySelector(".phone-caption span");
  
  if (stepPills.length === 0 || slides.length === 0) return;

  let currentStep = 0;
  let autoTimer = null;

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

  function startAutoPlay() {
    stopAutoPlay();
    // Only auto-play if there's more than 1 step
    if (stepPills.length > 1) {
      autoTimer = setInterval(() => {
        const nextStep = (currentStep + 1) % stepPills.length;
        setActiveStep(nextStep);
      }, 3500);
    }
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  stepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const targetStep = parseInt(pill.getAttribute("data-step"), 10);
      if (!isNaN(targetStep)) {
        setActiveStep(targetStep);
        startAutoPlay();
      }
    });

    pill.addEventListener("mouseenter", () => {
      const targetStep = parseInt(pill.getAttribute("data-step"), 10);
      if (!isNaN(targetStep)) {
        setActiveStep(targetStep);
      }
    });
  });

  card.addEventListener("mouseenter", stopAutoPlay);
  card.addEventListener("mouseleave", startAutoPlay);

  startAutoPlay();
});

// Main Projects Showcase Slider (Hybrid Layout + Autoplay)
const projectsSliderWrapper = document.querySelector("#projectsSliderWrapper");
const projectsSliderTrack = document.querySelector("#projectsSliderTrack");
const projectSlides = document.querySelectorAll(".project-slide");
const prevProjectBtn = document.querySelector("#prevProjectBtn");
const nextProjectBtn = document.querySelector("#nextProjectBtn");
const projectSliderDots = document.querySelectorAll(".slider-dot");
const projectSliderCounter = document.querySelector("#projectSliderCounter");

if (projectsSliderTrack && projectSlides.length > 0) {
  let currentProjectSlide = 0;
  let mainSliderTimer = null;
  const totalSlides = projectSlides.length;

  const isMobileLayout = () => window.innerWidth <= 768;

  function updateMainSlider(index) {
    if (isMobileLayout()) {
      projectsSliderTrack.style.transform = "";
      return;
    }

    currentProjectSlide = (index + totalSlides) % totalSlides;

    // Shift track
    projectsSliderTrack.style.transform = `translateX(-${currentProjectSlide * 100}%)`;

    // Update active class on slides
    projectSlides.forEach((slide, idx) => {
      slide.classList.toggle("active", idx === currentProjectSlide);
    });

    // Update dots
    projectSliderDots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentProjectSlide);
    });

    // Update counter
    if (projectSliderCounter) {
      projectSliderCounter.textContent = `0${currentProjectSlide + 1} / 0${totalSlides}`;
    }
  }

  function startMainSliderAutoplay() {
    stopMainSliderAutoplay();
    if (isMobileLayout()) return;
    mainSliderTimer = setInterval(() => {
      updateMainSlider(currentProjectSlide + 1);
    }, 7000);
  }

  function stopMainSliderAutoplay() {
    if (mainSliderTimer) {
      clearInterval(mainSliderTimer);
      mainSliderTimer = null;
    }
  }

  window.addEventListener("resize", () => {
    if (isMobileLayout()) {
      stopMainSliderAutoplay();
      projectsSliderTrack.style.transform = "";
    } else {
      updateMainSlider(currentProjectSlide);
      startMainSliderAutoplay();
    }
  });

  // Navigation Event Listeners
  if (prevProjectBtn) {
    prevProjectBtn.addEventListener("click", () => {
      if (isMobileLayout()) return;
      updateMainSlider(currentProjectSlide - 1);
      startMainSliderAutoplay();
    });
  }

  if (nextProjectBtn) {
    nextProjectBtn.addEventListener("click", () => {
      if (isMobileLayout()) return;
      updateMainSlider(currentProjectSlide + 1);
      startMainSliderAutoplay();
    });
  }

  projectSliderDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (isMobileLayout()) return;
      const slideIdx = parseInt(dot.getAttribute("data-slide"), 10);
      if (!isNaN(slideIdx)) {
        updateMainSlider(slideIdx);
        startMainSliderAutoplay();
      }
    });
  });

  // Pause autoplay on mouse hover over the slider
  if (projectsSliderWrapper) {
    projectsSliderWrapper.addEventListener("mouseenter", () => {
      if (!isMobileLayout()) stopMainSliderAutoplay();
    });
    projectsSliderWrapper.addEventListener("mouseleave", () => {
      if (!isMobileLayout()) startMainSliderAutoplay();
    });
  }

  // Touch Swipe Support for Desktop / Tablet horizontal slider
  let touchStartX = 0;
  let touchEndX = 0;

  projectsSliderWrapper.addEventListener("touchstart", (e) => {
    if (isMobileLayout()) return;
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  projectsSliderWrapper.addEventListener("touchend", (e) => {
    if (isMobileLayout()) return;
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
  }, { passive: true });

  function handleSwipeGesture() {
    if (isMobileLayout()) return;
    const swipeDistance = touchEndX - touchStartX;
    if (Math.abs(swipeDistance) > 45) {
      if (swipeDistance < 0) {
        updateMainSlider(currentProjectSlide + 1);
      } else {
        updateMainSlider(currentProjectSlide - 1);
      }
      startMainSliderAutoplay();
    }
  }

  // Start initial autoplay if on desktop
  if (!isMobileLayout()) {
    startMainSliderAutoplay();
  }
}
