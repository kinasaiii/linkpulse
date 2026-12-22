const links = [
  { slug: "promo-ete-2024", destination: "https://boutique-martin.fr/collections/ete", clicks: 2841, created: "19 déc. 2026", status: "Actif", kind: "active", trend: "M5 13 10 9 14 11 21 4" },
  { slug: "inscription-newsletter", destination: "https://boutique-martin.fr/newsletter/inscription", clicks: 1624, created: "17 déc. 2026", status: "Actif", kind: "active", trend: "M5 12 9 10 13 12 21 5" },
  { slug: "guide-deco-maison", destination: "https://blog.boutique-martin.fr/guide-decoration", clicks: 987, created: "15 déc. 2026", status: "Expire bientôt", kind: "expiring", trend: "M5 14 10 8 14 11 21 6" },
  { slug: "nouvelle-collection", destination: "https://boutique-martin.fr/collections/nouveautes", clicks: 756, created: "12 déc. 2026", status: "Actif", kind: "active", trend: "M5 14 9 12 14 8 21 9" },
  { slug: "offre-weekend", destination: "https://boutique-martin.fr/offres/weekend", clicks: 342, created: "10 déc. 2026", status: "Expiré", kind: "expired", trend: "M5 7 10 10 14 11 21 14" },
  { slug: "lookbook-printemps", destination: "https://boutique-martin.fr/lookbook/printemps", clicks: 218, created: "08 déc. 2026", status: "Actif", kind: "active", trend: "M5 14 10 11 14 8 21 5" },
  { slug: "evenement-boutique", destination: "https://boutique-martin.fr/evenement", clicks: 195, created: "05 déc. 2026", status: "Actif", kind: "active", trend: "M5 13 10 10 14 12 21 6" },
  { slug: "code-bienvenue", destination: "https://boutique-martin.fr/bienvenue", clicks: 143, created: "02 déc. 2026", status: "Actif", kind: "active", trend: "M5 14 10 12 14 9 21 8" },
  { slug: "avis-clients", destination: "https://boutique-martin.fr/avis", clicks: 86, created: "30 nov. 2026", status: "Actif", kind: "active", trend: "M5 14 10 11 14 12 21 8" },
  { slug: "vente-privee", destination: "https://boutique-martin.fr/vente-privee", clicks: 64, created: "25 nov. 2026", status: "Expiré", kind: "expired", trend: "M5 8 10 9 14 13 21 15" },
  { slug: "instagram-bio", destination: "https://boutique-martin.fr/", clicks: 43, created: "20 nov. 2026", status: "Actif", kind: "active", trend: "M5 14 10 12 14 9 21 6" },
  { slug: "contact-service-client", destination: "https://boutique-martin.fr/contact", clicks: 31, created: "18 nov. 2026", status: "Actif", kind: "active", trend: "M5 14 10 13 14 10 21 9" },
];

