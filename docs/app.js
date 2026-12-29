/* ==========================================================================
   Security AI Audit — Progressive Enhancement Script
   ========================================================================== */

if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

// Responsive Header Navigation (inline <-> native popover)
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
        try { menu.showPopover(); } catch {}
      }
    }

    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  };

  const ro = new ResizeObserver(() => syncLayout(false));
  ro.observe(header);
  ro.observe(menu);
  syncLayout(true);

  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") && menu.hasAttribute("popover") && typeof menu.hidePopover === "function") {
      try { menu.hidePopover(); } catch {}
    }
  });
})();

// Animated SSH Console Switcher
(() => {
  const tabs = document.querySelectorAll(".console-tab[data-demo-src]");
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

// Install Method Switcher
(() => {
  const tabs = document.querySelectorAll(".console-tab[data-install-target]");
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

// Copy-to-Clipboard
(() => {
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const block = btn.closest(".ssh-box");
    const code = block?.querySelector("pre")?.textContent?.trim();
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = prev; }, 1500);
    } catch {
      btn.textContent = "Failed";
      setTimeout(() => { btn.textContent = "Copy"; }, 1500);
    }
  });
})();

// Command Reference Filter (used on Hub page)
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
