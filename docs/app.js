/* ==========================================================================
   Security AI Audit — GitHub Pages Client Script
   Progressive enhancement only: site works cleanly without JS.
   ========================================================================== */

// 1. Conditional Popover API polyfill (only when native support is missing)
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

// 2. Two-state Dark/Light Mode Toggle (synced with <meta name="color-scheme">)
(() => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const toggleBtn = document.getElementById("theme-toggle");
  if (!meta || !toggleBtn) return;

  const STORAGE_KEY = "color-scheme";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const getStored = () => {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return val === "light" || val === "dark" ? val : null;
    } catch {
      return null;
    }
  };

  const applyScheme = (stored) => {
    meta.content = stored ?? "light dark";
  };

  toggleBtn.addEventListener("click", () => {
    const systemScheme = systemDark.matches ? "dark" : "light";
    const rendered = getStored() ?? systemScheme;
    const target = rendered === "dark" ? "light" : "dark";

    let nextStored = target === systemScheme ? null : target;
    try {
      if (nextStored) {
        localStorage.setItem(STORAGE_KEY, nextStored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Even if storage is blocked, apply to the current session
      nextStored = target;
    }
    applyScheme(nextStored);
  });

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      applyScheme(getStored());
    }
  });
})();

// 3. Responsive Header Navigation (switches between inline & native popover)
(() => {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;

  let lastWidth = 0;

  const syncLayout = (force = false) => {
    const width = header.clientWidth;
    const isWide = header.classList.contains("is-wide");
    if (!force && !isWide && width <= lastWidth) {
      lastWidth = width;
      return;
    }
    lastWidth = width;

    const wasOpen = menu.hasAttribute("popover") && menu.matches(":popover-open");
    header.classList.add("is-measuring", "is-wide");
    const fits = inner.scrollWidth <= inner.clientWidth + 1;

    if (fits) {
      menu.removeAttribute("popover");
    } else {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      if (wasOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch {
          // ignore if already open
        }
      }
    }

    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  };

  const ro = new ResizeObserver(() => syncLayout(false));
  ro.observe(header);
  ro.observe(menu);
  syncLayout(true);

  // Close mobile popover when an in-page link is clicked
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") && menu.hasAttribute("popover") && typeof menu.hidePopover === "function") {
      try {
        menu.hidePopover();
      } catch {
        // ignore
      }
    }
  });
})();

// 4. Interactive Demo Switcher (real PowerShell simulation GIFs in docs/media/)
(() => {
  const tabs = document.querySelectorAll(".demo-tab[data-demo-src]");
  const img = document.getElementById("demo-active-img");
  const title = document.getElementById("demo-active-title");
  const desc = document.getElementById("demo-active-desc");
  if (!tabs.length || !img || !title || !desc) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      img.src = tab.dataset.demoSrc;
      img.alt = tab.dataset.demoAlt || tab.dataset.demoTitle || "";
      title.textContent = tab.dataset.demoTitle || "";
      desc.textContent = tab.dataset.demoDesc || "";
    });
  });
})();

// 5. Install Method Switcher
(() => {
  const tabs = document.querySelectorAll(".demo-tab[data-install-target]");
  const panels = document.querySelectorAll(".install-panel");
  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.dataset.installTarget;
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  });
})();

// 6. Copy-to-Clipboard buttons
(() => {
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const block = btn.closest(".code-block");
    const code = block?.querySelector("pre")?.textContent?.trim();
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => {
        btn.textContent = prev;
      }, 1600);
    } catch {
      btn.textContent = "Copy failed";
      setTimeout(() => {
        btn.textContent = "Copy";
      }, 1600);
    }
  });
})();

// 7. Command Reference Live Filter
(() => {
  const input = document.getElementById("cmd-search");
  const rows = document.querySelectorAll("#cmd-table tbody tr");
  const countEl = document.getElementById("cmd-count");
  if (!input || !rows.length || !countEl) return;

  const total = rows.length;
  const update = () => {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    rows.forEach((row) => {
      const match = !q || row.textContent.toLowerCase().includes(q);
      row.hidden = !match;
      if (match) visible += 1;
    });
    countEl.textContent = `${visible} / ${total} commands`;
  };

  input.addEventListener("input", update);
  update();
})();