const tableBody = document.querySelector("#links-table-body");
const searchInput = document.querySelector("#link-search");
const emptyState = document.querySelector("#empty-state");
const resultsCount = document.querySelector("#results-count");
const modalBackdrop = document.querySelector("#modal-backdrop");
const createForm = document.querySelector("#create-link-form");
const toast = document.querySelector("#toast");
let currentFilter = "all";
let showAll = false;
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function renderLinks() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = links.filter((link) => {
    const matchesFilter = currentFilter === "all"
      || (currentFilter === "active" ? link.kind !== "expired" : link.kind === currentFilter);
    const matchesQuery = `${link.slug} ${link.destination}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  const shown = showAll ? filtered : filtered.slice(0, 5);

  tableBody.innerHTML = shown.map((link) => `
    <tr>
      <td>
        <div class="link-cell">
          <span class="link-favicon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7" /><path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7" /></svg></span>
          <span class="link-info"><span class="short-link">linkpulse.io/${escapeHtml(link.slug)}</span><span class="destination-link">${escapeHtml(link.destination)}</span></span>
        </div>
      </td>
      <td><span class="clicks-cell">${link.clicks.toLocaleString("fr-FR")}<svg class="click-mini" viewBox="0 0 25 16" aria-hidden="true"><path d="${link.trend}" /></svg></span></td>
      <td>${escapeHtml(link.created)}</td>
      <td><span class="status status-${link.kind}">${escapeHtml(link.status)}</span></td>
      <td><span class="row-actions"><button class="row-action copy-link" type="button" data-slug="${escapeHtml(link.slug)}" aria-label="Copier linkpulse.io/${escapeHtml(link.slug)}"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="9" height="10" rx="1.5" /><path d="M13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v8A1.5 1.5 0 0 0 4.5 14H7" /></svg></button><button class="row-action link-details" type="button" data-slug="${escapeHtml(link.slug)}" aria-label="Voir les détails de linkpulse.io/${escapeHtml(link.slug)}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1" /><circle cx="10" cy="10" r="1" /><circle cx="16" cy="10" r="1" /></svg></button></span></td>
    </tr>
  `).join("");

  emptyState.hidden = filtered.length !== 0;
  resultsCount.textContent = filtered.length
    ? `Affichage de ${shown.length} lien${shown.length > 1 ? "s" : ""} sur ${filtered.length}`
    : "Aucun résultat";
  const viewAllButton = document.querySelector("#view-all");
  viewAllButton.innerHTML = showAll
    ? 'Réduire la liste <span aria-hidden="true">↑</span>'
    : 'Voir tous les liens <span aria-hidden="true">→</span>';
  viewAllButton.hidden = filtered.length <= 5;
  document.querySelector("#nav-link-count").textContent = String(links.length);
  document.querySelector("#active-links").textContent = String(links.filter((link) => link.kind !== "expired").length);
  document.querySelector("#total-clicks").textContent = links.reduce((total, link) => total + link.clicks, 0).toLocaleString("fr-FR");
  document.querySelector(".tab[data-filter='all'] span").textContent = String(links.length);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function openModal() {
  modalBackdrop.hidden = false;
  document.querySelector("#destination-url").focus();
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  createForm.reset();
  document.querySelector("#expiration-fields").hidden = true;
  document.querySelector("#expiration-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#form-error").hidden = true;
}

document.querySelector("#new-link-button").addEventListener("click", openModal);
document.querySelector("#close-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-modal").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

document.querySelector("#expiration-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const fields = document.querySelector("#expiration-fields");
  const isExpanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!isExpanded));
  fields.hidden = isExpanded;
});

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(createForm);
  const destination = String(formData.get("destination")).trim();
  const customSlug = String(formData.get("slug")).trim();
  const expiryDate = String(formData.get("expiry"));
  const clickLimit = String(formData.get("clickLimit"));
  const error = document.querySelector("#form-error");

  try {
    const parsedUrl = new URL(destination);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("protocol");
  } catch {
    error.textContent = "Saisissez une URL valide commençant par http:// ou https://.";
    error.hidden = false;
    return;
  }

  const slug = customSlug || Math.random().toString(36).slice(2, 7);
  if (links.some((link) => link.slug.toLowerCase() === slug.toLowerCase())) {
    error.textContent = "Ce nom de lien est déjà utilisé. Essayez-en un autre.";
    error.hidden = false;
    return;
  }

  const isExpiring = Boolean(expiryDate || clickLimit);
  links.unshift({
    slug,
    destination,
    clicks: 0,
    created: new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
    status: isExpiring ? "Expire bientôt" : "Actif",
    kind: isExpiring ? "expiring" : "active",
    trend: "M5 13 10 10 14 12 21 7",
  });
  currentFilter = "all";
  showAll = false;
  document.querySelectorAll(".tab").forEach((tab) => {
    const active = tab.dataset.filter === "all";
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  searchInput.value = "";
  renderLinks();
  closeModal();
  showToast(`Votre lien linkpulse.io/${slug} est prêt !`);
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    showAll = false;
    document.querySelectorAll(".tab").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    renderLinks();
  });
});

searchInput.addEventListener("input", () => {
  showAll = false;
  renderLinks();
});

document.querySelector("#view-all").addEventListener("click", () => {
  showAll = !showAll;
  renderLinks();
});

tableBody.addEventListener("click", async (event) => {
  const copyButton = event.target.closest(".copy-link");
  const detailButton = event.target.closest(".link-details");
  if (copyButton) {
    const link = links.find((item) => item.slug === copyButton.dataset.slug);
    if (!link) return;
    try {
      await navigator.clipboard.writeText(`https://linkpulse.io/${link.slug}`);
      showToast("Lien copié dans le presse-papiers !");
    } catch {
      showToast(`Votre lien : linkpulse.io/${link.slug}`);
    }
  }
  if (detailButton) {
    const link = links.find((item) => item.slug === detailButton.dataset.slug);
    if (!link) return;
    showToast(`${link.clicks.toLocaleString("fr-FR")} clics · ${link.status}`);
  }
});

document.querySelectorAll("[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach((link) => link.classList.toggle("active", link === item));
    document.querySelector("#sidebar").classList.remove("open");
  });
});

document.querySelector("#mobile-menu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});

document.querySelector("#date-filter").addEventListener("click", () => showToast("Période sélectionnée : 30 derniers jours"));
document.querySelector("#chart-period").addEventListener("click", () => showToast("Affichage de l’activité de cette semaine"));
document.querySelector(".help-button").addEventListener("click", () => showToast("Le centre d’aide sera bientôt disponible."));
document.querySelector(".profile-button").addEventListener("click", () => showToast("Connectée en tant que Sophie Martin"));

renderLinks();
