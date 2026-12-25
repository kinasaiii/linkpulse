import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ?? "";
const SLOW_REQUEST_DELAY = 3000;

const initialLinks = [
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

const demoLinks = initialLinks.map((link) => ({
  ...link,
  id: link.slug,
  shortUrl: `https://linkpulse.io/${link.slug}`,
}));

const demoLinkAnalytics = {
  totalClicks: 461,
  byDay: [
    { date: "2026-12-18", count: 34 },
    { date: "2026-12-19", count: 48 },
    { date: "2026-12-20", count: 41 },
    { date: "2026-12-21", count: 62 },
    { date: "2026-12-22", count: 75 },
    { date: "2026-12-23", count: 93 },
    { date: "2026-12-24", count: 108 },
  ],
  byCountry: [
    { name: "France", count: 267 },
    { name: "Belgique", count: 88 },
    { name: "Canada", count: 65 },
    { name: "Autres", count: 41 },
  ],
  byBrowser: [
    { name: "Chrome", count: 253 },
    { name: "Safari", count: 120 },
    { name: "Firefox", count: 55 },
    { name: "Autres", count: 33 },
  ],
  byOs: [
    { name: "Android", count: 166 },
    { name: "iOS", count: 143 },
    { name: "Windows", count: 97 },
    { name: "Autres", count: 55 },
  ],
};

async function requestApi(path, options = {}, onSlowRequest) {
  const slowTimer = window.setTimeout(onSlowRequest, SLOW_REQUEST_DELAY);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("Le serveur a renvoyé une réponse invalide.", { cause: error });
    }
    if (!response.ok) {
      const detail = payload?.detail;
      const message = typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => typeof item === "string" ? item : item?.msg).filter(Boolean).join(" · ")
          : "";
      throw new Error(message || `Erreur du serveur (HTTP ${response.status}).`);
    }
    return payload;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    if (error instanceof TypeError) {
      throw new Error("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.", { cause: error });
    }
    throw error;
  } finally {
    window.clearTimeout(slowTimer);
  }
}

const linkStatuses = {
  ACTIF: { label: "Actif", kind: "active" },
  EXPIRE: { label: "Expiré", kind: "expired" },
  EPUISE: { label: "Limite atteinte", kind: "expired" },
  DESACTIVE: { label: "Désactivé", kind: "expired" },
};

function normalizeApiLink(value) {
  if (
    !value ||
    (typeof value.id !== "number" && typeof value.id !== "string") ||
    typeof value.code !== "string" ||
    typeof value.short_url !== "string" ||
    typeof value.original_url !== "string" ||
    !Number.isFinite(value.click_count) ||
    typeof value.created_at !== "string" ||
    !Number.isFinite(Date.parse(value.created_at)) ||
    !linkStatuses[value.status] ||
    (value.max_clicks !== null && !Number.isFinite(value.max_clicks)) ||
    (value.expires_at !== null && typeof value.expires_at !== "string")
  ) {
    throw new Error("Le serveur a renvoyé un lien dans un format inattendu.");
  }
  return {
    id: value.id,
    slug: value.code,
    shortUrl: value.short_url,
    destination: value.original_url,
    clicks: value.click_count,
    maxClicks: value.max_clicks,
    expiresAt: value.expires_at,
    created: new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value.created_at)),
    status: linkStatuses[value.status].label,
    kind: linkStatuses[value.status].kind,
  };
}

function normalizeAnalytics(value) {
  const isCountList = (items) => Array.isArray(items) && items.every((item) => (
    item && typeof item.name === "string" && Number.isFinite(item.count)
  ));
  if (
    !value ||
    !Number.isFinite(value.total_clicks) ||
    !Array.isArray(value.by_day) ||
    !value.by_day.every((item) => item && typeof item.date === "string" && Number.isFinite(item.count)) ||
    !isCountList(value.by_browser) ||
    !isCountList(value.by_os) ||
    !isCountList(value.by_country)
  ) {
    throw new Error("Le serveur a renvoyé des statistiques dans un format inattendu.");
  }
  return {
    totalClicks: value.total_clicks,
    byDay: value.by_day,
    byBrowser: value.by_browser,
    byOs: value.by_os,
    byCountry: value.by_country,
  };
}

function getErrorStatus(pathname) {
  const match = pathname.match(/^\/(?:error\/)?(404|410)\/?$/);
  if (match) return Number(match[1]);
  if (pathname === "/" || pathname === "/index.html") return null;
  const navigationStatus = window.performance?.getEntriesByType("navigation")[0]?.responseStatus;
  return navigationStatus === 410 ? 410 : 404;
}

