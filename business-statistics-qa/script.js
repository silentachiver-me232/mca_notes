const cards = Array.from(document.querySelectorAll(".qa-card"));
const pills = Array.from(document.querySelectorAll(".pill"));
const paperPills = Array.from(document.querySelectorAll(".paper-pill"));
const searchInput = document.getElementById("searchInput");
const toggleAllAnsBtn = document.getElementById("toggleAllAnsBtn");
const themeBtn = document.getElementById("themeBtn");
const printBtn = document.getElementById("printBtn");
const progressBadge = document.getElementById("progressBadge");

let activeGroup = "all";
let activePaper = "all";
let allHidden = true;
let revisedSet = new Set(JSON.parse(localStorage.getItem("bst-revised") || "[]"));

if (localStorage.getItem("bst-dark") === "true") {
  document.body.classList.add("dark-mode");
  themeBtn.textContent = "Light Mode";
}

function updateProgress() {
  progressBadge.textContent = `Revised: ${revisedSet.size} / ${cards.length}`;
}

cards.forEach((card) => {
  const id = card.dataset.id;
  const checkbox = card.querySelector(".revise-checkbox");
  const ansBtn = card.querySelector(".toggle-ans-btn");
  const body = card.querySelector(".qa-body");

  if (revisedSet.has(id)) {
    card.classList.add("revised");
    checkbox.checked = true;
  }

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      revisedSet.add(id);
      card.classList.add("revised");
    } else {
      revisedSet.delete(id);
      card.classList.remove("revised");
    }
    localStorage.setItem("bst-revised", JSON.stringify(Array.from(revisedSet)));
    updateProgress();
  });

  ansBtn.addEventListener("click", () => {
    const collapsed = body.classList.toggle("collapsed");
    ansBtn.textContent = collapsed ? "Show Answer" : "Hide Answer";
  });
});

updateProgress();

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  cards.forEach((card) => {
    const paperMatch = activePaper === "all" || card.dataset.paper === activePaper;
    const groupMatch = activeGroup === "all" || card.dataset.group === activeGroup;
    const textMatch = !query || card.textContent.toLowerCase().includes(query);
    card.classList.toggle("hidden", !(paperMatch && groupMatch && textMatch));
  });
}

paperPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    paperPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activePaper = pill.dataset.paper;
    applyFilters();
  });
});

pills.forEach((pill) => {
  pill.addEventListener("click", () => {
    pills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeGroup = pill.dataset.group;
    applyFilters();
  });
});

searchInput.addEventListener("input", applyFilters);

toggleAllAnsBtn.addEventListener("click", () => {
  allHidden = !allHidden;
  toggleAllAnsBtn.textContent = allHidden ? "Show All Answers" : "Hide All Answers";
  cards.forEach((card) => {
    const body = card.querySelector(".qa-body");
    const ansBtn = card.querySelector(".toggle-ans-btn");
    body.classList.toggle("collapsed", allHidden);
    ansBtn.textContent = allHidden ? "Show Answer" : "Hide Answer";
  });
});

themeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  localStorage.setItem("bst-dark", String(isDark));
});

printBtn.addEventListener("click", () => window.print());

// Render math with KaTeX auto-render when loaded
document.addEventListener("DOMContentLoaded", () => {
  if (typeof renderMathInElement === "function") {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
});
