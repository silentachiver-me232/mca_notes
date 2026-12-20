const PAGE_FILES = [
  "IMG20261220194101.jpg", "IMG20261220194110.jpg", "IMG20261220194117.jpg", "IMG20261220194126.jpg",
  "IMG20261220194145.jpg", "IMG20261220194151.jpg", "IMG20261220194156.jpg", "IMG20261220194205.jpg",
  "IMG20261220194213.jpg", "IMG20261220194236.jpg", "IMG20261220194305.jpg", "IMG20261220194330.jpg",
  "IMG20261220194341.jpg", "IMG20261220194355.jpg", "IMG20261220194415.jpg", "IMG20261220194423.jpg",
  "IMG20261220194432.jpg", "IMG20261220194441.jpg", "IMG20261220194448.jpg", "IMG20261220194458.jpg",
  "IMG20261220194507.jpg", "IMG20261220194519.jpg", "IMG20261220194527.jpg", "IMG20261220194538.jpg",
  "IMG20261220194549.jpg", "IMG20261220194557.jpg", "IMG20261220194608.jpg", "IMG20261220194619.jpg",
  "IMG20261220194629.jpg", "IMG20261220194640.jpg", "IMG20261220194650.jpg", "IMG20261220194658.jpg",
  "IMG20261220194708.jpg", "IMG20261220194715.jpg", "IMG20261220194725.jpg", "IMG20261220194733.jpg",
  "IMG20261220194740.jpg", "IMG20261220194747.jpg", "IMG20261220194754.jpg", "IMG20261220194801.jpg",
  "IMG20261220194809.jpg", "IMG20261220194819.jpg"
];

const pagesContainer = document.getElementById("pagesContainer");
const thumbList = document.getElementById("thumbList");
const pageInput = document.getElementById("pageInput");
const totalPagesEl = document.getElementById("totalPages");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const fitWidthBtn = document.getElementById("fitWidthBtn");
const zoomLabel = document.getElementById("zoomLabel");
const viewModeBtn = document.getElementById("viewModeBtn");
const enhanceBtn = document.getElementById("enhanceBtn");
const rawPdfBtn = document.getElementById("rawPdfBtn");
const rawPdfFrame = document.getElementById("rawPdfFrame");
const bookmarkBtn = document.getElementById("bookmarkBtn");
const themeBtn = document.getElementById("themeBtn");
const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
const sidebar = document.getElementById("sidebar");
const tabAllBtn = document.getElementById("tabAllBtn");
const tabBookmarksBtn = document.getElementById("tabBookmarksBtn");
const notePageNum = document.getElementById("notePageNum");
const pageNotesInput = document.getElementById("pageNotesInput");
const saveStatus = document.getElementById("saveStatus");

let currentPage = 1;
let zoomPercent = 100;
let singlePageMode = false;
let showBookmarksOnly = false;
let bookmarks = new Set(JSON.parse(localStorage.getItem("pdf-bookmarks") || "[]"));
let pageNotes = JSON.parse(localStorage.getItem("pdf-page-notes") || "{}");

totalPagesEl.textContent = String(PAGE_FILES.length);
pageInput.max = String(PAGE_FILES.length);

function renderPages() {
  pagesContainer.innerHTML = "";
  thumbList.innerHTML = "";

  PAGE_FILES.forEach((file, index) => {
    const pageNum = index + 1;
    const src = `../notes/${file}`;

    const card = document.createElement("section");
    card.className = "page-card";
    card.id = `page-${pageNum}`;
    card.innerHTML = `
      <div class="page-header">
        <span>Page ${pageNum} of ${PAGE_FILES.length}</span>
        <span>${file}</span>
      </div>
      <img src="${src}" alt="Notes Page ${pageNum}" loading="lazy" />
    `;
    pagesContainer.appendChild(card);

    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "thumb-item";
    thumb.dataset.page = String(pageNum);
    thumb.innerHTML = `
      <img src="${src}" alt="Thumbnail ${pageNum}" loading="lazy" />
      <div class="thumb-label">Page ${pageNum}</div>
    `;
    thumb.addEventListener("click", () => goToPage(pageNum));
    thumbList.appendChild(thumb);
  });
}