function Icon({ name, className = "" }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect x="13.5" y="12.5" width="7" height="8" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    link: <><path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7" /><path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7" /></>,
    chart: <path d="M4 19.5V12m5.3 7.5V5m5.4 14.5v-9m5.3 9V8" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-1.1 1-2 1.3-2 2.9m0 3h.01" /></>,
    calendar: <><rect x="3" y="5" width="14" height="12" rx="2" /><path d="M6.5 3v4m7-4v4M3 9h14" /></>,
    search: <><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13.2 13.2 4 4" /></>,
    bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" />,
    copy: <><rect x="7" y="7" width="9" height="10" rx="1.5" /><path d="M13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v8A1.5 1.5 0 0 0 4.5 14H7" /></>,
    plus: <path d="M10 4v12M4 10h12" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    trend: <><path d="M4 18 9 13l4 3 7-9" /><path d="M14 7h6v6" /></>,
    chevron: <path d="m5 7.5 5 5 5-5" />,
    more: <><circle cx="4" cy="10" r="1" /><circle cx="10" cy="10" r="1" /><circle cx="16" cy="10" r="1" /></>,
    star: <path d="m10 2 2 5 5 .5-3.8 3.2 1.2 5-4.4-2.7-4.4 2.7 1.2-5L3 7.5 8 7l2-5Z" />,
    qr: <><rect x="3" y="3" width="5" height="5" rx=".5" /><rect x="12" y="3" width="5" height="5" rx=".5" /><rect x="3" y="12" width="5" height="5" rx=".5" /><path d="M12 12h2v2h-2zm4 0h1v1h-1zm-4 4h1v1h-1zm3-1h2v2h-2z" /></>,
  };

  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Brand({ href = "#dashboard" }) {
  return (
    <a className="brand" href={href} aria-label="LinkPulse, accueil">
      <span className="brand-mark"><Icon name="link" /></span>
      <span className="brand-name">link<span>pulse</span></span>
    </a>
  );
}

function Sidebar({ linksCount, isOpen, activeSection, onNavigate, user }) {
  const profileName = user?.email ?? "Sophie Martin";

  return (
    <>
      {isOpen && <button className="sidebar-backdrop" aria-label="Fermer la navigation" onClick={onNavigate} />}
      <aside className={`sidebar${isOpen ? " open" : ""}`}>
        <Brand />
        <div className="workspace-switcher">
          <span className="workspace-avatar">S</span>
          <span className="workspace-copy"><strong>Studio Martin</strong><small>Espace personnel</small></span>
          <Icon name="chevron" className="chevron" />
        </div>
        <p className="nav-label">ESPACE DE TRAVAIL</p>
        <nav className="primary-nav" aria-label="Navigation principale">
          <a className={`nav-item${activeSection === "dashboard" ? " active" : ""}`} href="#dashboard" onClick={() => onNavigate("dashboard")}><Icon name="grid" /><span>Vue d’ensemble</span></a>
          <a className={`nav-item${activeSection === "links" ? " active" : ""}`} href="#links" onClick={() => onNavigate("links")}><Icon name="link" /><span>Mes liens</span><span className="nav-count">{linksCount}</span></a>
          <a className={`nav-item${activeSection === "analytics" ? " active" : ""}`} href="#analytics" onClick={() => onNavigate("analytics")}><Icon name="chart" /><span>Analytiques</span></a>
          <a className={`nav-item${activeSection === "help" ? " active" : ""}`} href="#help" onClick={(event) => { event.preventDefault(); onNavigate("help"); }}><Icon name="help" /><span>Centre d’aide</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-card-heading"><span className="plan-icon"><Icon name="star" /></span><strong>Offre gratuite</strong></div>
            <p>Vous avez utilisé <b>{linksCount}</b> liens sur <b>25</b>.</p>
            <div className="plan-progress"><span style={{ width: `${Math.min((linksCount / 25) * 100, 100)}%` }} /></div>
            <a href="#upgrade" className="upgrade-link">Découvrir les offres <span aria-hidden="true">→</span></a>
          </div>
          <button className="profile-button" type="button">
            <span className="profile-avatar">{user ? profileName.slice(0, 2).toUpperCase() : "SM"}</span>
            <span className="profile-copy"><strong>{profileName}</strong><small>{user ? "Compte connecté" : "Compte personnel"}</small></span>
            <Icon name="more" className="more-icon" />
          </button>
        </div>
      </aside>
    </>
  );
}

function StatCard({ title, value, change, caption, icon, tone, children }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span className="stat-label">{title}</span><span className={`stat-icon ${tone}`}><Icon name={icon} /></span></div>
      <div className="stat-value-row"><strong className="stat-value">{value}</strong>{change && <span className="stat-change positive">⌃ {change}</span>}</div>
      <p className="stat-caption">{caption}</p>
      {children}
    </article>
  );
}

function ActivityChart() {
  return (
    <div className="activity-chart">
      <div className="y-axis"><span>2 000</span><span>1 500</span><span>1 000</span><span>500</span><span>0</span></div>
      <div className="plot">
        <div className="grid-lines"><i /><i /><i /><i /><i /></div>
        <svg viewBox="0 0 700 190" preserveAspectRatio="none" role="img" aria-label="Graphique des clics sur les sept derniers jours">
          <defs><linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7367f0" stopOpacity=".18" /><stop offset="100%" stopColor="#7367f0" stopOpacity="0" /></linearGradient></defs>
          <path className="activity-area" d="M0 143 C32 130 40 122 67 126 S102 133 117 112 S158 88 175 101 S210 117 233 92 S274 83 292 91 S332 104 350 71 S390 59 408 79 S449 87 467 65 S508 74 525 51 S566 41 583 58 S623 49 642 27 S679 30 700 12 V190 H0Z" />
          <path className="activity-line" d="M0 143 C32 130 40 122 67 126 S102 133 117 112 S158 88 175 101 S210 117 233 92 S274 83 292 91 S332 104 350 71 S390 59 408 79 S449 87 467 65 S508 74 525 51 S566 41 583 58 S623 49 642 27 S679 30 700 12" />
          <circle cx="700" cy="12" r="5" className="chart-point" />
        </svg>
        <div className="x-axis"><span>Lun.</span><span>Mar.</span><span>Mer.</span><span>Jeu.</span><span>Ven.</span><span>Sam.</span><span>Dim.</span></div>
      </div>
    </div>
  );
}

