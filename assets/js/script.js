'use strict';



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

navigationLinks.forEach((link) => {
  link.addEventListener("click", function () {
    const pageName = this.textContent.trim().toLowerCase();

    pages.forEach((page) => {
      page.classList.toggle("active", page.dataset.page === pageName);
    });

    navigationLinks.forEach((nav) => {
      nav.classList.toggle("active", nav === link);
    });

    window.scrollTo(0, 0);
  });
});



// project galleries (grouped screenshots per project)
const projectGalleries = {
  streamarabia: {
    label: "StreamArabia",
    images: [
      "./assets/images/streamarabia/streamarabia-1.png",
      "./assets/images/streamarabia/streamarabia-2.png",
      "./assets/images/streamarabia/streamarabia-3.png",
      "./assets/images/streamarabia/streamarabia-4.png",
      "./assets/images/streamarabia/streamarabia-5.png"
    ]
  },
  spoofer: {
    label: "Spoofer",
    images: [
      "./assets/images/spoofer/spoofer-1.png",
      "./assets/images/spoofer/spoofer-2.png",
      "./assets/images/spoofer/spoofer-3.png",
      "./assets/images/spoofer/spoofer-4.png",
      "./assets/images/spoofer/spoofer-5.png",
      "./assets/images/spoofer/spoofer-6.png"
    ]
  }
};

const galleryRoots = document.querySelectorAll("[data-project-gallery]");
const portfolioModal = document.querySelector("[data-portfolio-modal]");
const portfolioOverlay = document.querySelector("[data-portfolio-overlay]");
const modalCloseBtn = document.querySelector("[data-portfolio-modal-close]");
const modalImg = document.querySelector("[data-portfolio-modal-img]");
const modalCounter = document.querySelector("[data-gallery-modal-counter]");

let activeGallery = null;

const togglePortfolioModal = function () {
  elementToggleFunc(portfolioModal);
  elementToggleFunc(portfolioOverlay);
};

const createGalleryController = function (galleryRoot) {
  const galleryId = galleryRoot.dataset.galleryId;
  const config = projectGalleries[galleryId];

  if (!config) { return null; }

  let galleryIndex = 0;
  const mainImg = galleryRoot.querySelector("[data-gallery-main-img]");
  const counterEl = galleryRoot.querySelector("[data-gallery-counter]");
  const thumbBtns = galleryRoot.querySelectorAll("[data-gallery-index]");

  const setGalleryIndex = function (index, updateModal = false) {
    galleryIndex = (index + config.images.length) % config.images.length;
    const src = config.images[galleryIndex];
    const label = `${config.label} screenshot ${galleryIndex + 1}`;

    mainImg.src = src;
    mainImg.alt = label;
    counterEl.textContent = `${galleryIndex + 1} / ${config.images.length}`;

    thumbBtns.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.galleryIndex) === galleryIndex);
    });

    if (updateModal && modalImg && activeGallery === galleryRoot) {
      modalImg.src = src;
      modalImg.alt = label;
      modalCounter.textContent = `${galleryIndex + 1} / ${config.images.length}`;
    }
  };

  const syncModal = function () {
    if (!modalImg) { return; }
    const src = config.images[galleryIndex];
    const label = `${config.label} screenshot ${galleryIndex + 1}`;
    modalImg.src = src;
    modalImg.alt = label;
    modalCounter.textContent = `${galleryIndex + 1} / ${config.images.length}`;
  };

  const stepGallery = function (delta, updateModal = false) {
    setGalleryIndex(galleryIndex + delta, updateModal);
  };

  galleryRoot.querySelectorAll("[data-gallery-prev]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      stepGallery(-1, activeGallery === galleryRoot);
    });
  });

  galleryRoot.querySelectorAll("[data-gallery-next]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      stepGallery(1, activeGallery === galleryRoot);
    });
  });

  thumbBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      setGalleryIndex(Number(this.dataset.galleryIndex), activeGallery === galleryRoot);
    });
  });

  const openBtn = galleryRoot.querySelector("[data-gallery-open]");
  if (openBtn) {
    openBtn.addEventListener("click", function () {
      activeGallery = galleryRoot;
      syncModal();
      togglePortfolioModal();
    });
  }

  return {
    root: galleryRoot,
    step: function (delta) { stepGallery(delta, true); },
    getIndex: function () { return galleryIndex; }
  };
};

const galleryControllers = [];

galleryRoots.forEach((root) => {
  const controller = createGalleryController(root);
  if (controller) { galleryControllers.push(controller); }
});

if (portfolioModal && galleryControllers.length) {
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", function () {
      togglePortfolioModal();
      activeGallery = null;
    });
  }

  if (portfolioOverlay) {
    portfolioOverlay.addEventListener("click", function () {
      togglePortfolioModal();
      activeGallery = null;
    });
  }

  portfolioModal.querySelectorAll("[data-gallery-prev]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const active = galleryControllers.find((c) => c.root === activeGallery);
      if (active) { active.step(-1); }
    });
  });

  portfolioModal.querySelectorAll("[data-gallery-next]").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const active = galleryControllers.find((c) => c.root === activeGallery);
      if (active) { active.step(1); }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (!portfolioModal.classList.contains("active") || !activeGallery) { return; }

    const active = galleryControllers.find((c) => c.root === activeGallery);
    if (!active) { return; }

    if (e.key === "Escape") {
      togglePortfolioModal();
      activeGallery = null;
    }
    if (e.key === "ArrowLeft") { active.step(-1); }
    if (e.key === "ArrowRight") { active.step(1); }
  });
}