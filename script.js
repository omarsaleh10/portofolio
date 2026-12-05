/* ==========================================================================
   Omar Saleh Portfolio - Interactive Engine (Vanilla ES6+)
   ========================================================================== */

const PORTFOLIO_CONFIG = {
  email: "osaleh369@gmail.com",
  linkedin: "https://www.linkedin.com/in/omar-saleh-018793378",
  github: "https://github.com/omarsaleh10",
  cvPath: "/Omar_Saleh_CV.pdf",
  formSubmitEndpoint: "https://formsubmit.co/ajax/osaleh369@gmail.com",
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

/* ==========================================================================
   1. Toast Notification & Clipboard Helper
   ========================================================================== */

const toastEl = document.querySelector("#toast");
let toastTimeout;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2600);
}

async function copyText(text, successMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showToast(successMsg || `Copied ${text} ✓`);
  } catch {
    showToast(`Email: ${text}`);
  }
}

document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const email = btn.getAttribute("data-copy-email") || PORTFOLIO_CONFIG.email;
    copyText(email, `Copied ${email} to clipboard ✓`);
  });
});

/* ==========================================================================
   2. Sticky Navigation, Mobile Drawer, Scroll Progress & Back-to-Top
   ========================================================================== */

const header = document.querySelector("#header");
const navToggle = document.querySelector("#navToggle");
const navLinks = document.querySelector("#navLinks");
const navOverlay = document.querySelector("#navOverlay");
const navItems = document.querySelectorAll(".nav-links a[href^='#']");
const scrollProgressBar = document.querySelector("#scrollProgressBar");
const backToTop = document.querySelector("#backToTop");

function closeMobileMenu() {
  navToggle?.classList.remove("active");
  navToggle?.setAttribute("aria-expanded", "false");
  navLinks?.classList.remove("open");
  navOverlay?.classList.remove("open");
  document.body.classList.remove("menu-open");
}

navToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("active", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navOverlay?.classList.toggle("open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
});

navOverlay?.addEventListener("click", closeMobileMenu);
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

/* Scroll-Driven Timeline Beam */
const timelineEl = document.querySelector("#experienceTimeline");
const timelineBeam = document.querySelector("#timelineBeam");
const timelineItems = document.querySelectorAll(".timeline-item");

function updateTimelineBeam() {
  if (!timelineEl || !timelineBeam) return;
  const rect = timelineEl.getBoundingClientRect();
  const viewportTrigger = window.innerHeight * 0.62;
  const totalHeight = rect.height || 1;
  const progressPx = Math.max(0, Math.min(totalHeight, viewportTrigger - rect.top));
  const percent = (progressPx / totalHeight) * 100;
  timelineBeam.style.height = `${percent}%`;

  timelineItems.forEach((item) => {
    const itemRect = item.getBoundingClientRect();
    const isReached = itemRect.top <= viewportTrigger + 20;
    item.classList.toggle("active-node", isReached);
  });
}

function onScroll() {
  const scrollY = window.scrollY;
  header?.classList.toggle("scrolled", scrollY > 20);
  backToTop?.classList.toggle("visible", scrollY > 600);

  if (scrollProgressBar) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
    scrollProgressBar.style.width = `${progress}%`;
  }

  updateTimelineBeam();
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", updateTimelineBeam, { passive: true });
onScroll();

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* Active Section Highlight */
const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-32% 0px -56% 0px", threshold: 0 }
);
sections.forEach((section) => sectionObserver.observe(section));

/* ==========================================================================
   4. Scroll Reveal + Kinetic Eyebrow Scramble + Animated Counters
   ========================================================================== */

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#";

function runScramble(el) {
  if (prefersReducedMotion || el.dataset.scrambled === "true") return;
  el.dataset.scrambled = "true";
  const target = el.dataset.text || el.textContent;
  let iteration = 0;

  const timer = setInterval(() => {
    el.textContent = target
      .split("")
      .map((char, index) => {
        if (char === " " || char === "/") return char;
        if (index < iteration) return target[index];
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      })
      .join("");

    iteration += 0.65;
    if (iteration >= target.length) {
      el.textContent = target;
      clearInterval(timer);
    }
  }, 24);
}

const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      entry.target.querySelectorAll(".scramble-text").forEach(runScramble);
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12 }
);
revealElements.forEach((el) => revealObserver.observe(el));

/* Stat Counters */
const counters = document.querySelectorAll("[data-count]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.count);
      const suffix = counter.dataset.suffix || "";

      if (prefersReducedMotion) {
        counter.textContent = `${target}${suffix}`;
        counterObserver.unobserve(counter);
        return;
      }

      const duration = 1150;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.5 }
);
counters.forEach((c) => counterObserver.observe(c));