function VisitorsPanel() {
  const devices = [
    { name: "Mobile", percent: "58 %", count: "3 968", color: "mobile" },
    { name: "Ordinateur", percent: "32 %", count: "2 189", color: "desktop" },
    { name: "Tablette", percent: "10 %", count: "685", color: "tablet" },
  ];

  return (
    <article className="panel sources-panel">
      <div className="panel-header"><div><h2>Vos visiteurs</h2><p>Les appareils les plus utilisés</p></div><button className="more-button" type="button" aria-label="Plus d’options">···</button></div>
      <div className="device-total"><strong>6 842</strong><span>visiteurs cette semaine</span></div>
      <div className="device-bar" aria-label="Répartition des appareils : mobile 58 %, ordinateur 32 %, tablette 10 %"><span className="device-mobile" /><span className="device-desktop" /><span className="device-tablet" /></div>
      <div className="device-list">{devices.map((device) => <div className="device-item" key={device.name}><span className="device-label"><i className={`device-dot dot-${device.color}`} />{device.name}</span><strong>{device.percent}</strong><span className="device-count">{device.count}</span></div>)}</div>
      <a className="text-link" href="#analytics">Voir les statistiques détaillées <span aria-hidden="true">→</span></a>
    </article>
  );
}

function LinkRow({ link, onCopy, onDetails, onQrCode }) {
  return (
    <tr>
      <td><div className="link-cell"><span className="link-favicon"><Icon name="link" /></span><span className="link-info"><span className="short-link">{link.shortUrl}</span><span className="destination-link">{link.destination}</span></span></div></td>
      <td><span className="clicks-cell">{link.clicks.toLocaleString("fr-FR")}{link.trend && <svg className="click-mini" viewBox="0 0 25 16" aria-hidden="true"><path d={link.trend} /></svg>}</span></td>
      <td>{link.created}</td>
      <td><span className={`status status-${link.kind}`}>{link.status}</span></td>
      <td><span className="row-actions"><button className="row-action" type="button" onClick={() => onCopy(link)} aria-label={`Copier ${link.shortUrl}`}><Icon name="copy" /></button><button className="row-action qr-row-action" type="button" onClick={() => onQrCode(link)}><Icon name="qr" /><span>QR code</span></button><button className="row-action" type="button" onClick={() => onDetails(link)} aria-label={`Voir les détails de ${link.shortUrl}`}><Icon name="more" /></button></span></td>
    </tr>
  );
}

function QRCodeModal({ link, onClose }) {
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const shortUrl = link.shortUrl ?? `https://linkpulse.io/${link.slug}`;

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(shortUrl, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#20233a", light: "#ffffff" },
    })
      .then((dataUrl) => {
        if (!cancelled) setImage(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setError("Le QR code n’a pas pu être généré. Fermez cette fenêtre et réessayez.");
      });
    return () => {
      cancelled = true;
    };
  }, [shortUrl]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="qr-modal" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
        <div className="modal-heading">
          <div>
            <span className="modal-icon"><Icon name="qr" /></span>
            <div><h2 id="qr-modal-title">QR code du lien</h2><p>{link.shortUrl}</p></div>
          </div>
          <button className="modal-close" onClick={onClose} type="button" aria-label="Fermer">×</button>
        </div>
        <div className="qr-image-frame">
          {image ? <img src={image} alt={`QR code vers ${shortUrl}`} /> : error ? <p className="form-error" role="alert">{error}</p> : <div className="qr-loading" role="status"><span className="loading-spinner" />Génération du QR code…</div>}
        </div>
        <p className="qr-destination">{shortUrl}</p>
        <div className="modal-actions">
          <button className="cancel-button" onClick={onClose} type="button">Fermer</button>
          <a className={`primary-button qr-download${image ? "" : " disabled"}`} href={image || undefined} download={`linkpulse-${link.slug}-qr.png`} aria-disabled={!image} onClick={(event) => { if (!image) event.preventDefault(); }}>
            Télécharger le QR code
          </a>
        </div>
      </section>
    </div>
  );
}

function LinkTableSkeleton({ slowRequest }) {
  return (
    <div className="link-table-skeleton" role="status" aria-label="Chargement des liens">
      {["first", "second", "third", "fourth", "fifth"].map((row) => <div className="skeleton-row" key={row}><span /><span /><span /><span /></div>)}
      <div className="loading-message"><span className="loading-spinner" /><span>{slowRequest ? "Le serveur met plus de temps à démarrer. Le réveil peut prendre jusqu’à 30 secondes ; veuillez patienter." : "Chargement de vos liens…"}</span></div>
    </div>
  );
}

