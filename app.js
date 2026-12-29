
document.addEventListener("DOMContentLoaded", () => {
  const yearDisplay = document.querySelector(".year");

  if (!yearDisplay) return;

  const yearSelector = document.createElement("select");
  yearSelector.className = "year-select";
  yearSelector.setAttribute("aria-label", "Choose a music year");

  for (let year = 2026; year >= 1900; year--) {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;

    if (year === 1970) {
      option.selected = true;
    }

    yearSelector.appendChild(option);
  }

  yearDisplay.after(yearSelector);

  yearSelector.addEventListener("change", () => {
    yearDisplay.textContent = yearSelector.value;
  });
});
