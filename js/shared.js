const pageName = document.body.dataset.page;
const currentPageLink = document.querySelector(`[data-nav-page="${pageName}"]`);
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector(".primary-nav");
const dateElement = document.querySelector("[data-current-date]");

if (currentPageLink) {
  currentPageLink.setAttribute("aria-current", "page");
}

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    primaryNav.dataset.open = String(!isOpen);
  });
}

if (dateElement) {
  dateElement.textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}