function AnalyticsTrendChart({ items }) {
  const width = 700;
  const height = 170;
  const max = Math.max(1, ...items.map((item) => item.count));
  const points = items.map((item, index) => ({
    x: items.length === 1 ? width / 2 : (index / (items.length - 1)) * width,
    y: height - (item.count / max) * (height - 12) - 6,
  }));
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L${width} ${height} L0 ${height}Z`;
  const labelStep = Math.max(1, Math.ceil(items.length / 7));
  const visibleDates = items.filter((item, index) => index % labelStep === 0 || index === items.length - 1);

  return (
    <div className="link-trend-chart">
      {items.length ? <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Courbe des clics sur ${items.length} jours`}>
        <defs><linearGradient id="link-trend-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7367f0" stopOpacity=".18" /><stop offset="100%" stopColor="#7367f0" stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3].map((line) => <line key={line} x1="0" x2={width} y1={(height / 3) * line} y2={(height / 3) * line} className="link-trend-grid" />)}
        <path d={areaPath} className="link-trend-area" />
        <path d={linePath} className="link-trend-line" />
        {points.filter((_, index) => index % labelStep === 0 || index === points.length - 1).map((point) => <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="3" className="link-trend-point" />)}
      </svg> : <p className="analytics-no-data">Aucun clic sur cette période.</p>}
      <div className="link-trend-days">{visibleDates.map((item) => <span key={item.date}>{new Date(`${item.date.slice(0, 10)}T00:00:00`).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}</span>)}</div>
    </div>
  );
}

function AnalyticsBreakdown({ title, items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="analytics-breakdown">
      <h3>{title}</h3>
      {items.length ? <div className="analytics-breakdown-list">
        {items.map((item) => {
          const percentage = total ? Math.round((item.count / total) * 100) : 0;
          return (
            <div className="analytics-breakdown-row" key={item.name}>
              <div className="analytics-breakdown-label"><span>{item.name}</span><strong>{item.count.toLocaleString("fr-FR")}</strong></div>
              <div className="analytics-breakdown-track" role="img" aria-label={`${item.name} : ${percentage} %`}><span style={{ width: `${percentage}%` }} /></div>
              <span className="analytics-breakdown-percent">{percentage} %</span>
            </div>
          );
        })}
      </div> : <p className="analytics-no-data">Aucune donnée disponible.</p>}
    </section>
  );
}

function LinkAnalyticsModal({ link, onClose, accessToken }) {
  const [stats, setStats] = useState(() => API_BASE_URL ? null : demoLinkAnalytics);
  const [loading, setLoading] = useState(Boolean(API_BASE_URL));
  const [slowRequest, setSlowRequest] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!API_BASE_URL) return undefined;
    const controller = new AbortController();
    requestApi(`/api/links/${encodeURIComponent(link.id)}/stats?days=30`, {
      signal: controller.signal,
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    }, () => setSlowRequest(true))
      .then((payload) => setStats(normalizeAnalytics(payload)))
      .catch((requestError) => {
        if (!(requestError instanceof Error && requestError.name === "AbortError")) {
          setError(requestError instanceof Error ? requestError.message : "Le chargement des statistiques a échoué.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setSlowRequest(false);
        }
      });
    return () => controller.abort();
  }, [accessToken, link.id, retryCount]);

  function retryStats() {
    setStats(null);
    setError("");
    setLoading(true);
    setSlowRequest(false);
    setRetryCount((value) => value + 1);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="analytics-modal" role="dialog" aria-modal="true" aria-labelledby="analytics-modal-title">
        <div className="modal-heading">
          <div>
            <span className="modal-icon"><Icon name="chart" /></span>
            <div><h2 id="analytics-modal-title">Statistiques du lien</h2><p>{link.shortUrl}</p></div>
          </div>
          <button className="modal-close" onClick={onClose} type="button" aria-label="Fermer">×</button>
        </div>
        {!API_BASE_URL && <div className="analytics-demo-note">Données de démonstration — les statistiques réelles seront fournies par l’API.</div>}
        {loading ? <div className="analytics-loading" role="status"><span className="loading-spinner" /><span>{slowRequest ? "Le serveur met plus de temps à démarrer. Le réveil peut prendre jusqu’à 30 secondes ; veuillez patienter." : "Chargement des statistiques…"}</span></div> : error ? <div className="links-load-error" role="alert"><strong>Impossible de charger les statistiques</strong><span>{error}</span><button className="cancel-button" type="button" onClick={retryStats}>Réessayer</button></div> : stats && <>
          <div className="analytics-summary">
            <div><span>Clics au total</span><strong>{stats.totalClicks.toLocaleString("fr-FR")}</strong></div>
            <div><span>Statut</span><strong className={`status status-${link.kind}`}>{link.status}</strong></div>
          </div>
          <section className="analytics-trend-panel">
            <div className="analytics-section-heading"><div><h3>Évolution des clics</h3><p>{API_BASE_URL ? "Activité sur les 30 derniers jours" : "Activité de démonstration"}</p></div><strong>{stats.totalClicks.toLocaleString("fr-FR")} <small>clics</small></strong></div>
            <AnalyticsTrendChart items={stats.byDay} />
          </section>
          <div className="analytics-breakdowns">
            <AnalyticsBreakdown title="Pays" items={stats.byCountry} />
            <AnalyticsBreakdown title="Navigateurs" items={stats.byBrowser} />
            <AnalyticsBreakdown title="Systèmes d’exploitation" items={stats.byOs} />
          </div>
        </>}
        <div className="analytics-modal-footer"><button className="cancel-button" onClick={onClose} type="button">Fermer</button></div>
      </section>
    </div>
  );
}

