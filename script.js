// Signale au CSS que le JS est actif (active les animations d'apparition)
document.documentElement.classList.add("js");

// ===== Année dans le footer =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Menu mobile =====
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");

function setMenu(open) {
  links.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  document.body.style.overflow = open ? "hidden" : "";
}

toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && links.classList.contains("is-open")) {
    setMenu(false);
    toggle.focus();
  }
});

// ===== Barre de nav fixe : fond au scroll + section en cours surlignée =====
const nav = document.getElementById("nav");
const navLinks = [...links.querySelectorAll('a[href^="#"]')];
const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

function setActive(id) {
  navLinks.forEach((a) => {
    const active = a.getAttribute("href") === `#${id}`;
    a.classList.toggle("is-active", active);
    if (active) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

const progress = document.getElementById("scrollProgress");
const toTop = document.getElementById("toTop");

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("nav--scrolled", y > 20);

  // Barre de progression de lecture + bouton « retour en haut »
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  toTop.classList.toggle("is-shown", y > window.innerHeight * 0.8);

  // Section active = la dernière dont le haut a dépassé le tiers supérieur de l'écran.
  // En bas de page, la dernière section (Contact) est forcée, même si elle est courte.
  const line = nav.offsetHeight + window.innerHeight * 0.3;
  let current = "";
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= line) current = s.id;
  });
  const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
  if (atBottom && sections.length) current = sections[sections.length - 1].id;
  setActive(current); // "" en haut de page (hero) : aucun lien actif
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

// ===== Apparition des éléments au scroll =====
// Rang de chaque enfant d'un .stagger, pour l'apparition en cascade
document.querySelectorAll(".stagger").forEach((list) => {
  [...list.children].forEach((child, i) => child.style.setProperty("--i", i));
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add("is-visible");
        revealObserver.unobserve(el);
        // Cascade terminée : on retire les délais pour que le survol réagisse aussitôt
        setTimeout(() => el.classList.add("is-done"), 1600);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ===== Effet machine à écrire dans le hero =====
// Modifie cette liste pour changer les phrases affichées
const phrases = [
  "des interfaces Vue.js",
  "des applications web",
  "des back-ends Symfony",
  "des API avec NestJS",
];

const typed = document.getElementById("typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typed && !reduceMotion) {
  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let deleting = true;

  function tick() {
    const current = phrases[phraseIndex];
    charIndex += deleting ? -1 : 1;
    typed.textContent = current.slice(0, charIndex);

    let delay = deleting ? 40 : 80;
    if (!deleting && charIndex === current.length) {
      delay = 2000;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  }

  setTimeout(tick, 2500);
}

// ===== Copier l'adresse e-mail =====
const copyBtn = document.getElementById("copyEmail");
const copyLabel = document.getElementById("copyLabel");
const copyIcon = document.getElementById("copyIcon").querySelector("use");

copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    copyLabel.textContent = "Adresse copiée";
  } catch {
    // Presse-papiers indisponible : on sélectionne l'adresse affichée pour une copie manuelle
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".contact__email"));
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    copyLabel.textContent = "Adresse sélectionnée";
    setTimeout(() => (copyLabel.textContent = "Copier l'adresse"), 2200);
    return;
  }
  copyBtn.classList.add("is-copied");
  copyIcon.setAttribute("href", "#i-check");
  setTimeout(() => {
    copyLabel.textContent = "Copier l'adresse";
    copyBtn.classList.remove("is-copied");
    copyIcon.setAttribute("href", "#i-copy");
  }, 2200);
});