/* ==========================================================================
   5. Hero Typing Animation
   ========================================================================== */

const typingText = document.querySelector("#typingText");
const typingPhrases = [
  "frontend engineering & UI craft",
  "Next.js & React web platforms",
  "AI assistants & RAG pipelines",
  "scalable full-stack systems",
  "60fps interactive experiences",
];

if (typingText && !prefersReducedMotion) {
  let phraseIdx = 0;
  let charIdx = typingPhrases[0].length;
  let deleting = true;

  function typeLoop() {
    const current = typingPhrases[phraseIdx];
    typingText.textContent = current.slice(0, charIdx);

    if (!deleting && charIdx < current.length) {
      charIdx += 1;
      setTimeout(typeLoop, 58);
      return;
    }
    if (!deleting && charIdx === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1500);
      return;
    }
    if (deleting && charIdx > 0) {
      charIdx -= 1;
      setTimeout(typeLoop, 28);
      return;
    }
    deleting = false;
    phraseIdx = (phraseIdx + 1) % typingPhrases.length;
    setTimeout(typeLoop, 220);
  }

  setTimeout(typeLoop, 1600);
}

/* ==========================================================================
   6. Cursor Glow, Spotlight Cards, 3D Tilt & Magnetic Buttons
   ========================================================================== */

const cursorGlow = document.querySelector(".cursor-glow");
const pointerPos = { x: -9999, y: -9999 };

// Clone marquee tracks once for seamless infinite scroll (desktop & mobile)
document.querySelectorAll("[data-marquee-clone]").forEach((track) => {
  const clone = track.cloneNode(true);
  clone.removeAttribute("data-marquee-clone");
  clone.setAttribute("aria-hidden", "true");
  track.parentElement?.appendChild(clone);
});

// Liquid caustic click/tap ripple on interactive glass controls
if (!prefersReducedMotion) {
  document.querySelectorAll(".skill-pill, .btn, .filter-btn, .nav-resume-btn").forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "liquid-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;
      el.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  });
}

if (hasFinePointer) {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerPos.x = e.clientX;
      pointerPos.y = e.clientY;
      cursorGlow?.style.setProperty("--x", `${e.clientX}px`);
      cursorGlow?.style.setProperty("--y", `${e.clientY}px`);
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    pointerPos.x = -9999;
    pointerPos.y = -9999;
  });

  // Liquid Glass spotlight & prismatic refraction angle per card
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const angle = Math.atan2(y - rect.height / 2, x - rect.width / 2) * (180 / Math.PI) + 90;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
        card.style.setProperty("--liquid-angle", `${angle.toFixed(1)}deg`);
      },
      { passive: true }
    );
  });

  // Subtle damped 3D Tilt on hero terminal & device mockups
  if (!prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty("--rx", `${(-py * 5.5).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${(px * 6.5).toFixed(2)}deg`);
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    // Magnetic Pull Buttons
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener(
        "pointermove",
        (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        },
        { passive: true }
      );

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }
}

/* ==========================================================================
   7. Pointer-Reactive Particle Constellation (Auto-Pauses When Hidden)
   ========================================================================== */

const canvas = document.querySelector("#particleCanvas");
const ctx = canvas?.getContext("2d");
let particles = [];
let particleRaf = null;
let particlesEnabled = !prefersReducedMotion;
let matrixBoostUntil = 0;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createParticles() {
  const count = Math.min(Math.floor(window.innerWidth / 22), 68);
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.6 + 0.7,
    vx: (Math.random() - 0.5) * 0.34,
    vy: (Math.random() - 0.5) * 0.34,
  }));
}