function LinkErrorPage({ status, onBack }) {
  const expired = status === 410;

  return (
    <main className="link-error-page">
      <section className="link-error-card" aria-labelledby="link-error-title">
        <Brand href="/" />
        <span className="link-error-code">{status}</span>
        <div className="link-error-icon" aria-hidden="true">{expired ? "⌛" : "🔎"}</div>
        <h1 id="link-error-title">{expired ? "Ce lien a expiré" : "Lien introuvable"}</h1>
        <p>{expired ? "Le lien que vous essayez d’ouvrir n’est plus disponible. Il a peut-être atteint sa date d’expiration ou sa limite de clics." : "Nous n’avons pas trouvé ce lien. Vérifiez l’adresse ou demandez un nouveau lien à la personne qui vous l’a envoyé."}</p>
        <button className="primary-button" type="button" onClick={onBack}>Retour à l’accueil</button>
        <span className="link-error-reference">Erreur HTTP {status} · LinkPulse</span>
      </section>
    </main>
  );
}

function CreateLinkModal({ onClose, onCreate, isSubmitting, slowRequest }) {
  const [destination, setDestination] = useState("");
  const [slug, setSlug] = useState("");
  const [expiry, setExpiry] = useState("");
  const [clickLimit, setClickLimit] = useState("");
  const [showLimits, setShowLimits] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    let parsedUrl;
    try {
      parsedUrl = new URL(destination.trim());
    } catch {
      setError("Saisissez une URL valide commençant par http:// ou https://.");
      return;
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      setError("Saisissez une URL valide commençant par http:// ou https://.");
      return;
    }
    const cleanSlug = slug.trim();
    if (cleanSlug && !/^[A-Za-z0-9_-]+$/.test(cleanSlug)) {
      setError("Le lien personnalisé ne peut contenir que des lettres, chiffres et tirets.");
      return;
    }
    const createError = await onCreate({ destination: parsedUrl.href, slug: cleanSlug, expiry, clickLimit });
    if (createError) setError(createError);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (!isSubmitting && event.target === event.currentTarget) onClose(); }}>
      <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><span className="modal-icon"><Icon name="link" /></span><div><h2 id="modal-title">Raccourcir un lien</h2><p>Créez un lien facile à partager et à suivre.</p></div></div><button className="modal-close" onClick={onClose} type="button" aria-label="Fermer" disabled={isSubmitting}>×</button></div>
        <form onSubmit={submit}>
          <label className="field-label" htmlFor="destination-url">URL de destination <span>*</span></label>
          <div className="input-with-icon"><Icon name="link" /><input id="destination-url" type="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="https://exemple.com/ma-page" required autoFocus /></div>
          <label className="field-label" htmlFor="custom-slug">Personnaliser votre lien <span className="optional">(facultatif)</span></label>
          <div className="slug-input"><span>linkpulse.io/</span><input id="custom-slug" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="mon-lien" maxLength={24} /></div>
          <button className="expiration-toggle" type="button" aria-expanded={showLimits} onClick={() => setShowLimits((value) => !value)}><Icon name="calendar" />Définir une expiration <span className="optional">(facultatif)</span><Icon name="chevron" className={`chevron${showLimits ? " expanded" : ""}`} /></button>
          {showLimits && <div className="expiration-fields"><label><span>Date d’expiration</span><input type="date" value={expiry} onChange={(event) => setExpiry(event.target.value)} /></label><label><span>Limite de clics</span><input type="number" min="1" value={clickLimit} onChange={(event) => setClickLimit(event.target.value)} placeholder="Ex. 100" /></label></div>}
          {isSubmitting && <div className="loading-message create-loading" role="status"><span className="loading-spinner" /><span>{slowRequest ? "Le serveur met plus de temps à démarrer. Le réveil peut prendre jusqu’à 30 secondes ; veuillez patienter." : "Création de votre lien…"}</span></div>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button className="cancel-button" onClick={onClose} type="button" disabled={isSubmitting}>Annuler</button><button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? <><span className="loading-spinner" />Création…</> : <><Icon name="plus" />Créer le lien</>}</button></div>
        </form>
      </section>
    </div>
  );
}

