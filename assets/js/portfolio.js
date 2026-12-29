// The unfiltered grid and every project link also work without JavaScript.
(() => {
  const filters = document.querySelector(".portfolio-filters");
  if (!filters) return;

  const buttons = filters.querySelectorAll("button");
  const cards = document.querySelectorAll(".portfolio-item");
  const status = document.getElementById("project-count");

  function filterProjects(discipline) {
    let count = 0;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", button.dataset.filter === discipline);
    }
    for (const card of cards) {
      card.hidden = Boolean(discipline && card.dataset.discipline !== discipline);
      if (!card.hidden) count++;
    }
    status.textContent = count + (count === 1 ? " project" : " projects");
  }

  for (const button of buttons) {
    button.addEventListener("click", () => filterProjects(button.dataset.filter));
  }
  filters.hidden = false;
})();
