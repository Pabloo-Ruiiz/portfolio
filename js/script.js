(() => {
  "use strict";

  const STORAGE = { language: "portfolio-language", theme: "portfolio-theme" };
  const LANGUAGES = ["es", "va", "en"];
  const translations = window.i18n || {};

  const root = document.documentElement;
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const languageButtons = document.querySelectorAll(".language-switcher__button");
  const themeToggle = document.querySelector(".theme-toggle");
  const desktopQuery = window.matchMedia("(min-width: 60em)");

  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        /* Almacenamiento no disponible (modo privado): se ignora. */
      }
    }
  };

  let currentLanguage = LANGUAGES.includes(storage.get(STORAGE.language)) ? storage.get(STORAGE.language) : "es";

  const t = (key, fallback = "") => translations[currentLanguage]?.[key] ?? translations.es?.[key] ?? fallback;

  /* ---------------------------------------------------------------------
     Tema
     --------------------------------------------------------------------- */
  const updateThemeLabel = () => {
    if (!themeToggle) {
      return;
    }
    const isDark = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", t(isDark ? "theme.toLight" : "theme.toDark"));
  };

  const themeColor = document.querySelectorAll('meta[name="theme-color"]');

  const applyTheme = (theme, persist = false) => {
    root.dataset.theme = theme;
    themeColor.forEach((meta) => {
      meta.setAttribute("content", theme === "dark" ? "#0d0e10" : "#f6f5f2");
    });
    if (persist) {
      storage.set(STORAGE.theme, theme);
    }
    updateThemeLabel();
  };

  themeToggle?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });

  /* ---------------------------------------------------------------------
     Idioma
     --------------------------------------------------------------------- */
  const translateAttribute = (selector, datasetKey, apply) => {
    document.querySelectorAll(selector).forEach((element) => {
      const value = t(element.dataset[datasetKey]);
      if (value) {
        apply(element, value);
      }
    });
  };

  const updateMenuLabel = () => {
    if (!menuButton) {
      return;
    }
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-label", t(isOpen ? "nav.menuClose" : "nav.menuToggle"));
  };

  const setLanguage = (language) => {
    currentLanguage = LANGUAGES.includes(language) ? language : "es";
    root.lang = currentLanguage === "va" ? "ca" : currentLanguage;
    root.dataset.lang = currentLanguage;

    translateAttribute("[data-i18n]", "i18n", (element, value) => {
      element.textContent = value;
    });
    translateAttribute("[data-i18n-aria]", "i18nAria", (element, value) => {
      element.setAttribute("aria-label", value);
    });
    translateAttribute("[data-i18n-placeholder]", "i18nPlaceholder", (element, value) => {
      element.setAttribute("placeholder", value);
    });
    translateAttribute("[data-i18n-alt]", "i18nAlt", (element, value) => {
      element.setAttribute("alt", value);
    });

    document.title = t("meta.title", document.title);
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.description"));

    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === currentLanguage));
    });

    updateThemeLabel();
    updateMenuLabel();
    storage.set(STORAGE.language, currentLanguage);
  };

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });

  /* ---------------------------------------------------------------------
     Navegación móvil
     --------------------------------------------------------------------- */
  const setMenu = (open, { restoreFocus = false } = {}) => {
    if (!menuButton || !navigation) {
      return;
    }
    navigation.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    updateMenuLabel();
    if (!open && restoreFocus) {
      menuButton.focus();
    }
  };

  const isMenuOpen = () => menuButton?.getAttribute("aria-expanded") === "true";

  menuButton?.addEventListener("click", () => setMenu(!isMenuOpen()));

  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  /* Cierra el menú si el foco del teclado sale de la cabecera. */
  document.querySelector(".site-header")?.addEventListener("focusout", (event) => {
    if (isMenuOpen() && !event.relatedTarget?.closest?.(".site-header")) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) {
      setMenu(false, { restoreFocus: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (isMenuOpen() && !event.target.closest(".site-header")) {
      setMenu(false);
    }
  });

  desktopQuery.addEventListener?.("change", (event) => {
    if (event.matches) {
      setMenu(false);
    }
  });

  /* ---------------------------------------------------------------------
     Sección activa en la navegación
     --------------------------------------------------------------------- */
  const sections = document.querySelectorAll("main section[id]");

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
  }

  /* ---------------------------------------------------------------------
     Año actual
     --------------------------------------------------------------------- */
  const currentYear = document.querySelector("#current-year");
  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------------------
     Formulario de contacto
     --------------------------------------------------------------------- */
  const form = document.querySelector(".contact-form");
  const statusMessage = document.querySelector(".form-status");

  /* Guarda la clave en data-i18n para que setLanguage la vuelva a traducir. */
  const setTranslatedText = (element, key) => {
    if (key) {
      element.dataset.i18n = key;
      element.textContent = t(key, key);
    } else {
      delete element.dataset.i18n;
      element.textContent = "";
    }
  };

  /* Se vacía y se rellena en el siguiente frame para que los lectores de pantalla
     anuncien también un mensaje repetido. */
  const setStatus = (key, type) => {
    setTranslatedText(statusMessage, null);
    if (key) {
      requestAnimationFrame(() => setTranslatedText(statusMessage, key));
    }
    statusMessage.classList.toggle("is-error", type === "error");
    statusMessage.classList.toggle("is-success", type === "success");
  };

  const setFieldError = (field, key) => {
    const wrapper = field.closest(".field");
    const errorElement = wrapper?.querySelector(".field-error");
    if (errorElement) {
      setTranslatedText(errorElement, key);
    }
    if (key) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    wrapper?.classList.toggle("has-error", Boolean(key));
  };

  const validators = {
    name: (value) => (value.length < 2 ? "form.errors.name" : ""),
    email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "form.errors.email"),
    message: (value) => (value.length < 10 ? "form.errors.message" : "")
  };

  const validateField = (field) => {
    const errorKey = validators[field.name]?.(field.value.trim()) ?? "";
    setFieldError(field, errorKey);
    return !errorKey;
  };

  if (form && statusMessage) {
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = form.querySelector(".contact-form__submit-label");
    const honeypot = form.elements.website;
    const endpoint = form.dataset.formspreeEndpoint || form.action;
    const fields = [form.elements.name, form.elements.email, form.elements.message];

    fields.forEach((field) => {
      field.addEventListener("blur", () => {
        if (field.value.trim() !== "" || field.hasAttribute("aria-invalid")) {
          validateField(field);
        }
      });
      field.addEventListener("input", () => {
        if (field.hasAttribute("aria-invalid")) {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus("", null);

      if (honeypot && honeypot.value.trim() !== "") {
        setStatus("form.status.honeypot", "error");
        return;
      }

      const results = fields.map(validateField);
      if (results.includes(false)) {
        setStatus("form.status.invalid", "error");
        fields[results.indexOf(false)].focus();
        return;
      }

      if (!endpoint || endpoint.includes("tu-form-id")) {
        setStatus("form.status.endpoint", "error");
        return;
      }

      submitButton.disabled = true;
      setTranslatedText(submitLabel, "form.status.sending");
      setStatus("form.status.sending", null);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        form.reset();
        fields.forEach((field) => setFieldError(field, ""));
        setStatus("form.status.success", "success");
      } catch {
        setStatus("form.status.failure", "error");
      } finally {
        submitButton.disabled = false;
        setTranslatedText(submitLabel, "contact.send");
      }
    });
  }

  /* ---------------------------------------------------------------------
     Inicialización
     --------------------------------------------------------------------- */
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  /* El HTML ya está en español: solo se traduce si hay otro idioma guardado
     (evita un segundo cálculo completo de estilos y layout al cargar). */
  if (currentLanguage !== "es") {
    setLanguage(currentLanguage);
  }
})();
