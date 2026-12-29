const hero = document.querySelector(".hero");
const reelCards = document.querySelectorAll(".reel-card");

hero.addEventListener("pointermove", (event) => {
  if (window.innerWidth < 701) return;

  const bounds = hero.getBoundingClientRect();
  const moveX = (event.clientX - bounds.left) / bounds.width - 0.5;
  const moveY = (event.clientY - bounds.top) / bounds.height - 0.5;

  reelCards.forEach((card, index) => {
    const strength = (index % 4 + 1) * 5;
    card.style.translate = `${moveX * strength}px ${moveY * strength}px`;
  });
});

hero.addEventListener("pointerleave", () => {
  reelCards.forEach((card) => card.style.translate = "0 0");
});

const progressLine = document.querySelector(".progress-line");
const backTop = document.querySelector(".back-top");

window.addEventListener("scroll", () => {
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressLine.style.transform = `scaleX(${pageHeight ? window.scrollY / pageHeight : 0})`;
  backTop.classList.toggle("show", window.scrollY > 650);
}, { passive: true });

const gallery = document.querySelector("#gallery");
const photos = [...gallery.querySelectorAll(".photo")];
const filters = document.querySelectorAll(".filter[data-filter]");
const searchInput = document.querySelector("#search");
const emptyMessage = document.querySelector("#empty");
const savedFilter = document.querySelector("#savedFilter");
const savedCount = document.querySelector("#savedCount");
const resultCount = document.querySelector("#resultCount");
const sortPhotos = document.querySelector("#sortPhotos");

let activeCategory = "all";
let showSavedOnly = false;
let savedPhotos = [];

try {
  savedPhotos = JSON.parse(localStorage.getItem("easSavedPhotos")) || [];
} catch (error) {
  savedPhotos = [];
}

function saveList() {
  try {
    localStorage.setItem("easSavedPhotos", JSON.stringify(savedPhotos));
  } catch (error) {
    // The gallery still works if browser storage is unavailable.
  }
}

function updateSavedCount() {
  savedCount.textContent = savedPhotos.length;
}

function sortGallery() {
  const direction = sortPhotos.value;

  const orderedPhotos = [...photos].sort((a, b) => {
    if (direction === "az") return a.dataset.title.localeCompare(b.dataset.title);
    if (direction === "za") return b.dataset.title.localeCompare(a.dataset.title);
    return photos.indexOf(a) - photos.indexOf(b);
  });

  orderedPhotos.forEach((photo) => gallery.appendChild(photo));
}

function filterPhotos() {
  const searchText = searchInput.value.trim().toLowerCase();
  let count = 0;

  photos.forEach((photo) => {
    const categoryMatch = activeCategory === "all" || photo.dataset.category === activeCategory;
    const details = `${photo.dataset.title} ${photo.dataset.place} ${photo.dataset.category}`.toLowerCase();
    const searchMatch = details.includes(searchText);
    const savedMatch = !showSavedOnly || savedPhotos.includes(photo.dataset.title);
    const show = categoryMatch && searchMatch && savedMatch;

    photo.classList.toggle("hidden", !show);
    if (show) count++;
  });

  resultCount.textContent = `${count} ${count === 1 ? "photograph" : "photographs"}`;
  emptyMessage.style.display = count ? "none" : "block";
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter;
    showSavedOnly = false;
    savedFilter.classList.remove("active");
    savedFilter.setAttribute("aria-pressed", "false");

    filters.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    filterPhotos();
  });
});

savedFilter.addEventListener("click", () => {
  showSavedOnly = !showSavedOnly;
  savedFilter.classList.toggle("active", showSavedOnly);
  savedFilter.setAttribute("aria-pressed", String(showSavedOnly));

  if (showSavedOnly) {
    filters.forEach((item) => item.classList.remove("active"));
  } else {
    document.querySelector('.filter[data-filter="all"]').classList.add("active");
  }

  activeCategory = "all";
  filterPhotos();
});

searchInput.addEventListener("input", filterPhotos);
sortPhotos.addEventListener("change", () => {
  sortGallery();
  filterPhotos();
});

