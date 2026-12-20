const searchInput = document.getElementById("searchInput");
const searchCount = document.getElementById("searchCount");
const toggleRuledBtn = document.getElementById("toggleRuledBtn");
const toggleThemeBtn = document.getElementById("toggleThemeBtn");
const printBtn = document.getElementById("printBtn");
const backToTopBtn = document.getElementById("backToTopBtn");
const noteSections = Array.from(document.querySelectorAll(".note-section"));
const navLinks = Array.from(document.querySelectorAll(".quick-nav a"));

// Restore preferences
if (localStorage.getItem("notes-dark-mode") === "true") {
  document.body.classList.add("dark-mode");
  toggleThemeBtn.textContent = "Light Mode";
  toggleThemeBtn.setAttribute("aria-pressed", "true");
}

if (localStorage.getItem("notes-ruled") === "false") {
  document.body.classList.remove("ruled-on");
  toggleRuledBtn.textContent = "Ruled Lines: OFF";
  toggleRuledBtn.setAttribute("aria-pressed", "false");
}

toggleRuledBtn.addEventListener("click", () => {
  const isOn = document.body.classList.toggle("ruled-on");
  toggleRuledBtn.textContent = isOn ? "Ruled Lines: ON" : "Ruled Lines: OFF";
  toggleRuledBtn.setAttribute("aria-pressed", String(isOn));
  localStorage.setItem("notes-ruled", String(isOn));
});

toggleThemeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  toggleThemeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  toggleThemeBtn.setAttribute("aria-pressed", String(isDark));
  localStorage.setItem("notes-dark-mode", String(isDark));
});

printBtn.addEventListener("click", () => {
  window.print();
});

// Back-to-top visibility
window.addEventListener("scroll", () => {
  if (window.scrollY > 320) {
    backToTopBtn.classList.add("visible");
  } else {
    backToTopBtn.classList.remove("visible");
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Active section highlight in quick-nav
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    }
  },
  { rootMargin: "-25% 0px -65% 0px" }
);

document.querySelectorAll(".notebook-page").forEach((page) => observer.observe(page));

// Search and highlight
function clearHighlights(root) {
  const marks = root.querySelectorAll("mark.search-hit");
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function highlightText(node, regex) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue;
    if (!regex.test(text)) return 0;
    regex.lastIndex = 0;

    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let count = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const mark = document.createElement("mark");
      mark.className = "search-hit";
      mark.textContent = match[0];
      frag.appendChild(mark);
      lastIndex = match.index + match[0].length;
      count++;
    }

    if (lastIndex < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
    node.parentNode.replaceChild(frag, node);
    return count;
  }

  if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "SCRIPT" && node.tagName !== "STYLE") {
    let total = 0;
    Array.from(node.childNodes).forEach((child) => {
      total += highlightText(child, regex);
    });
    return total;
  }

  return 0;
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim();
  let totalHits = 0;

  noteSections.forEach((section) => {
    clearHighlights(section);
    if (!query) {
      section.classList.remove("hidden-by-search");
      return;
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    const hits = highlightText(section, regex);
    totalHits += hits;
    section.classList.toggle("hidden-by-search", hits === 0);
  });

  searchCount.textContent = query ? `${totalHits} match${totalHits === 1 ? "" : "es"}` : "";
});
