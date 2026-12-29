// Native details work on touch and keyboard. Mouse users can also hover.
(() => {
  const mentors = document.querySelectorAll(".mentor");
  const nav = document.getElementById("mainNav");

  function positionPanel(mentor) {
    const panel = mentor.querySelector(".mentor-info");
    const {top, bottom} = mentor.getBoundingClientRect();
    const above = top - nav.offsetHeight - 12;
    const below = window.innerHeight - bottom - 12;
    const openAbove = below < panel.scrollHeight + 2 && above > below;
    mentor.classList.toggle("open-above", openAbove);
    panel.style.setProperty("--available", Math.max(100, openAbove ? above : below) + "px");
  }

  window.addEventListener("resize", () => {
    for (const mentor of mentors) {
      if (mentor.open) positionPanel(mentor);
    }
  });

  for (const mentor of mentors) {
    const summary = mentor.querySelector("summary");
    const panel = mentor.querySelector(".mentor-info");
    let hovering = false;

    summary.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      mentor.open = true;
    });
    summary.addEventListener("click", event => {
      if (hovering && event.detail) event.preventDefault();
    });
    mentor.addEventListener("toggle", () => {
      if (!mentor.open) return;
      for (const other of mentors) {
        if (other !== mentor) other.open = false;
      }
      positionPanel(mentor);
    });
    mentor.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse") return;
      hovering = false;
      if (!panel.contains(document.activeElement)) mentor.open = false;
    });
    mentor.addEventListener("focusout", event => {
      if (!mentor.contains(event.relatedTarget) && !hovering) mentor.open = false;
    });
  }
  document.addEventListener("pointerdown", event => {
    for (const mentor of mentors) {
      if (!mentor.contains(event.target)) mentor.open = false;
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    for (const mentor of mentors) {
      if (!mentor.open) continue;
      if (mentor.contains(document.activeElement)) mentor.querySelector("summary").focus();
      mentor.open = false;
    }
  });
})();