photos.forEach((photo) => {
  const button = photo.querySelector(".save");
  const title = photo.dataset.title;

  if (savedPhotos.includes(title)) {
    button.classList.add("saved");
    button.textContent = "♥";
  }

  button.addEventListener("click", () => {
    if (savedPhotos.includes(title)) {
      savedPhotos = savedPhotos.filter((item) => item !== title);
      button.classList.remove("saved");
      button.textContent = "♡";
    } else {
      savedPhotos.push(title);
      button.classList.add("saved");
      button.textContent = "♥";
    }

    saveList();
    updateSavedCount();

    if (showSavedOnly) filterPhotos();
  });
});

updateSavedCount();

const viewer = document.querySelector("#viewer");
const viewerImage = document.querySelector("#viewerImage");
const viewerTitle = document.querySelector("#viewerTitle");
const viewerCategory = document.querySelector("#viewerCategory");
const viewerPlace = document.querySelector("#viewerPlace");
const viewerCount = document.querySelector("#viewerCount");
let currentIndex = 0;
let currentList = [];
let touchStartX = 0;

function visiblePhotos() {
  return photos.filter((photo) => !photo.classList.contains("hidden"));
}

function showPhoto(index) {
  currentList = visiblePhotos();
  if (!currentList.length) return;

  currentIndex = (index + currentList.length) % currentList.length;
  const photo = currentList[currentIndex];
  const image = photo.querySelector("img");

  viewerImage.src = image.currentSrc || image.src;
  viewerImage.alt = image.alt;
  viewerTitle.textContent = photo.dataset.title;
  viewerCategory.textContent = photo.dataset.category.toUpperCase();
  viewerPlace.textContent = photo.dataset.place;
  viewerCount.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(currentList.length).padStart(2, "0")}`;

  viewer.classList.add("open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  document.querySelector("#closeViewer").focus();
}

function closeViewer() {
  viewer.classList.remove("open");
  viewer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  viewerImage.classList.remove("zoomed");
}

function stepPhoto(amount) {
  showPhoto(currentIndex + amount);
}

photos.forEach((photo) => {
  photo.querySelector(".photo-image").addEventListener("click", () => {
    showPhoto(visiblePhotos().indexOf(photo));
  });
});

reelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const photo = photos[Number(card.dataset.index)];
    showPhoto(visiblePhotos().indexOf(photo));
  });
});

document.querySelector("#closeViewer").addEventListener("click", closeViewer);
document.querySelector("#prev").addEventListener("click", () => stepPhoto(-1));
document.querySelector("#next").addEventListener("click", () => stepPhoto(1));

viewer.addEventListener("click", (event) => {
  if (event.target === viewer) closeViewer();
});

viewerImage.addEventListener("click", () => viewerImage.classList.toggle("zoomed"));

viewer.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

viewer.addEventListener("touchend", (event) => {
  const touchEndX = event.changedTouches[0].clientX;
  const difference = touchEndX - touchStartX;

  if (Math.abs(difference) > 55) {
    stepPhoto(difference > 0 ? -1 : 1);
  }
}, { passive: true });

document.addEventListener("keydown", (event) => {
  if (!viewer.classList.contains("open")) return;
  if (event.key === "Escape") closeViewer();
  if (event.key === "ArrowLeft") stepPhoto(-1);
  if (event.key === "ArrowRight") stepPhoto(1);
});

const themeToggle = document.querySelector("#themeToggle");

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const lightMode = document.body.classList.contains("light");
  try {
    localStorage.setItem("easColourMode", lightMode ? "light" : "dark");
  } catch (error) {
    // Theme switching still works for this visit.
  }
  themeToggle.textContent = lightMode ? "☀" : "◐";
});

try {
  if (localStorage.getItem("easColourMode") === "light") {
    document.body.classList.add("light");
    themeToggle.textContent = "☀";
  }
} catch (error) {
  // Keep the default dark theme if storage is blocked.
}

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

photos.forEach((photo) => revealObserver.observe(photo));

const backupImages = {
  nature: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85",
  travel: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=85",
  wildlife: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=1000&q=85",
  automobiles: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85"
};

document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("load", () => {
    image.closest(".photo")?.classList.remove("is-loading");
  });

  image.addEventListener("error", () => {
    if (image.dataset.backup) return;

    image.dataset.backup = "yes";
    const photo = image.closest(".photo");
    const category = photo ? photo.dataset.category : "nature";
    image.src = backupImages[category];
  });
});
