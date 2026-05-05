const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const year = document.querySelector("[data-year]");
const particleLayer = document.querySelector("[data-particles]");
const revealItems = document.querySelectorAll(".reveal");
const pickerForm = document.querySelector("[data-picker-form]");

if (year) {
  year.textContent = new Date().getFullYear();
}

const setHeaderState = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 16);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const closeMenu = () => {
  if (!nav || !menuToggle) return;
  nav.classList.remove("is-open");
  menuToggle.classList.remove("is-active");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
};

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuToggle.classList.toggle("is-active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;

    if (!target) return;
    event.preventDefault();
    closeMenu();

    const headerHeight = header ? header.offsetHeight + 28 : 0;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -70px 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

if (pickerForm) {
  pickerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const button = pickerForm.querySelector("button");
    if (!button) return;

    const initialText = button.textContent;
    button.textContent = "Заявка готова";
    button.disabled = true;

    window.setTimeout(() => {
      button.textContent = initialText;
      button.disabled = false;
      pickerForm.reset();
    }, 2200);
  });
}

const createParticles = () => {
  if (!particleLayer) return;

  const particleCount = window.innerWidth < 700 ? 18 : 34;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.setProperty("--move-x", `${Math.random() * 44 - 22}px`);
    particle.style.setProperty("--move-y", `${Math.random() * -46 - 8}px`);
    particle.style.setProperty("--speed", `${6 + Math.random() * 7}s`);
    particle.style.animationDelay = `${Math.random() * 4}s`;
    particle.style.opacity = `${0.18 + Math.random() * 0.48}`;
    fragment.appendChild(particle);
  }

  particleLayer.replaceChildren(fragment);
};

createParticles();
window.addEventListener("resize", () => {
  window.clearTimeout(window.particleResizeTimer);
  window.particleResizeTimer = window.setTimeout(createParticles, 180);
});
