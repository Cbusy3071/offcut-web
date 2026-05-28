/* ─────────────────────────────────────────────────────────────
   Offcut — main script
   ───────────────────────────────────────────────────────────── */

const header     = document.querySelector("[data-header]");
const nav        = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const pilotForm  = document.querySelector("[data-pilot-form]");
const formNote   = document.querySelector("[data-form-note]");
const wasteInput  = document.querySelector("#waste-value");
const marginInput = document.querySelector("#margin-value");
const marginOutput      = document.querySelector("#margin-output");
const wasteAvoidedOutput  = document.querySelector("#waste-avoided");
const profitProtectedOutput = document.querySelector("#profit-protected");
const pilotRoiOutput = document.querySelector("#pilot-roi");

const PILOT_EMAIL          = "hello@offcut.app";
const WASTE_REDUCTION_RATE = 0.5404;
const PROFIT_PROTECTION_RATE = 0.2375;
const PILOT_FEE = 500;

const currency = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});


/* ── Header scroll state ── */
function updateHeader() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}


/* ── Mobile menu ── */
function toggleMenu() {
  if (!header || !menuToggle) return;
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  header.classList.toggle("is-open", !expanded);
}

function closeMenu() {
  if (!header || !menuToggle) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  header.classList.remove("is-open");
}


/* ── Active nav link tracking ── */
const sections   = document.querySelectorAll("section[id]");
const navLinks   = document.querySelectorAll("[data-nav-link]");

function updateActiveNav() {
  let active = "";
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) active = sec.id;
  });
  navLinks.forEach(link => {
    const href = link.getAttribute("href")?.replace("#", "");
    link.classList.toggle("is-active", href === active);
  });
}


/* ── Calculator ── */
function updateCalculator() {
  if (!wasteInput || !marginInput) return;

  const wasteValue = Math.max(Number(wasteInput.value) || 0, 0);
  const margin = Number(marginInput.value) || 0;
  const wasteAvoided = wasteValue * WASTE_REDUCTION_RATE;
  const marginAdjustment = Math.max(0.78, Math.min(1.18, margin / 38));
  const profitProtected = wasteValue * PROFIT_PROTECTION_RATE * marginAdjustment;
  const roi = PILOT_FEE > 0 ? profitProtected / PILOT_FEE : 0;

  marginOutput.textContent = `${margin}%`;
  wasteAvoidedOutput.textContent = currency.format(wasteAvoided);
  profitProtectedOutput.textContent = currency.format(profitProtected);
  pilotRoiOutput.textContent = `${roi.toFixed(1)}x`;

  // Update visual bar chart
  const savedPct    = wasteValue > 0 ? (wasteAvoided / wasteValue) * 100 : 54;
  const remainPct   = 100 - savedPct;

  const barSaved     = document.querySelector("#chart-bar-saved");
  const barRemaining = document.querySelector("#chart-bar-remaining");
  const valBefore    = document.querySelector("#chart-val-before");
  const valAfter     = document.querySelector("#chart-val-after");

  if (barSaved)     barSaved.style.width     = `${savedPct}%`;
  if (barRemaining) barRemaining.style.width = `${remainPct}%`;
  if (valBefore)    valBefore.textContent    = currency.format(wasteValue);
  if (valAfter)     valAfter.textContent     = currency.format(wasteAvoided) + " saved";
}


/* ── Pilot form ── */
function handlePilotSubmit(event) {
  event.preventDefault();
  if (!pilotForm || !formNote) return;

  const data = new FormData(pilotForm);
  const body = [
    "Hi Offcut,",
    "",
    "I would like to discuss a pilot.",
    "",
    `Name: ${data.get("name") || ""}`,
    `Email: ${data.get("email") || ""}`,
    `Business type: ${data.get("business") || ""}`,
    `Rough monthly waste value: ${data.get("waste") || ""}`,
  ].join("\n");

  const mailto = `mailto:${PILOT_EMAIL}?subject=${encodeURIComponent("Offcut pilot enquiry")}&body=${encodeURIComponent(body)}`;
  formNote.textContent = "Opening an email draft with your details…";
  formNote.classList.add("is-success");
  window.location.href = mailto;
}


/* ── Retailer tabs ── */
function initTabs() {
  const tabs   = document.querySelectorAll("[data-tab]");
  const boards = document.querySelectorAll("[data-board]");
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      boards.forEach(b => {
        b.hidden = true;
        b.removeAttribute("aria-selected");
      });

      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      const board = document.querySelector(`[data-board="${target}"]`);
      if (board) board.hidden = false;
    });
  });
}


/* ── Counter animation ── */
function animateCount(el) {
  const raw    = el.textContent.trim();
  const suffix = el.dataset.suffix || "";
  const target = parseFloat(el.dataset.counter || raw.replace(/[^0-9.]/g, ""));
  if (isNaN(target)) return;

  const isDecimal = target % 1 !== 0;
  const duration  = 1400;
  const start     = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = eased * target;
    el.textContent = (isDecimal ? current.toFixed(1) : Math.round(current)) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initCounters() {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll("[data-counter]").forEach(el => counterObserver.observe(el));
}


/* ── Scroll reveal ── */
function initScrollReveal() {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -48px 0px" });

  document.querySelectorAll("[data-animate]").forEach(el => revealObserver.observe(el));
}


/* ── Smooth details/summary ── */
function initDetails() {
  document.querySelectorAll("details").forEach(details => {
    details.addEventListener("toggle", () => {
      // native toggle is fine; CSS handles the visual
    });
  });
}


/* ── Sticky CTA visibility ── */
function initStickyCta() {
  const cta   = document.querySelector(".sticky-cta");
  const pilot = document.querySelector("#pilot");
  if (!cta || !pilot) return;

  const obs = new IntersectionObserver(([entry]) => {
    cta.style.display = entry.isIntersecting ? "none" : "";
  }, { threshold: 0.1 });

  obs.observe(pilot);
}


/* ── Init ── */
window.addEventListener("scroll", () => { updateHeader(); updateActiveNav(); }, { passive: true });
menuToggle?.addEventListener("click", toggleMenu);
nav?.addEventListener("click", (e) => { if (e.target instanceof HTMLAnchorElement) closeMenu(); });
wasteInput?.addEventListener("input", updateCalculator);
marginInput?.addEventListener("input", updateCalculator);
pilotForm?.addEventListener("submit", handlePilotSubmit);

updateHeader();
updateCalculator();
initTabs();
initCounters();
initScrollReveal();
initDetails();
initStickyCta();