function AuthModal({ initialMode, onClose, onAuthenticated }) {
  const [mode, setMode] = useState(initialMode);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slowRequest, setSlowRequest] = useState(false);
  const isSignup = mode === "signup";

  async function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (isSignup && formData.get("password") !== formData.get("confirmPassword")) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!API_BASE_URL) {
      setMessage("Configurez l’API backend pour vous inscrire ou vous connecter.");
      return;
    }

    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password"));
    setIsSubmitting(true);
    setSlowRequest(false);
    setMessage("");
    try {
      if (isSignup) {
        const result = await requestApi("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }, () => setSlowRequest(true));
        if (!result || (typeof result.id !== "number" && typeof result.id !== "string") || result.email !== email) {
          throw new Error("Le serveur a renvoyé une confirmation d’inscription invalide.");
        }
        setMode("login");
        setMessage("Votre compte est créé. Connectez-vous avec vos identifiants.");
        return;
      }

      const session = await requestApi("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }, () => setSlowRequest(true));
      if (!session || typeof session.access_token !== "string" || session.token_type !== "bearer") {
        throw new Error("Le serveur a renvoyé un jeton de connexion invalide.");
      }
      const user = await requestApi("/api/auth/me", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      }, () => setSlowRequest(true));
      if (!user || (typeof user.id !== "number" && typeof user.id !== "string") || typeof user.email !== "string") {
        throw new Error("Le serveur a renvoyé un profil utilisateur invalide.");
      }
      onAuthenticated({ accessToken: session.access_token, user });
      onClose();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "L’authentification a échoué.");
    } finally {
      setIsSubmitting(false);
      setSlowRequest(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setMessage("");
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div className="modal-heading">
          <div>
            <span className="modal-icon"><Icon name="link" /></span>
            <div><h2 id="auth-title">{isSignup ? "Créer votre compte" : "Bon retour parmi nous"}</h2><p>{isSignup ? "Rejoignez LinkPulse gratuitement." : "Connectez-vous à votre espace LinkPulse."}</p></div>
          </div>
          <button className="modal-close" onClick={onClose} type="button" aria-label="Fermer">×</button>
        </div>
        <div className="auth-tabs" role="tablist" aria-label="Type d’authentification">
          <button className={`auth-tab${!isSignup ? " active" : ""}`} type="button" role="tab" aria-selected={!isSignup} onClick={() => changeMode("login")}>Se connecter</button>
          <button className={`auth-tab${isSignup ? " active" : ""}`} type="button" role="tab" aria-selected={isSignup} onClick={() => changeMode("signup")}>Créer un compte</button>
        </div>
        <form onSubmit={submit}>
          <label className="field-label" htmlFor="auth-email">Adresse e-mail</label>
          <div className="auth-input"><input id="auth-email" name="email" type="email" autoComplete="email" placeholder="vous@exemple.com" required /></div>
          <label className="field-label" htmlFor="auth-password">Mot de passe</label>
          <div className="auth-input"><input id="auth-password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder={isSignup ? "8 caractères minimum" : "Votre mot de passe"} minLength={isSignup ? 8 : undefined} required /></div>
          {isSignup && <><label className="field-label" htmlFor="auth-confirm-password">Confirmer le mot de passe</label><div className="auth-input"><input id="auth-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Répétez votre mot de passe" minLength={8} required /></div></>}
          {isSubmitting && <div className="loading-message create-loading" role="status"><span className="loading-spinner" /><span>{slowRequest ? "Le serveur met plus de temps à démarrer. Le réveil peut prendre jusqu’à 30 secondes ; veuillez patienter." : "Connexion en cours…"}</span></div>}
          {message && <p className="auth-notice" role="status">{message}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? <><span className="loading-spinner" />Veuillez patienter…</> : isSignup ? "Créer mon compte" : "Se connecter"}</button>
        </form>
        <p className="auth-switch">{isSignup ? "Vous avez déjà un compte ?" : "Vous n’avez pas encore de compte ?"} <button type="button" onClick={() => changeMode(isSignup ? "login" : "signup")}>{isSignup ? "Se connecter" : "Créer un compte"}</button></p>
      </section>
    </div>
  );
}