function updateUI() {
  pageInput.value = String(currentPage);
  notePageNum.textContent = String(currentPage);
  pageNotesInput.value = pageNotes[currentPage] || "";

  const isBookmarked = bookmarks.has(currentPage);
  bookmarkBtn.textContent = isBookmarked ? "★ Bookmarked" : "☆ Bookmark";
  bookmarkBtn.classList.toggle("active", isBookmarked);
  tabBookmarksBtn.textContent = `Bookmarks (${bookmarks.size})`;

  document.querySelectorAll(".page-card").forEach((card, idx) => {
    const pageNum = idx + 1;
    card.classList.toggle("hidden", singlePageMode && pageNum !== currentPage);
  });

  document.querySelectorAll(".thumb-item").forEach((thumb) => {
    const pageNum = Number(thumb.dataset.page);
    thumb.classList.toggle("active", pageNum === currentPage);
    thumb.classList.toggle("hidden", showBookmarksOnly && !bookmarks.has(pageNum));
  });
}

function goToPage(pageNum) {
  currentPage = Math.max(1, Math.min(PAGE_FILES.length, pageNum));
  updateUI();
  const target = document.getElementById(`page-${currentPage}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function applyZoom() {
  const widthPx = Math.round((760 * zoomPercent) / 100);
  pagesContainer.style.setProperty("--page-width", `${widthPx}px`);
  zoomLabel.textContent = `${zoomPercent}%`;
}

prevPageBtn.addEventListener("click", () => goToPage(currentPage - 1));
nextPageBtn.addEventListener("click", () => goToPage(currentPage + 1));

pageInput.addEventListener("change", () => {
  const val = parseInt(pageInput.value, 10);
  if (!Number.isNaN(val)) goToPage(val);
});

zoomInBtn.addEventListener("click", () => {
  zoomPercent = Math.min(200, zoomPercent + 15);
  applyZoom();
});

zoomOutBtn.addEventListener("click", () => {
  zoomPercent = Math.max(50, zoomPercent - 15);
  applyZoom();
});

fitWidthBtn.addEventListener("click", () => {
  zoomPercent = 100;
  applyZoom();
});

viewModeBtn.addEventListener("click", () => {
  singlePageMode = !singlePageMode;
  viewModeBtn.textContent = singlePageMode ? "Scroll All" : "Single Page";
  viewModeBtn.classList.toggle("active", singlePageMode);
  updateUI();
});

enhanceBtn.addEventListener("click", () => {
  const on = document.body.classList.toggle("enhance-on");
  enhanceBtn.classList.toggle("active", on);
});

rawPdfBtn.addEventListener("click", () => {
  const showRaw = rawPdfFrame.classList.toggle("hidden") === false;
  pagesContainer.classList.toggle("hidden", showRaw);
  rawPdfBtn.classList.toggle("active", showRaw);
});

bookmarkBtn.addEventListener("click", () => {
  if (bookmarks.has(currentPage)) {
    bookmarks.delete(currentPage);
  } else {
    bookmarks.add(currentPage);
  }
  localStorage.setItem("pdf-bookmarks", JSON.stringify(Array.from(bookmarks)));
  updateUI();
});

tabAllBtn.addEventListener("click", () => {
  showBookmarksOnly = false;
  tabAllBtn.classList.add("active");
  tabBookmarksBtn.classList.remove("active");
  updateUI();
});

tabBookmarksBtn.addEventListener("click", () => {
  showBookmarksOnly = true;
  tabBookmarksBtn.classList.add("active");
  tabAllBtn.classList.remove("active");
  updateUI();
});

themeBtn.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-mode");
  themeBtn.textContent = isLight ? "Dark" : "Light";
});

toggleSidebarBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

pageNotesInput.addEventListener("input", () => {
  pageNotes[currentPage] = pageNotesInput.value;
  localStorage.setItem("pdf-page-notes", JSON.stringify(pageNotes));
  saveStatus.textContent = "Saved";
});

document.addEventListener("keydown", (e) => {
  if (document.activeElement === pageNotesInput || document.activeElement === pageInput) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") goToPage(currentPage + 1);
  if (e.key === "ArrowLeft" || e.key === "PageUp") goToPage(currentPage - 1);
});

renderPages();
applyZoom();
updateUI();
