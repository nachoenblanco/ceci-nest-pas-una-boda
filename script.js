(() => {
  const spreads = Array.from(document.querySelectorAll(".spread"));
  const dots = Array.from(document.querySelectorAll(".pager-dot"));
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const coverCard = document.getElementById("coverCard");
  const btnRestart = document.getElementById("btnRestart");
  const viewport = document.getElementById("bookViewport");

  let current = 0;

  function goTo(index) {
    const target = Math.max(0, Math.min(spreads.length - 1, index));
    if (target === current && spreads[current].classList.contains("is-active")) return;

    current = target;
    spreads.forEach((el, i) => {
      el.classList.toggle("is-active", i === current);
      el.classList.toggle("is-prev", i < current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
      dot.setAttribute("aria-current", i === current ? "page" : "false");
    });

    btnPrev.disabled = current === 0;
    btnNext.disabled = current === spreads.length - 1;

    // Reset internal scroll on newly revealed spread
    spreads[current].querySelectorAll(".page-col, .spread-body").forEach((col) => {
      col.scrollTop = 0;
    });
  }

  btnPrev.addEventListener("click", () => goTo(current - 1));
  btnNext.addEventListener("click", () => goTo(current + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => goTo(Number(dot.dataset.goto)));
  });

  if (coverCard) {
    coverCard.addEventListener("click", () => goTo(1));
    coverCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goTo(1);
      }
    });
  }

  if (btnRestart) {
    btnRestart.addEventListener("click", () => goTo(0));
  }

  // Keyboard arrow navigation
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goTo(current + 1);
    if (e.key === "ArrowLeft") goTo(current - 1);
  });

  // Touch swipe navigation
  let touchStartX = 0;
  let touchStartY = 0;

  viewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) goTo(current + 1);
        else goTo(current - 1);
      }
    },
    { passive: true }
  );

  // Fullscreen toggle (shown on browsers that support Fullscreen API)
  const btnFullscreen = document.getElementById("btnFullscreen");
  if (btnFullscreen && document.documentElement.requestFullscreen) {
    btnFullscreen.hidden = false;
    btnFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  // Save / Add to Home Screen (native 1-tap on Android/Chrome, concise guide on iOS)
  const btnInstall = document.getElementById("btnInstall");
  const saveModal = document.getElementById("saveModal");
  const btnCloseSaveModal = document.getElementById("btnCloseSaveModal");
  let deferredInstallPrompt = null;

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstall && !isStandalone) btnInstall.hidden = false;
  });

  if (btnInstall && !isStandalone && isIOS) {
    btnInstall.hidden = false;
  }

  if (btnInstall) {
    btnInstall.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        btnInstall.hidden = true;
      } else if (saveModal) {
        saveModal.hidden = false;
      }
    });
  }

  if (btnCloseSaveModal && saveModal) {
    btnCloseSaveModal.addEventListener("click", () => {
      saveModal.hidden = true;
    });
    saveModal.addEventListener("click", (e) => {
      if (e.target === saveModal) saveModal.hidden = true;
    });
  }

  // Initialize state
  goTo(0);
})();