function App() {
  const [links, setLinks] = useState(() => API_BASE_URL ? [] : demoLinks);
  const [accessToken, setAccessToken] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [apiQuery, setApiQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [qrLink, setQrLink] = useState(null);
  const [analyticsLink, setAnalyticsLink] = useState(null);
  const [authMode, setAuthMode] = useState("");
  const [errorStatus, setErrorStatus] = useState(() => getErrorStatus(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [toast, setToast] = useState("");
  const [linksLoading, setLinksLoading] = useState(Boolean(API_BASE_URL));
  const [linksSlowRequest, setLinksSlowRequest] = useState(false);
  const [linksError, setLinksError] = useState("");
  const [reloadLinks, setReloadLinks] = useState(0);
  const [createLoading, setCreateLoading] = useState(false);
  const [createSlowRequest, setCreateSlowRequest] = useState(false);

  const filteredLinks = useMemo(() => links.filter((link) => {
    const matchesFilter = filter === "all" || (filter === "active" ? link.kind !== "expired" : link.kind === "expired");
    const matchesQuery = `${link.slug} ${link.destination}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesQuery;
  }), [filter, links, query]);
  const visibleLinks = showAll ? filteredLinks : filteredLinks.slice(0, 5);
  const activeCount = links.filter((link) => link.kind !== "expired").length;
  const totalClicks = links.reduce((total, link) => total + link.clicks, 0);

  useEffect(() => {
    const timer = window.setTimeout(() => setApiQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!API_BASE_URL) return undefined;
    const controller = new AbortController();
    const params = new URLSearchParams({ q: apiQuery, status: filter === "active" ? "ACTIF" : "" });
    requestApi(`/api/links?${params.toString()}`, {
      signal: controller.signal,
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    }, () => setLinksSlowRequest(true))
      .then((payload) => {
        if (!Array.isArray(payload)) {
          throw new Error("Le serveur a renvoyé une liste de liens dans un format inattendu.");
        }
        setLinks(payload.map(normalizeApiLink));
        setLinksError("");
      })
      .catch((error) => {
        if (!(error instanceof Error && error.name === "AbortError")) {
          setLinksError(error instanceof Error ? error.message : "Le chargement des liens a échoué.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLinksLoading(false);
          setLinksSlowRequest(false);
        }
      });
    return () => controller.abort();
  }, [accessToken, apiQuery, filter, reloadLinks]);

  useEffect(() => {
    if (!modalOpen && !authMode && !analyticsLink && !qrLink) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        if (!createLoading) setModalOpen(false);
        setAuthMode("");
        setAnalyticsLink(null);
        setQrLink(null);
      }
    }
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [analyticsLink, authMode, createLoading, modalOpen, qrLink]);

  useEffect(() => {
    function onPopState() {
      setErrorStatus(getErrorStatus(window.location.pathname));
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector(".search-box input")?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (errorStatus) {
    return <LinkErrorPage status={errorStatus} onBack={navigateHome} />;
  }

  function notify(message) {
    setToast(message);
  }

  function navigate(section) {
    setActiveSection(section);
    setMenuOpen(false);
    if (section === "help") notify("Le centre d’aide sera bientôt disponible.");
  }

  function navigateHome() {
    window.history.pushState({}, "", "/");
    setErrorStatus(null);
  }

  function retryLinkLoad() {
    setLinksLoading(true);
    setLinksSlowRequest(false);
    setLinksError("");
    setReloadLinks((value) => value + 1);
  }

  function changeLinkFilter(value) {
    setFilter(value);
    setShowAll(false);
    if (API_BASE_URL) {
      setLinksLoading(true);
      setLinksSlowRequest(false);
      setLinksError("");
    }
  }

  function changeSearchQuery(value) {
    setQuery(value);
    setShowAll(false);
    if (API_BASE_URL) {
      setLinksLoading(true);
      setLinksSlowRequest(false);
      setLinksError("");
    }
  }

  async function copyLink(link) {
    try {
      await navigator.clipboard.writeText(link.shortUrl ?? `https://linkpulse.io/${link.slug}`);
      notify("Lien copié dans le presse-papiers !");
    } catch {
      notify(`Votre lien : ${link.shortUrl ?? `https://linkpulse.io/${link.slug}`}`);
    }
  }

  function handleAuthenticated({ accessToken: token, user }) {
    setAccessToken(token);
    setCurrentUser(user);
    setLinksLoading(Boolean(API_BASE_URL));
    setLinksSlowRequest(false);
    setLinksError("");
    notify(`Connecté en tant que ${user.email}.`);
  }

  function logout() {
    setAccessToken("");
    setCurrentUser(null);
    setLinks(API_BASE_URL ? [] : demoLinks);
    notify("Vous êtes déconnecté.");
  }

  async function createLink({ destination, slug, expiry, clickLimit }) {
    const requestedSlug = slug || Math.random().toString(36).slice(2, 7);
    if (links.some((link) => link.slug.toLowerCase() === requestedSlug.toLowerCase())) {
      return "Ce nom de lien est déjà utilisé. Essayez-en un autre.";
    }
    setCreateLoading(true);
    setCreateSlowRequest(false);
    try {
      let newLink;
      if (API_BASE_URL) {
        const payload = await requestApi("/api/links", {
          method: "POST",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
          body: JSON.stringify({
            original_url: destination,
            ...(slug ? { alias: slug } : {}),
            ...(expiry ? { expires_at: new Date(`${expiry}T23:59:59`).toISOString() } : {}),
            ...(clickLimit ? { max_clicks: Number(clickLimit) } : {}),
          }),
        }, () => setCreateSlowRequest(true));
        if (!payload || !payload.code) {
          throw new Error("Le serveur n’a pas renvoyé le lien créé.");
        }
        newLink = normalizeApiLink(payload);
      } else {
        const expires = Boolean(expiry || clickLimit);
        newLink = {
          id: requestedSlug,
          slug: requestedSlug,
          shortUrl: `https://linkpulse.io/${requestedSlug}`,
          destination,
          clicks: 0,
          created: new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
          status: expires ? "Expire bientôt" : "Actif",
          kind: expires ? "expiring" : "active",
          trend: "M5 13 10 10 14 12 21 7",
        };
      }
      setLinks((current) => [newLink, ...current.filter((link) => link.slug !== newLink.slug)]);
      setFilter("all");
      setQuery("");
      setShowAll(false);
      setModalOpen(false);
      setQrLink(newLink);
      notify(API_BASE_URL ? `Votre lien ${newLink.shortUrl} est prêt !` : `Lien créé en mode démonstration : ${newLink.shortUrl}`);
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : "La création du lien a échoué.";
    } finally {
      setCreateLoading(false);
      setCreateSlowRequest(false);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar linksCount={links.length} isOpen={menuOpen} activeSection={activeSection} onNavigate={navigate} user={currentUser} />
      <main className="main-content" id="dashboard">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label="Ouvrir la navigation" onClick={() => setMenuOpen((value) => !value)}><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>Espace de travail</span><span className="breadcrumb-divider">/</span><strong>Vue d’ensemble</strong></div>
          <div className="topbar-actions">{currentUser ? <><span className="signed-in-email">{currentUser.email}</span><button className="auth-topbar-link" type="button" onClick={logout}>Se déconnecter</button></> : <><button className="auth-topbar-link" type="button" onClick={() => setAuthMode("login")}>Se connecter</button><button className="primary-button auth-topbar-button" type="button" onClick={() => setAuthMode("signup")}>Créer un compte</button></>}<button className="icon-button" type="button" aria-label="Notifications" onClick={() => notify("Aucune nouvelle notification.")}><Icon name="bell" /><span className="notification-dot" /></button><span className="topbar-separator" /><button className="help-button" type="button" onClick={() => notify("Le centre d’aide sera bientôt disponible.")}><span className="help-circle">?</span> Besoin d’aide ?</button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow"><span className="live-dot" /> VOTRE ESPACE LINKPULSE</p><h1>Bonjour {currentUser ? currentUser.email.split("@")[0] : "Sophie"} <span className="wave" aria-hidden="true">✦</span></h1><p className="welcome-subtitle">Voici ce qui se passe avec vos liens aujourd’hui.</p></div><button className="date-filter" type="button" onClick={() => notify("Période sélectionnée : 30 derniers jours")}><Icon name="calendar" />30 derniers jours<Icon name="chevron" className="chevron" /></button></section>

          <section className="stats-grid" aria-label="Statistiques principales">
            <StatCard title="Clics au total" value={totalClicks.toLocaleString("fr-FR")} change="12,8 %" caption="vs. les 30 jours précédents" icon="arrow" tone="purple">
              <div className="mini-chart chart-purple" aria-hidden="true"><svg viewBox="0 0 220 44" preserveAspectRatio="none"><path className="chart-area" d="M0 36 18 31 37 34 55 22 73 28 92 19 110 24 128 11 147 17 165 9 183 15 202 4 220 7V44H0Z" /><path className="chart-line" d="M0 36 18 31 37 34 55 22 73 28 92 19 110 24 128 11 147 17 165 9 183 15 202 4 220 7" /></svg></div>
            </StatCard>
            <StatCard title="Liens actifs" value={activeCount} caption="3 liens créés ce mois-ci" icon="link" tone="mint"><div className="stat-bottom-note"><span className="tiny-link-icon">↗</span> 2 liens expirent bientôt</div></StatCard>
            <StatCard title="Taux de clic moyen" value={<>8,4<span className="value-unit">%</span></>} change="2,1 %" caption="sur l’ensemble de vos liens" icon="trend" tone="peach"><div className="stat-bottom-note"><span className="trend-bars"><i /><i /><i /><i /><i /><i /><i /><i /></span> En hausse cette semaine</div></StatCard>
          </section>

          <section className="content-grid" id="analytics">
            <article className="panel activity-panel"><div className="panel-header"><div><h2>Activité des clics</h2><p>Suivez l’engagement de vos liens</p></div><button className="select-button" type="button" onClick={() => notify("Affichage de l’activité de cette semaine")}>Cette semaine <Icon name="chevron" className="chevron" /></button></div><div className="chart-legend"><span><i className="legend-dot" />Clics</span><strong>6 842 <small className="stat-change positive">⌃ 8,2 %</small></strong></div><ActivityChart /></article>
            <VisitorsPanel />
          </section>

          <section className="panel links-panel" id="links">
            <div className="panel-header links-header"><div><h2>Liens récents</h2><p>Retrouvez et gérez vos derniers liens raccourcis</p></div><button className="primary-button" onClick={() => setModalOpen(true)} type="button"><Icon name="plus" />Créer un lien</button></div>
            {!API_BASE_URL && <div className="demo-api-note">Mode démonstration : les liens affichés et créés ne sont pas enregistrés sur un serveur.</div>}
            <div className="table-toolbar">
              <div className="tabs" role="tablist" aria-label="Filtrer les liens">
                {[["all", "Tous les liens"], ["active", "Actifs"], ["expired", "Expirés"]].map(([value, label]) => <button className={`tab${filter === value ? " active" : ""}`} key={value} onClick={() => changeLinkFilter(value)} type="button" role="tab" aria-selected={filter === value}>{label}{value === "all" && <span>{links.length}</span>}</button>)}
              </div>
              <label className="search-box"><Icon name="search" /><input type="search" value={query} onChange={(event) => changeSearchQuery(event.target.value)} placeholder="Rechercher un lien..." aria-label="Rechercher un lien" /><kbd>⌘ K</kbd></label>
            </div>
            <div className="table-wrap">
              {linksLoading ? <LinkTableSkeleton slowRequest={linksSlowRequest} /> : linksError ? <div className="links-load-error" role="alert"><strong>Impossible de charger les liens</strong><span>{linksError}</span><button className="cancel-button" type="button" onClick={retryLinkLoad}>Réessayer</button></div> : <>
                <table><thead><tr><th>LIEN</th><th>CLICS</th><th>CRÉÉ LE</th><th>STATUT</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visibleLinks.map((link) => <LinkRow key={link.slug} link={link} onCopy={copyLink} onDetails={setAnalyticsLink} onQrCode={setQrLink} />)}</tbody></table>
                {filteredLinks.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" /></span><strong>Aucun lien trouvé</strong><span>Essayez un autre mot-clé ou filtrez différemment.</span></div>}
              </>}
            </div>
            <div className="table-footer"><span>{linksLoading ? "Chargement des liens…" : linksError ? "Les liens ne sont pas disponibles" : filteredLinks.length ? `Affichage de ${visibleLinks.length} lien${visibleLinks.length > 1 ? "s" : ""} sur ${filteredLinks.length}` : "Aucun résultat"}</span>{!linksLoading && !linksError && filteredLinks.length > 5 && <button className="view-all-button" type="button" onClick={() => setShowAll((value) => !value)}>{showAll ? "Réduire la liste ↑" : "Voir tous les liens →"}</button>}</div>
          </section>
          <footer className="page-footer"><span>© 2026 LinkPulse</span><span>Fait avec soin pour vos liens <span className="footer-heart" aria-hidden="true">♥</span></span><a href="#help">Confidentialité</a></footer>
        </div>
      </main>
      {modalOpen && <CreateLinkModal onClose={() => setModalOpen(false)} onCreate={createLink} isSubmitting={createLoading} slowRequest={createSlowRequest} />}
      {qrLink && <QRCodeModal link={qrLink} onClose={() => setQrLink(null)} />}
      {analyticsLink && <LinkAnalyticsModal link={analyticsLink} accessToken={accessToken} onClose={() => setAnalyticsLink(null)} />}
      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode("")} onAuthenticated={handleAuthenticated} />}
      <div className={`toast${toast ? " visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

export default App;