function drawParticles() {
  if (!particlesEnabled || !ctx || document.hidden) {
    particleRaf = null;
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const isMatrix = performance.now() < matrixBoostUntil;
  const dotColor = isMatrix ? "rgba(92, 242, 179, 0.9)" : "rgba(40, 215, 255, 0.72)";
  const lineRgb = isMatrix ? "92, 242, 179" : "40, 215, 255";

  ctx.clearRect(0, 0, w, h);

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    p.x += p.vx * (isMatrix ? 2.4 : 1);
    p.y += p.vy * (isMatrix ? 2.4 : 1);

    if (p.x < 0 || p.x > w) p.vx *= -1;
    if (p.y < 0 || p.y > h) p.vy *= -1;

    // Gentle cursor interaction
    const mdx = p.x - pointerPos.x;
    const mdy = p.y - pointerPos.y;
    const mDist = Math.hypot(mdx, mdy);

    if (mDist < 150 && mDist > 1) {
      const push = (1 - mDist / 150) * 0.45;
      p.x += (mdx / mDist) * push;
      p.y += (mdy / mDist) * push;

      // Connect particle to pointer
      ctx.strokeStyle = `rgba(92, 242, 179, ${(1 - mDist / 150) * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(pointerPos.x, pointerPos.y);
      ctx.stroke();
    }

    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    for (let j = i + 1; j < particles.length; j += 1) {
      const q = particles[j];
      const dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 125) {
        ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / 125) * 0.14})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  }

  particleRaf = requestAnimationFrame(drawParticles);
}

function startParticles() {
  if (!particlesEnabled || !canvas || !ctx) return;
  cancelAnimationFrame(particleRaf);
  resizeCanvas();
  createParticles();
  drawParticles();
}

function toggleParticles() {
  particlesEnabled = !particlesEnabled;
  if (particlesEnabled) {
    startParticles();
    showToast("Ambient particles enabled ✓");
  } else {
    cancelAnimationFrame(particleRaf);
    ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    showToast("Ambient particles paused");
  }
}

if (particlesEnabled) {
  startParticles();
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(startParticles, 180);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && particlesEnabled && !particleRaf) {
      drawParticles();
    }
  });
}

/* ==========================================================================
   8. Interactive Live Hero Terminal
   ========================================================================== */

const terminalOutput = document.querySelector("#terminalOutput");
const terminalForm = document.querySelector("#terminalForm");
const terminalInput = document.querySelector("#terminalInput");
const commandHistory = [];
let historyIndex = -1;

function appendTerminalLine(html, className = "") {
  if (!terminalOutput) return;
  const p = document.createElement("p");
  if (className) p.className = className;
  p.innerHTML = html;
  terminalOutput.appendChild(p);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

const TERMINAL_COMMANDS = {
  help: () => [
    `<span class="t-cyan">Available commands:</span>`,
    `  <span class="t-green">whoami</span>      : profile &amp; graduation status`,
    `  <span class="t-green">skills</span>      : core engineering stack`,
    `  <span class="t-green">experience</span>  : Revival, Robusta, BP`,
    `  <span class="t-green">projects</span>    : jump to featured builds`,
    `  <span class="t-green">cv</span>          : download Omar_Saleh_CV.pdf`,
    `  <span class="t-green">linkedin</span>    : open LinkedIn profile`,
    `  <span class="t-green">github</span>      : open GitHub profile`,
    `  <span class="t-green">contact</span>     : copy email &amp; jump to form`,
    `  <span class="t-green">matrix</span>      : overdrive particle canvas`,
    `  <span class="t-green">clear</span>       : reset terminal output`,
  ],
  whoami: () => [
    `<span class="t-cyan">Omar Saleh</span> | CS &amp; Engineering @ GUC (Class of 2026)`,
    `Roles: Frontend Engineer · Full Stack Developer · AI Systems`,
    `Location: Cairo, Egypt · <span class="t-green">Open to opportunities ✓</span>`,
  ],
  skills: () => [
    `<span class="t-cyan">Frontend:</span> Next.js, React, TypeScript, JavaScript, Tailwind CSS, HTML5/CSS3`,
    `<span class="t-cyan">Backend:</span>  Node.js, Express, MongoDB, Java Spring Boot, RabbitMQ, Docker, SQL`,
    `<span class="t-cyan">AI/CV:</span>    Python, RAG, Knowledge Graphs, LangChain, FastAPI, OpenCV, PyQt`,
  ],
  experience: () => [
    `<span class="t-green">2025</span> Revival | Frontend Engineer (Next.js &amp; TypeScript ERP)`,
    `<span class="t-green">2024</span> Robusta Technology Group | Frontend Intern (React E-Commerce)`,
    `<span class="t-green">2023</span> British Petroleum (BP) | IT Intern (Power Apps &amp; Enterprise IT)`,
  ],
  projects: () => {
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
    return [
      `<span class="t-cyan">01</span> Tablyet Fool Reservation System (Next.js Live)`,
      `<span class="t-cyan">02</span> AI E-Commerce &amp; Shopping Assistant (Next.js + AI Live)`,
      `<span class="t-cyan">03</span> AI Laser Beam Profiler (Python / PyQt / OpenCV)`,
      `<span class="t-muted">+ 4 archive builds (Microservices, KG-RAG, MERN, VHDL). Scrolling ↓</span>`,
    ];
  },
  cv: () => {
    const resolvedCvUrl =
      document.querySelector(".nav-resume-btn")?.getAttribute("href") || PORTFOLIO_CONFIG.cvPath;
    window.open(resolvedCvUrl, "_blank", "noopener,noreferrer");
    return [`<span class="t-green">Opening Omar_Saleh_CV.pdf ✓</span>`];
  },
  linkedin: () => {
    window.open(PORTFOLIO_CONFIG.linkedin, "_blank", "noopener,noreferrer");
    return [`<span class="t-cyan">Opening LinkedIn profile ↗</span>`];
  },
  github: () => {
    window.open(PORTFOLIO_CONFIG.github, "_blank", "noopener,noreferrer");
    return [`<span class="t-cyan">Opening github.com/omarsaleh10 ↗</span>`];
  },
  contact: () => {
    copyText(PORTFOLIO_CONFIG.email, `Copied ${PORTFOLIO_CONFIG.email} ✓`);
    document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
    return [
      `Email copied: <span class="t-green">${PORTFOLIO_CONFIG.email}</span>`,
      `Scrolling to contact section ↓`,
    ];
  },
  email: () => TERMINAL_COMMANDS.contact(),
  matrix: () => {
    matrixBoostUntil = performance.now() + 6500;
    if (!particlesEnabled) toggleParticles();
    showToast("Particle overdrive active for 6s ⚡");
    return [`<span class="t-green">⚡ Matrix overdrive engaged (6.5s)...</span>`];
  },
};

function executeTerminalCommand(rawCmd) {
  const cmd = rawCmd.trim().toLowerCase();
  if (!cmd) return;

  commandHistory.unshift(cmd);
  historyIndex = -1;

  if (cmd === "clear") {
    if (terminalOutput) terminalOutput.innerHTML = "";
    appendTerminalLine(`<span class="t-muted">Terminal cleared. Type 'help' to see commands.</span>`);
    return;
  }

  appendTerminalLine(`<span class="t-prompt">$</span><span class="t-cmd">${cmd}</span>`);

  const handler = TERMINAL_COMMANDS[cmd];
  if (handler) {
    handler().forEach((line) => appendTerminalLine(line));
  } else {
    appendTerminalLine(
      `<span class="t-amber">zsh: command not found: ${cmd}.</span> Try <span class="t-green">help</span>, <span class="t-green">skills</span>, or <span class="t-green">projects</span>.`
    );
  }
}

terminalForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  executeTerminalCommand(terminalInput.value);
  terminalInput.value = "";
});

terminalInput?.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    e.preventDefault();
    if (historyIndex + 1 < commandHistory.length) {
      historyIndex += 1;
      terminalInput.value = commandHistory[historyIndex];
    }
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (historyIndex > 0) {
      historyIndex -= 1;
      terminalInput.value = commandHistory[historyIndex];
    } else {
      historyIndex = -1;
      terminalInput.value = "";
    }
  }
});

document.querySelectorAll(".terminal-chips button[data-cmd]").forEach((chip) => {
  chip.addEventListener("click", () => {
    executeTerminalCommand(chip.dataset.cmd);
    terminalInput?.focus();
  });
});

// Boot Sequence
(function bootTerminal() {
  const bootLines = [
    `<span class="t-prompt">$</span><span class="t-cmd">npm run build-profile --prod</span>`,
    `<span class="t-muted">▸ compiling: Next.js &amp; React interfaces</span>`,
    `<span class="t-muted">▸ linking:   AI semantic search &amp; RAG systems</span>`,
    `<span class="t-muted">▸ verifying: 60fps interactive web motion</span>`,
    `<span class="t-green">✓ ready for opportunities. Type 'help' or click a command below</span>`,
  ];

  if (prefersReducedMotion) {
    bootLines.forEach((line) => appendTerminalLine(line));
    return;
  }

  bootLines.forEach((line, i) => {
    setTimeout(() => appendTerminalLine(line), 180 + i * 210);
  });
})();

/* ==========================================================================
   9. Project Case Studies Data & Slide-Over Drawer (<dialog>)
   ========================================================================== */

const PROJECT_CASE_STUDIES = {
  tablyet: {
    badge: "Featured Workflow · Next.js",
    title: "Tablyet Fool Reservation System",
    overview:
      "Built and deployed a Ramadan Suhoor table booking web app that replaces manual phone and DM bookings with a clear, mobile friendly booking flow.",
    architecture: ["Next.js App Router", "Booking Wizard State", "Live Slot Availability", "Database Layer", "Instant Confirmation"],
    highlights: [
      "<strong>Smooth 4 Step Flow:</strong> Guides guests through Night, Time Slot, Party Size, and Instant Confirmation with zero page reloads.",
      "<strong>Built for Mobile:</strong> Designed comfortable tap targets and clear visual feedback for heavy phone traffic during Ramadan evenings.",
      "<strong>Live Capacity Tracking:</strong> Syncs time slots and table availability to prevent double booking during peak Suhoor hours.",
    ],
    tags: ["Next.js", "React", "Responsive UX", "State Management", "Database Integration", "Vercel"],
    liveUrl: "https://tablyetfool.vercel.app/",
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  "ai-ecommerce": {
    badge: "Featured AI & Web Platform",
    title: "AI E-Commerce Platform & Shopping Assistant",
    overview:
      "A modern full stack clothing storefront combining traditional catalog filters with natural language semantic search and a conversational AI assistant with tool calling.",
    architecture: ["Next.js Storefront", "Natural Language Query", "Hybrid Semantic Search", "AI Assistant Tool Calling", "Direct Cart Actions"],
    highlights: [
      "<strong>Natural Language Discovery:</strong> Shoppers describe styles or occasions in plain English and get matched items alongside color, price, and category filters.",
      "<strong>Conversational Outfit Builder:</strong> Embedded AI assistant drawer recommends coordinated outfits with live pricing totals and quick cart actions.",
      "<strong>Clean Product UI:</strong> Built detailed product pages with color swatches, crisp imagery, and responsive Tailwind layouts.",
    ],
    tags: ["Next.js", "React", "Tailwind CSS", "Semantic Search", "AI Assistant", "E-Commerce"],
    liveUrl: "https://ai-e-commerce-portofolio.vercel.app/",
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  profiler: {
    badge: "Bachelor Engineering Project",
    title: "AI Laser Beam Profiler Software",
    overview:
      "Industrial optical analysis software combining live camera capture, computer vision algorithms, and a custom Python desktop GUI for quantitative laser beam diagnostics.",
    architecture: ["Industrial Camera Feed", "OpenCV Frame Pipeline", "Centroid & Gaussian Analysis", "2D Intensity Heatmap", "PyQt Live GUI"],
    highlights: [
      "<strong>Live Frame Processing:</strong> Built an automated pipeline handling exposure calibration, noise filtering, and precise centroid tracking.",
      "<strong>2D Heatmap Visualization:</strong> Rendered smooth intensity maps and beam metrics inside an intuitive PyQt interface.",
      "<strong>Camera & Software Integration:</strong> Connected low level camera controls directly with analytical plots for lab diagnostics.",
    ],
    tags: ["Python", "PyQt GUI", "OpenCV", "Computer Vision", "Image Processing"],
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  microservices: {
    badge: "Distributed Backend Systems",
    title: "Scalable Microservices & Multi Database Architecture",
    overview:
      "Containerized backend architecture built around decoupled Spring Boot services, asynchronous RabbitMQ messaging, and multiple relational and NoSQL databases.",
    architecture: ["API Gateway", "Spring Boot Services", "RabbitMQ Message Broker", "SQL & NoSQL Databases", "Docker Compose"],
    highlights: [
      "<strong>Asynchronous Messaging:</strong> Decoupled service workflows with RabbitMQ queues to prevent tight coupling and cascading failures.",
      "<strong>Multi Database Persistence:</strong> Paired relational SQL storage with document databases matched to each service's data model.",
      "<strong>Dockerized Setup:</strong> Packaged every service, broker, and database in Docker for simple local and cloud deployment.",
    ],
    tags: ["Java", "Spring Boot", "Docker", "RabbitMQ", "Microservices", "REST APIs", "SQL / NoSQL"],
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  "kg-rag": {
    badge: "AI & Knowledge Systems",
    title: "Knowledge Graph RAG Hotel Assistant",
    overview:
      "Hybrid hospitality assistant combining vector search with structured knowledge graph queries to deliver accurate room, pricing, and amenity answers without hallucinations.",
    architecture: ["User Prompt", "Hybrid Retriever", "Vector Store & Knowledge Graph", "Grounded LLM Context", "FastAPI Response"],
    highlights: [
      "<strong>Grounded Answers:</strong> Combined vector embeddings with explicit graph relationships so room capacities, policies, and amenities stay accurate.",
      "<strong>Entity Resolution:</strong> Parsed detailed hospitality queries into structured graph traversals.",
      "<strong>Clean API Layer:</strong> Exposed FastAPI endpoints ready to integrate with web or chat frontends.",
    ],
    tags: ["Python", "RAG", "Knowledge Graphs", "LangChain", "FastAPI"],
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  mern: {
    badge: "Full Stack Web Platform",
    title: "MERN Stack Web Platform",
    overview:
      "Full stack web application built with MongoDB, Express, React, and Node.js featuring authenticated user flows and modular REST APIs.",
    architecture: ["React Frontend", "JWT Auth Middleware", "Express REST API", "Mongoose ODM", "MongoDB"],
    highlights: [
      "<strong>Auth & Full CRUD:</strong> Built JWT authentication, protected routes, input validation, and complete resource endpoints.",
      "<strong>Modular React UI:</strong> Structured reusable components with responsive layouts and clean state updates.",
    ],
    tags: ["MongoDB", "Express", "React", "Node.js", "JWT Auth", "REST APIs"],
    githubUrl: PORTFOLIO_CONFIG.github,
  },
  "baby-feeder": {
    badge: "Embedded & FPGA Hardware",
    title: "Automated Baby Feeder",
    overview:
      "Embedded hardware automation prototype using VHDL finite state machines wired to breadboard circuitry, optical sensors, and servo dispensing controls.",
    architecture: ["Optical Sensors", "VHDL Finite State Machine", "FPGA Logic Controller", "PWM Driver", "Servo Dispenser"],
    highlights: [
      "<strong>VHDL State Machine:</strong> Implemented deterministic dispensing cycles, safety checks, and sensor feedback in VHDL.",
      "<strong>Circuit Integration:</strong> Wired and tested breadboard electronics, optical sensors, and calibrated servo mechanisms.",
    ],
    tags: ["VHDL", "FPGA / Digital Logic", "Embedded Systems", "Sensors", "Hardware Prototype"],
    githubUrl: PORTFOLIO_CONFIG.github,
  },
};

const caseStudyDrawer = document.querySelector("#caseStudyDrawer");
const drawerBadge = document.querySelector("#drawerBadge");
const drawerTitle = document.querySelector("#drawerTitle");
const drawerBody = document.querySelector("#drawerBody");
const drawerFooter = document.querySelector("#drawerFooter");
const drawerClose = document.querySelector("#drawerClose");

function openCaseStudy(projectId) {
  const data = PROJECT_CASE_STUDIES[projectId];
  if (!data || !caseStudyDrawer) return;

  drawerBadge.textContent = data.badge;
  drawerTitle.textContent = data.title;

  const archHtml = data.architecture
    .map((node, idx) =>
      idx < data.architecture.length - 1
        ? `<span class="arch-node">${node}</span><span class="arch-arrow">→</span>`
        : `<span class="arch-node">${node}</span>`
    )
    .join("");

  const highlightsHtml = data.highlights.map((item) => `<li>${item}</li>`).join("");
  const tagsHtml = data.tags.map((tag) => `<span>${tag}</span>`).join("");

  drawerBody.innerHTML = `
    <div class="drawer-section">
      <h4>Overview</h4>
      <p>${data.overview}</p>
    </div>
    <div class="drawer-section">
      <h4>System Architecture Flow</h4>
      <div class="arch-flow">${archHtml}</div>
    </div>
    <div class="drawer-section">
      <h4>Key Engineering Highlights</h4>
      <ul class="drawer-list">${highlightsHtml}</ul>
    </div>
    <div class="drawer-section">
      <h4>Technologies Used</h4>
      <div class="tags">${tagsHtml}</div>
    </div>
  `;

  drawerFooter.innerHTML = `
    ${
      data.liveUrl
        ? `<a href="${data.liveUrl}" target="_blank" rel="noreferrer" class="project-link primary">Launch Live Demo ↗</a>`
        : ""
    }
    <a href="${data.githubUrl}" target="_blank" rel="noreferrer" class="project-link secondary">View GitHub Profile ↗</a>
  `;

  caseStudyDrawer.showModal();
}

document.querySelectorAll("[data-case-study]").forEach((btn) => {
  btn.addEventListener("click", () => openCaseStudy(btn.dataset.caseStudy));
});

drawerClose?.addEventListener("click", () => caseStudyDrawer.close());
caseStudyDrawer?.addEventListener("click", (e) => {
  if (e.target === caseStudyDrawer) caseStudyDrawer.close();
});

/* ==========================================================================
   10. Project Filter Bar (Gliding Pill) + Skill Cross-Highlighting
   ========================================================================== */

const filterBar = document.querySelector("#projectFilterBar");
const filterGlider = document.querySelector("#filterGlider");
const filterButtons = document.querySelectorAll(".filter-btn");
const allProjectCards = document.querySelectorAll(".project-card[data-project-id]");
const featuredWrap = document.querySelector("#featuredShowcases");
const archiveSection = document.querySelector("#archiveSection");
const projectsEmpty = document.querySelector("#projectsEmpty");
const activeSkillBanner = document.querySelector("#activeSkillBanner");
const activeSkillName = document.querySelector("#activeSkillName");
const clearSkillFilterBtn = document.querySelector("#clearSkillFilter");
const resetFiltersBtn = document.querySelector("#resetFiltersBtn");
const skillPills = document.querySelectorAll(".skill-pill");

let activeCategory = "all";
let activeSkill = "";

function positionFilterGlider() {
  if (!filterBar || !filterGlider) return;
  const activeBtn = filterBar.querySelector(".filter-btn.active");
  if (!activeBtn) return;
  const barRect = filterBar.getBoundingClientRect();
  const btnRect = activeBtn.getBoundingClientRect();
  filterGlider.style.width = `${btnRect.width}px`;
  filterGlider.style.transform = `translateX(${btnRect.left - barRect.left - 5}px)`;
}

function applyProjectFilters() {
  let featuredVisible = 0;
  let archiveVisible = 0;

  allProjectCards.forEach((card) => {
    const categories = (card.dataset.categories || "").split(" ");
    const skills = (card.dataset.skills || "").toLowerCase();

    const matchesCategory = activeCategory === "all" || categories.includes(activeCategory);
    const matchesSkill = !activeSkill || skills.includes(activeSkill.toLowerCase());
    const show = matchesCategory && matchesSkill;

    card.classList.toggle("is-filtered-out", !show);
    if (show) {
      card.classList.remove("filter-pop");
      void card.offsetWidth; // trigger lightweight reflow for animation
      card.classList.add("filter-pop");
      if (card.classList.contains("featured-project")) featuredVisible += 1;
      else archiveVisible += 1;
    }
  });

  if (featuredWrap) featuredWrap.hidden = featuredVisible === 0;
  if (archiveSection) archiveSection.hidden = archiveVisible === 0;
  if (projectsEmpty) projectsEmpty.hidden = featuredVisible + archiveVisible > 0;

  if (activeSkillBanner && activeSkillName) {
    activeSkillBanner.hidden = !activeSkill;
    activeSkillName.textContent = activeSkill;
  }

  skillPills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.skill === activeSkill);
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.filter || "all";
    activeSkill = "";
    filterButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-selected", String(isSelected));
    });
    positionFilterGlider();
    applyProjectFilters();
  });
});

skillPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    const skill = pill.dataset.skill || "";
    activeSkill = activeSkill === skill ? "" : skill;
    activeCategory = "all";
    filterButtons.forEach((b) => {
      const isAll = b.dataset.filter === "all";
      b.classList.toggle("active", isAll);
      b.setAttribute("aria-selected", String(isAll));
    });
    positionFilterGlider();
    applyProjectFilters();

    if (activeSkill) {
      document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
      showToast(`Showing projects built with ${pill.textContent}`);
    }
  });
});

function resetAllFilters() {
  activeCategory = "all";
  activeSkill = "";
  filterButtons.forEach((b) => {
    const isAll = b.dataset.filter === "all";
    b.classList.toggle("active", isAll);
    b.setAttribute("aria-selected", String(isAll));
  });
  positionFilterGlider();
  applyProjectFilters();
}

clearSkillFilterBtn?.addEventListener("click", resetAllFilters);
resetFiltersBtn?.addEventListener("click", resetAllFilters);

window.addEventListener("load", positionFilterGlider);
window.addEventListener("resize", positionFilterGlider, { passive: true });
requestAnimationFrame(positionFilterGlider);

/* ==========================================================================
   11. Featured Project Carousels & Upgraded Multi-Slide Lightbox (<dialog>)
   ========================================================================== */

const featuredCards = document.querySelectorAll(".featured-project");

featuredCards.forEach((card) => {
  const stepPills = card.querySelectorAll(".step-pill");
  const slides = card.querySelectorAll(".carousel-slide");
  const captionEl = card.querySelector(".phone-caption span, .desktop-caption-bar .caption-text");

  if (!stepPills.length || !slides.length) return;

  function setActiveStep(index) {
    stepPills.forEach((pill, idx) => pill.classList.toggle("active", idx === index));
    slides.forEach((slide, idx) => {
      const isActive = idx === index;
      slide.classList.toggle("active", isActive);
      if (isActive && captionEl) {
        captionEl.textContent = slide.getAttribute("data-caption") || "";
      }
    });
  }

  stepPills.forEach((pill) => {
    const handler = () => {
      const targetStep = parseInt(pill.dataset.step, 10);
      if (!Number.isNaN(targetStep)) setActiveStep(targetStep);
    };
    pill.addEventListener("click", handler);
    pill.addEventListener("mouseenter", handler);
  });
});

/* Lightbox Controller */
const lightboxDialog = document.querySelector("#imageLightbox");
const lightboxImg = document.querySelector("#lightboxImg");
const lightboxCaption = document.querySelector("#lightboxCaption");
const lightboxCounter = document.querySelector("#lightboxCounter");
const lightboxExternalLink = document.querySelector("#lightboxExternalLink");
const lightboxClose = document.querySelector("#lightboxClose");
const lightboxPrev = document.querySelector("#lightboxPrev");
const lightboxNext = document.querySelector("#lightboxNext");

let lightboxSlides = [];
let lightboxIndex = 0;

function renderLightboxSlide() {
  const current = lightboxSlides[lightboxIndex];
  if (!current || !lightboxImg) return;

  lightboxImg.src = current.src;
  lightboxImg.alt = current.alt || "Project screenshot";
  if (lightboxCaption) lightboxCaption.textContent = current.caption || current.alt || "";
  if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxSlides.length}`;

  const multiple = lightboxSlides.length > 1;
  if (lightboxPrev) lightboxPrev.hidden = !multiple;
  if (lightboxNext) lightboxNext.hidden = !multiple;
}

function openLightboxGallery(slidesData, startIndex, liveUrl) {
  if (!lightboxDialog || !slidesData.length) return;
  lightboxSlides = slidesData;
  lightboxIndex = Math.max(0, Math.min(startIndex, slidesData.length - 1));

  if (lightboxExternalLink) {
    if (liveUrl) {
      lightboxExternalLink.href = liveUrl;
      lightboxExternalLink.style.display = "inline-flex";
    } else {
      lightboxExternalLink.style.display = "none";
    }
  }

  renderLightboxSlide();
  lightboxDialog.showModal();
}

function stepLightbox(delta) {
  if (lightboxSlides.length <= 1) return;
  lightboxIndex = (lightboxIndex + delta + lightboxSlides.length) % lightboxSlides.length;
  renderLightboxSlide();
}

lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
lightboxNext?.addEventListener("click", () => stepLightbox(1));
lightboxClose?.addEventListener("click", () => lightboxDialog?.close());
lightboxDialog?.addEventListener("click", (e) => {
  if (e.target === lightboxDialog) lightboxDialog.close();
});

window.addEventListener("keydown", (e) => {
  if (!lightboxDialog?.open) return;
  if (e.key === "ArrowLeft") stepLightbox(-1);
  if (e.key === "ArrowRight") stepLightbox(1);
});

featuredCards.forEach((card) => {
  const screens = card.querySelectorAll(".desktop-screen, .phone-screen");
  const expandBtn = card.querySelector(".lightbox-trigger-btn");
  const liveUrl = card.querySelector("a.project-link.primary")?.getAttribute("href") || null;

  function openCardGallery() {
    const slideEls = Array.from(card.querySelectorAll(".carousel-slide"));
    if (!slideEls.length) return;
    const activeIdx = Math.max(
      0,
      slideEls.findIndex((s) => s.classList.contains("active"))
    );
    const data = slideEls.map((s) => ({
      src: s.getAttribute("src"),
      alt: s.getAttribute("alt"),
      caption: s.getAttribute("data-caption") || s.getAttribute("alt"),
    }));
    openLightboxGallery(data, activeIdx, liveUrl);
  }

  screens.forEach((screen) => {
    screen.addEventListener("click", openCardGallery);
    screen.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCardGallery();
      }
    });
  });

  expandBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    openCardGallery();
  });
});

