const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const year = document.querySelector("[data-year]");
const particleLayer = document.querySelector("[data-particles]");
const revealItems = document.querySelectorAll(".reveal");
const pickerForm = document.querySelector("[data-picker-form]");
const motionTargets = document.querySelectorAll(".benefit-card, .pc-card, .review-card, .build-showcase");
const heroVisual = document.querySelector(".hero__visual");
const canUsePointerMotion = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const telegramBotToken = "8634003474:AAFe6-n4UKxi3bG1YugI1ofUPqg11TSKNL0";
const telegramChatId = "823695160";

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

const contactPattern = /^(@[a-zA-Z0-9_]{5,32}|\+?[0-9\s\-()]{10,20})$/;
const defaultFormStatus = "";

const setFieldError = (form, name, message = "") => {
  const field = form.elements[name];
  const error = form.querySelector(`[data-error-for="${name}"]`);

  if (!field || !error) return;

  field.classList.toggle("is-invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
};

const setFormStatus = (status, message, type = "") => {
  if (!status) return;

  status.textContent = message;
  status.classList.toggle("is-success", type === "success");
  status.classList.toggle("is-error", type === "error");
};

const validatePickerForm = (form) => {
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const contact = String(formData.get("contact") || "").trim();
  const budget = String(formData.get("budget") || "").trim();
  const errors = {};

  if (name.length < 2) {
    errors.name = "Введите имя минимум из 2 символов.";
  }

  if (!contact) {
    errors.contact = "Укажите телефон или Telegram.";
  } else if (!contactPattern.test(contact)) {
    errors.contact = "Введите телефон или Telegram в формате @username.";
  }

  if (!budget) {
    errors.budget = "Укажите примерный бюджет.";
  }

  ["name", "contact", "budget"].forEach((fieldName) => {
    setFieldError(form, fieldName, errors[fieldName]);
  });

  return Object.keys(errors).length === 0;
};

if (pickerForm) {
  const button = pickerForm.querySelector("button");
  const status = pickerForm.querySelector("[data-form-status]");
  const initialButtonText = button ? button.textContent : "";

  pickerForm.addEventListener("input", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLInputElement) || !field.name) return;

    setFieldError(pickerForm, field.name);
    setFormStatus(status, defaultFormStatus);
  });

  pickerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!button || !validatePickerForm(pickerForm)) {
      setFormStatus(status, "Проверьте поля формы.", "error");
      return;
    }

    button.textContent = "Отправляем...";
    button.disabled = true;
    setFormStatus(status, "Отправляем заявку...");

    try {
      const formData = new FormData(pickerForm);
      const name = String(formData.get("name") || "").trim();
      const contact = String(formData.get("contact") || "").trim();
      const budget = String(formData.get("budget") || "").trim();
      const telegramData = new FormData();

      telegramData.append("chat_id", telegramChatId);
      telegramData.append(
        "text",
        [
          "Новая заявка с сайта",
          "",
          `Имя: ${name}`,
          `Контакт: ${contact}`,
          `Бюджет: ${budget}`,
          `Дата: ${new Date().toLocaleString("ru-RU")}`,
        ].join("\n")
      );
      telegramData.append("disable_web_page_preview", "true");

      await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: "POST",
        body: telegramData,
        mode: "no-cors",
      });

      pickerForm.reset();
      setFormStatus(status, "Заявка отправлена. Скоро свяжемся с вами.", "success");
    } catch (error) {
      setFormStatus(status, error.message || "Не удалось отправить заявку. Попробуйте позже.", "error");
    } finally {
      button.textContent = initialButtonText;
      button.disabled = false;
    }
  });
}

if (canUsePointerMotion && !prefersReducedMotion) {
  let cursorFrame = 0;

  document.addEventListener(
    "pointermove",
    (event) => {
      if (cursorFrame) return;

      cursorFrame = window.requestAnimationFrame(() => {
        const parallaxY = (event.clientY / window.innerHeight - 0.5).toFixed(3);
        heroVisual?.style.setProperty("--parallax-y", parallaxY);
        cursorFrame = 0;
      });
    },
    { passive: true }
  );

  motionTargets.forEach((target) => {
    target.addEventListener("pointermove", (event) => {
      const rect = target.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const x = localX / rect.width;
      const y = localY / rect.height;
      const tiltX = (0.5 - y) * 7;
      const tiltY = (x - 0.5) * 9;

      target.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
      target.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
      target.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
    });

    target.addEventListener("pointerleave", () => {
      target.style.setProperty("--tilt-x", "0deg");
      target.style.setProperty("--tilt-y", "0deg");
      target.style.setProperty("--light-x", "50%");
      target.style.setProperty("--light-y", "45%");
    });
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