/* ==========================================================================
   11. Contact Form via FormSubmit.co AJAX
   ========================================================================== */

const contactForm = document.querySelector("#contactForm");
const formNote = document.querySelector("#formNote");
const submitBtn = document.querySelector("#contactSubmitBtn");

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!formNote) return;

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !message) {
    formNote.textContent = "Please fill in your name, email, and message.";
    formNote.classList.add("error");
    return;
  }

  formNote.classList.remove("error");
  formNote.textContent = "";

  const label = submitBtn?.querySelector(".btn-label");
  if (submitBtn) submitBtn.disabled = true;
  if (label) label.textContent = "Sending...";

  try {
    const response = await fetch(PORTFOLIO_CONFIG.formSubmitEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: subject ? `[Portfolio] ${subject} (from ${name})` : `Portfolio Contact from ${name}`,
        _template: "table",
        _captcha: "false",
      }),
    });

    const result = await response.json();

    if (response.ok && (result.success === "true" || result.success === true)) {
      formNote.textContent = "Thank you! Your message has been sent directly to Omar ✓";
      showToast("Message sent successfully ✓");
      contactForm.reset();
    } else if (result.message && result.message.toLowerCase().includes("activate")) {
      formNote.textContent = `Please check ${PORTFOLIO_CONFIG.email} to confirm the one-time FormSubmit activation link.`;
    } else {
      throw new Error(result.message || "Failed to deliver message");
    }
  } catch {
    formNote.classList.add("error");
    formNote.textContent = `Could not send automatically. You can email directly at ${PORTFOLIO_CONFIG.email}.`;
  } finally {
    if (submitBtn) submitBtn.disabled = false;
    if (label) label.textContent = "Send Message";
  }
});
