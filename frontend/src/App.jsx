import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") ?? "";
const SLOW_REQUEST_DELAY = 3000;

async function requestApi(path, options = {}, onSlowRequest) {
  const slowTimer = onSlowRequest ? window.setTimeout(onSlowRequest, SLOW_REQUEST_DELAY) : null;
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
    if (response.status === 204) return null;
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
      throw Object.assign(new Error(message || `Erreur du serveur (HTTP ${response.status}).`), { status: response.status });
    }
    return payload;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    if (error instanceof TypeError) {
      throw new Error("Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.", { cause: error });
    }
    throw error;
  } finally {
    if (slowTimer !== null) window.clearTimeout(slowTimer);
  }
}

const linkStatuses = {
  active: { label: "Actif", kind: "active" },
  expired: { label: "Expiré", kind: "expired" },
  exhausted: { label: "Limite atteinte", kind: "expired" },
};

function normalizeApiLink(value) {
  const code = value?.code;
  const expiresAt = value?.expires_at ?? null;
  const maxClicks = value?.max_clicks ?? null;
  const clicks = value?.click_count;
  const expired = expiresAt !== null && Date.parse(expiresAt) <= Date.now();
  const exhausted = maxClicks !== null && Number.isFinite(maxClicks) && Number.isFinite(clicks) && clicks >= maxClicks;
  const status = expired ? "expired" : exhausted ? "exhausted" : "active";
  const createdAt = value?.created_at;
  if (
    !value ||
    typeof code !== "string" ||
    typeof value.short_url !== "string" ||
    (typeof value.target_url !== "string" && typeof value.original_url !== "string") ||
    !Number.isFinite(clicks) ||
    !linkStatuses[status] ||
    (maxClicks !== null && !Number.isFinite(maxClicks)) ||
    (expiresAt !== null && (typeof expiresAt !== "string" || !Number.isFinite(Date.parse(expiresAt)))) ||
    (createdAt != null && (typeof createdAt !== "string" || !Number.isFinite(Date.parse(createdAt))))
  ) {
    throw new Error("Le serveur a renvoyé un lien dans un format inattendu.");
  }
  return {
    id: code,
    slug: code,
    shortUrl: value.short_url,
    destination: value.target_url ?? value.original_url,
    clicks,
    maxClicks,
    expiresAt,
    created: createdAt ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(createdAt)) : "—",
    status: linkStatuses[status].label,
    kind: linkStatuses[status].kind,
  };
}

function normalizeAnalytics(value) {
  const normalizeCountList = (items) => {
    if (!Array.isArray(items) || !items.every((item) => item && (typeof item.label === "string" || typeof item.name === "string") && Number.isFinite(item.count))) {
      throw new Error("Le serveur a renvoyé des statistiques dans un format inattendu.");
    }
    return items.map((item) => ({ name: item.name ?? item.label, count: item.count }));
  };
  if (
    !value ||
    !Number.isFinite(value.total_clicks) ||
    !Array.isArray(value.by_day) ||
    !value.by_day.every((item) => item && typeof item.date === "string" && Number.isFinite(item.count))
  ) {
    throw new Error("Le serveur a renvoyé des statistiques dans un format inattendu.");
  }
  return {
    totalClicks: value.total_clicks,
    byDay: value.by_day,
    byBrowser: normalizeCountList(value.by_browser),
    byOs: normalizeCountList(value.by_os),
    byCountry: normalizeCountList(value.by_country),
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
    copy: <><rect x="7" y="7" width="9" height="10" rx="1.5" /><path d="M13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v8A1.5 1.5 0 0 0 4.5 14H7" /></>,
    delete: <><path d="M4 6h12M9 6V4h4v2m1 0-.8 10H6.8L6 6m3 3v4m3-4v4" /></>,
    plus: <path d="M10 4v12M4 10h12" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    trend: <><path d="M4 18 9 13l4 3 7-9" /><path d="M14 7h6v6" /></>,
    chevron: <path d="m5 7.5 5 5 5-5" />,
    more: <><circle cx="4" cy="10" r="1" /><circle cx="10" cy="10" r="1" /><circle cx="16" cy="10" r="1" /></>,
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
  const profileName = user?.email ?? "Visiteur";

  return (
    <>
      {isOpen && <button className="sidebar-backdrop" aria-label="Fermer la navigation" onClick={onNavigate} />}
      <aside className={`sidebar${isOpen ? " open" : ""}`}>
        <Brand />
        <p className="nav-label">ESPACE DE TRAVAIL</p>
        <nav className="primary-nav" aria-label="Navigation principale">
          <a className={`nav-item${activeSection === "dashboard" ? " active" : ""}`} href="#dashboard" onClick={() => onNavigate("dashboard")}><Icon name="grid" /><span>Vue d’ensemble</span></a>
          <a className={`nav-item${activeSection === "links" ? " active" : ""}`} href="#links" onClick={() => onNavigate("links")}><Icon name="link" /><span>Mes liens</span><span className="nav-count">{linksCount}</span></a>
          <a className={`nav-item${activeSection === "analytics" ? " active" : ""}`} href="#analytics" onClick={() => onNavigate("analytics")}><Icon name="chart" /><span>Analytiques</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-button">
            <span className="profile-avatar">{user ? profileName.slice(0, 2).toUpperCase() : "?"}</span>
            <span className="profile-copy"><strong>{profileName}</strong><small>{user ? "Compte connecté" : "Non connecté"}</small></span>
          </div>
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

function ActivityChart({ items }) {
  const width = 700;
  const height = 170;
  const max = Math.max(1, ...items.map((item) => item.count));
  const points = items.map((item, index) => ({
    x: items.length === 1 ? width / 2 : (index / (items.length - 1)) * width,
    y: height - (item.count / max) * (height - 12) - 6,
  }));
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  const areaPath = points.length ? `${linePath} L${width} ${height} L0 ${height}Z` : "";
  const labelStep = Math.max(1, Math.ceil(items.length / 7));

  return (
    <div className="activity-chart">
      {items.length ? <div className="plot">
        <div className="grid-lines"><i /><i /><i /><i /><i /></div>
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Évolution réelle des clics sur les 30 derniers jours">
          <defs><linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7367f0" stopOpacity=".18" /><stop offset="100%" stopColor="#7367f0" stopOpacity="0" /></linearGradient></defs>
          <path className="activity-area" d={areaPath} />
          <path className="activity-line" d={linePath} />
          {points.filter((_, index) => index % labelStep === 0 || index === points.length - 1).map((point) => <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="4" className="chart-point" />)}
        </svg>
        <div className="x-axis">{items.filter((_, index) => index % labelStep === 0 || index === items.length - 1).map((item) => <span key={item.date}>{new Date(`${item.date.slice(0, 10)}T00:00:00`).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}</span>)}</div>
      </div> : <p className="analytics-no-data">Aucune donnée de clic pour cette période.</p>}
    </div>
  );
}

function VisitorsPanel({ stats }) {
  return (
    <article className="panel sources-panel">
      <div className="panel-header"><div><h2>Sources des clics</h2><p>Répartition issue des statistiques API</p></div></div>
      <div className="source-breakdowns">
        <AnalyticsBreakdown title="Navigateurs" items={stats.byBrowser} />
        <AnalyticsBreakdown title="Systèmes" items={stats.byOs} />
        <AnalyticsBreakdown title="Pays" items={stats.byCountry} />
      </div>
    </article>
  );
}

function LinkRow({ link, onCopy, onDetails, onQrCode, onDelete }) {
  return (
    <tr>
      <td><div className="link-cell"><span className="link-favicon"><Icon name="link" /></span><span className="link-info"><span className="short-link">{link.shortUrl}</span><span className="destination-link">{link.destination}</span></span></div></td>
      <td><span className="clicks-cell">{link.clicks.toLocaleString("fr-FR")}{link.trend && <svg className="click-mini" viewBox="0 0 25 16" aria-hidden="true"><path d={link.trend} /></svg>}</span></td>
      <td>{link.created}</td>
      <td><span className={`status status-${link.kind}`}>{link.status}</span></td>
      <td><span className="row-actions"><button className="row-action" type="button" onClick={() => onCopy(link)} aria-label={`Copier ${link.shortUrl}`}><Icon name="copy" /></button><button className="row-action qr-row-action" type="button" onClick={() => onQrCode(link)}><Icon name="qr" /><span>QR code</span></button><button className="row-action" type="button" onClick={() => onDetails(link)} aria-label={`Voir les détails de ${link.shortUrl}`}><Icon name="chart" /></button><button className="row-action delete-row-action" type="button" onClick={() => onDelete(link)} aria-label={`Supprimer ${link.shortUrl}`}><Icon name="delete" /></button></span></td>
    </tr>
  );
}

function QRCodeModal({ link, onClose }) {
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const shortUrl = link.shortUrl;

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
  const linkCode = link.slug;
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slowRequest, setSlowRequest] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!API_BASE_URL || !accessToken) return undefined;
    const controller = new AbortController();
    requestApi(`/links/${encodeURIComponent(linkCode)}/stats`, {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${accessToken}` },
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
  }, [accessToken, linkCode, retryCount]);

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
        {loading ? <div className="analytics-loading" role="status"><span className="loading-spinner" /><span>{slowRequest ? "Le serveur met plus de temps à répondre ; veuillez patienter." : "Chargement des statistiques…"}</span></div> : error ? <div className="links-load-error" role="alert"><strong>Impossible de charger les statistiques</strong><span>{error}</span><button className="cancel-button" type="button" onClick={retryStats}>Réessayer</button></div> : stats && <>
          <div className="analytics-summary">
            <div><span>Clics au total</span><strong>{stats.totalClicks.toLocaleString("fr-FR")}</strong></div>
            <div><span>Statut</span><strong className={`status status-${link.kind}`}>{link.status}</strong></div>
          </div>
          <section className="analytics-trend-panel">
            <div className="analytics-section-heading"><div><h3>Évolution des clics</h3><p>Activité sur les 30 derniers jours</p></div><strong>{stats.totalClicks.toLocaleString("fr-FR")} <small>clics</small></strong></div>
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
    if (cleanSlug && !/^[A-Za-z0-9_-]{3,32}$/.test(cleanSlug)) {
      setError("L’alias doit contenir 3 à 32 lettres, chiffres, tirets ou tirets bas.");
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
          <div className="slug-input"><input id="custom-slug" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="Alias personnalisé" maxLength={32} /></div>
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
        const result = await requestApi("/auth/register", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }, () => setSlowRequest(true));
        if (!result || (typeof result.id !== "number" && typeof result.id !== "string") || typeof result.email !== "string" || result.email.toLowerCase() !== email.toLowerCase()) {
          throw new Error("Le serveur a renvoyé une confirmation d’inscription invalide.");
        }
        setMode("login");
        setMessage("Votre compte est créé. Connectez-vous avec vos identifiants.");
        return;
      }

      const session = await requestApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }, () => setSlowRequest(true));
      if (!session || typeof session.access_token !== "string" || session.token_type !== "bearer") {
        throw new Error("Le serveur a renvoyé un jeton de connexion invalide.");
      }
      const user = { email };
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
            <div><h2 id="auth-title">{isSignup ? "Créer votre compte" : "Bon retour parmi nous"}</h2><p>{isSignup ? "Créez un accès à votre espace LinkPulse." : "Connectez-vous à votre espace LinkPulse."}</p></div>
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
  const [healthState, setHealthState] = useState(API_BASE_URL ? "checking" : "error");
  const [healthError, setHealthError] = useState(API_BASE_URL ? "" : "VITE_API_URL n’est pas configurée. Définissez l’adresse de l’API puis redémarrez Vite.");
  const [healthSlowRequest, setHealthSlowRequest] = useState(false);
  const [healthRetry, setHealthRetry] = useState(0);
  const [links, setLinks] = useState([]);
  const [accessToken, setAccessToken] = useState(() => window.localStorage.getItem("linkpulse_access_token") ?? "");
  const [currentUser, setCurrentUser] = useState(() => {
    const email = window.localStorage.getItem("linkpulse_user_email");
    return email ? { email } : null;
  });
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [qrLink, setQrLink] = useState(null);
  const [analyticsLink, setAnalyticsLink] = useState(null);
  const [authMode, setAuthMode] = useState("");
  const [errorStatus, setErrorStatus] = useState(() => getErrorStatus(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [toast, setToast] = useState("");
  const [linksLoading, setLinksLoading] = useState(() => Boolean(window.localStorage.getItem("linkpulse_access_token")));
  const [linksSlowRequest, setLinksSlowRequest] = useState(false);
  const [linksError, setLinksError] = useState("");
  const [reloadLinks, setReloadLinks] = useState(0);
  const [dashboardStats, setDashboardStats] = useState({ totalClicks: 0, byDay: [], byBrowser: [], byOs: [], byCountry: [] });
  const [dashboardStatsLoading, setDashboardStatsLoading] = useState(() => Boolean(window.localStorage.getItem("linkpulse_access_token")));
  const [dashboardStatsError, setDashboardStatsError] = useState("");
  const [statsRetry, setStatsRetry] = useState(0);
  const [createLoading, setCreateLoading] = useState(false);
  const [createSlowRequest, setCreateSlowRequest] = useState(false);

  useEffect(() => {
    if (!API_BASE_URL) return undefined;
    const controller = new AbortController();
    requestApi("/health", { signal: controller.signal }, () => setHealthSlowRequest(true))
      .then((payload) => {
        if (payload?.status !== "ok") throw new Error("L’API a répondu, mais son état de santé est invalide.");
        setHealthState("ready");
      })
      .catch((error) => {
        if (!(error instanceof Error && error.name === "AbortError")) {
          setHealthError(error instanceof Error ? error.message : "Le backend est injoignable.");
          setHealthState("error");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setHealthSlowRequest(false);
      });
    return () => controller.abort();
  }, [healthRetry]);

  const filteredLinks = useMemo(() => links.filter((link) => {
    const matchesFilter = filter === "all" || (filter === "active" ? link.kind !== "expired" : link.kind === "expired");
    const matchesQuery = `${link.slug} ${link.destination}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesQuery;
  }), [filter, links, query]);
  const visibleLinks = showAll ? filteredLinks : filteredLinks.slice(0, 5);
  const totalClicks = links.reduce((total, link) => total + link.clicks, 0);

  useEffect(() => {
    if (healthState !== "ready") return undefined;
    if (!accessToken) return undefined;
    const controller = new AbortController();
    requestApi("/links", {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${accessToken}` },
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
          setDashboardStatsLoading(false);
          if (error?.status === 401) {
            window.localStorage.removeItem("linkpulse_access_token");
            window.localStorage.removeItem("linkpulse_user_email");
            setAccessToken("");
            setCurrentUser(null);
            setLinks([]);
            setLinksError("");
            setDashboardStats({ totalClicks: 0, byDay: [], byBrowser: [], byOs: [], byCountry: [] });
            notify("Votre session a expiré. Connectez-vous à nouveau.");
          }
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLinksLoading(false);
          setLinksSlowRequest(false);
        }
      });
    return () => controller.abort();
  }, [accessToken, healthState, reloadLinks]);

  useEffect(() => {
      if (healthState !== "ready" || !accessToken || linksLoading || linksError) return undefined;
      const controller = new AbortController();
      Promise.all(links.map((link) => requestApi(`/links/${encodeURIComponent(link.slug)}/stats`, {
        signal: controller.signal,
        headers: { Authorization: `Bearer ${accessToken}` },
      }).then(normalizeAnalytics)))
        .then((results) => {
          const byDay = new Map();
          const byBrowser = new Map();
          const byOs = new Map();
          const byCountry = new Map();
          let total = 0;
          for (const result of results) {
            total += result.totalClicks;
            for (const item of result.byDay) byDay.set(item.date, (byDay.get(item.date) ?? 0) + item.count);
            for (const item of result.byBrowser) byBrowser.set(item.name, (byBrowser.get(item.name) ?? 0) + item.count);
            for (const item of result.byOs) byOs.set(item.name, (byOs.get(item.name) ?? 0) + item.count);
            for (const item of result.byCountry) byCountry.set(item.name, (byCountry.get(item.name) ?? 0) + item.count);
          }
          const toList = (items) => [...items].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
          setDashboardStats({
            totalClicks: total,
            byDay: [...byDay].map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
            byBrowser: toList(byBrowser),
            byOs: toList(byOs),
            byCountry: toList(byCountry),
          });
          setDashboardStatsError("");
        })
        .catch((error) => {
          if (!(error instanceof Error && error.name === "AbortError")) {
            setDashboardStatsError(error instanceof Error ? error.message : "Le chargement des statistiques a échoué.");
            if (error?.status === 401) {
              window.localStorage.removeItem("linkpulse_access_token");
              window.localStorage.removeItem("linkpulse_user_email");
              setAccessToken("");
              setCurrentUser(null);
              setLinks([]);
              setDashboardStats({ totalClicks: 0, byDay: [], byBrowser: [], byOs: [], byCountry: [] });
              notify("Votre session a expiré. Connectez-vous à nouveau.");
            }
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setDashboardStatsLoading(false);
        });
      return () => controller.abort();
  }, [accessToken, healthState, links, linksError, linksLoading, statsRetry]);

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
  }

  function navigateHome() {
    window.history.pushState({}, "", "/");
    setErrorStatus(null);
  }

  function retryLinkLoad() {
    setLinksLoading(true);
    setDashboardStatsLoading(true);
    setLinksSlowRequest(false);
    setLinksError("");
    setReloadLinks((value) => value + 1);
  }

  function changeLinkFilter(value) {
    setFilter(value);
    setShowAll(false);
  }

  function changeSearchQuery(value) {
    setQuery(value);
    setShowAll(false);
  }

  async function copyLink(link) {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      notify("Lien copié dans le presse-papiers !");
    } catch {
      notify(`Votre lien : ${link.shortUrl}`);
    }
  }

  function handleAuthenticated({ accessToken: token, user }) {
    window.localStorage.setItem("linkpulse_access_token", token);
    window.localStorage.setItem("linkpulse_user_email", user.email);
    setAccessToken(token);
    setCurrentUser(user);
    setLinksLoading(true);
    setLinksSlowRequest(false);
    setLinksError("");
    setDashboardStats({ totalClicks: 0, byDay: [], byBrowser: [], byOs: [], byCountry: [] });
    setDashboardStatsLoading(true);
    setDashboardStatsError("");
    notify(`Connecté en tant que ${user.email}.`);
  }

  function logout() {
    window.localStorage.removeItem("linkpulse_access_token");
    window.localStorage.removeItem("linkpulse_user_email");
    setAccessToken("");
    setCurrentUser(null);
    setLinks([]);
    setDashboardStats({ totalClicks: 0, byDay: [], byBrowser: [], byOs: [], byCountry: [] });
    setDashboardStatsLoading(false);
    setDashboardStatsError("");
    notify("Vous êtes déconnecté.");
  }

  async function createLink({ destination, slug, expiry, clickLimit }) {
    if (!accessToken) return "Connectez-vous pour créer un lien.";
    setCreateLoading(true);
    setCreateSlowRequest(false);
    try {
      const payload = await requestApi("/links", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          url: destination,
          ...(slug ? { alias: slug } : {}),
          ...(expiry ? { expires_at: new Date(`${expiry}T23:59:59`).toISOString() } : {}),
          ...(clickLimit ? { max_clicks: Number(clickLimit) } : {}),
        }),
      }, () => setCreateSlowRequest(true));
      if (!payload?.code) {
        throw new Error("Le serveur n’a pas renvoyé le lien créé.");
      }
      const newLink = normalizeApiLink(payload);
      setLinks((current) => [newLink, ...current.filter((link) => link.slug !== newLink.slug)]);
      setDashboardStatsLoading(true);
      setDashboardStatsError("");
      setFilter("all");
      setQuery("");
      setShowAll(false);
      setModalOpen(false);
      setQrLink(newLink);
      notify(`Votre lien ${newLink.shortUrl} est prêt !`);
      return "";
    } catch (error) {
      return error instanceof Error ? error.message : "La création du lien a échoué.";
    } finally {
      setCreateLoading(false);
      setCreateSlowRequest(false);
    }
  }

  async function deleteLink(link) {
    if (!window.confirm(`Supprimer le lien ${link.shortUrl} ?`)) return;
    try {
      await requestApi(`/links/${encodeURIComponent(link.slug)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setLinks((current) => current.filter((item) => item.slug !== link.slug));
      setDashboardStatsLoading(true);
      setDashboardStatsError("");
      notify("Le lien a été supprimé.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "La suppression du lien a échoué.");
    }
  }

  function retryDashboardStats() {
    setDashboardStatsLoading(true);
    setDashboardStatsError("");
    setStatsRetry((value) => value + 1);
  }

  if (healthState !== "ready") {
    return (
      <main className="app-startup">
        <section className="app-startup-card" role={healthState === "error" ? "alert" : "status"}>
          <Brand href="/" />
          {healthState === "checking" ? <><span className="loading-spinner" /><h1>Réveil du serveur en cours (~30s)…</h1><p>{healthSlowRequest ? "Le backend Render met un peu plus de temps à démarrer. Veuillez patienter." : "Connexion au backend LinkPulse…"}</p></> : <><h1>Connexion au backend impossible</h1><p>{healthError}</p><button className="primary-button" type="button" onClick={() => { setHealthState("checking"); setHealthSlowRequest(false); setHealthRetry((value) => value + 1); }}>Réessayer</button></>}
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar linksCount={links.length} isOpen={menuOpen} activeSection={activeSection} onNavigate={navigate} user={currentUser} />
      <main className="main-content" id="dashboard">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label="Ouvrir la navigation" onClick={() => setMenuOpen((value) => !value)}><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>LinkPulse</span><span className="breadcrumb-divider">/</span><strong>Tableau de bord</strong></div>
          <div className="topbar-actions">{currentUser ? <><span className="signed-in-email">{currentUser.email}</span><button className="auth-topbar-link" type="button" onClick={logout}>Se déconnecter</button></> : <><button className="auth-topbar-link" type="button" onClick={() => setAuthMode("login")}>Se connecter</button><button className="primary-button auth-topbar-button" type="button" onClick={() => setAuthMode("signup")}>Créer un compte</button></>}</div>
        </header>

        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow"><span className="live-dot" /> VOTRE ESPACE LINKPULSE</p><h1>{currentUser ? `Bonjour ${currentUser.email.split("@")[0]}` : "Bienvenue sur LinkPulse"} <span className="wave" aria-hidden="true">✦</span></h1><p className="welcome-subtitle">{currentUser ? "Voici les données réelles de vos liens." : "Connectez-vous pour consulter et gérer vos liens."}</p></div></section>

          <section className="stats-grid" aria-label="Statistiques principales">
            <StatCard title="Clics au total" value={totalClicks.toLocaleString("fr-FR")} caption="Total cumulé renvoyé par l’API" icon="arrow" tone="purple" />
            <StatCard title="Mes liens" value={links.length.toLocaleString("fr-FR")} caption={currentUser ? "Liens de votre compte" : "Connectez-vous pour charger vos liens"} icon="link" tone="mint" />
          </section>

          <section className="content-grid" id="analytics" aria-label="Analytiques des liens">
            {!currentUser ? <article className="panel analytics-auth-prompt"><h2>Vos statistiques vous attendent</h2><p>Connectez-vous pour afficher les clics, les navigateurs, les systèmes et les pays de vos visiteurs.</p><button className="primary-button" type="button" onClick={() => setAuthMode("login")}>Se connecter</button></article> : dashboardStatsLoading ? <div className="analytics-loading" role="status"><span className="loading-spinner" /><span>Chargement des statistiques réelles…</span></div> : dashboardStatsError ? <div className="links-load-error" role="alert"><strong>Impossible de charger les statistiques</strong><span>{dashboardStatsError}</span><button className="cancel-button" type="button" onClick={retryDashboardStats}>Réessayer</button></div> : <>
              <article className="panel activity-panel"><div className="panel-header"><div><h2>Activité des clics</h2><p>30 derniers jours · données de l’API</p></div></div><div className="chart-legend"><span><i className="legend-dot" />Clics</span><strong>{dashboardStats.totalClicks.toLocaleString("fr-FR")} <small>au total</small></strong></div><ActivityChart items={dashboardStats.byDay} /></article>
              <VisitorsPanel stats={dashboardStats} />
            </>}
          </section>

          <section className="panel links-panel" id="links">
            <div className="panel-header links-header"><div><h2>Mes liens</h2><p>Liens et statistiques chargés depuis votre compte</p></div><button className="primary-button" onClick={() => currentUser ? setModalOpen(true) : setAuthMode("login")} type="button"><Icon name="plus" />Créer un lien</button></div>
            <div className="table-toolbar">
              <div className="tabs" role="tablist" aria-label="Filtrer les liens">
                {[["all", "Tous les liens"], ["active", "Actifs"], ["expired", "Expirés"]].map(([value, label]) => <button className={`tab${filter === value ? " active" : ""}`} key={value} onClick={() => changeLinkFilter(value)} type="button" role="tab" aria-selected={filter === value}>{label}{value === "all" && <span>{links.length}</span>}</button>)}
              </div>
              <label className="search-box"><Icon name="search" /><input type="search" value={query} onChange={(event) => changeSearchQuery(event.target.value)} placeholder="Rechercher un lien..." aria-label="Rechercher un lien" /><kbd>⌘ K</kbd></label>
            </div>
            <div className="table-wrap">
              {linksLoading ? <LinkTableSkeleton slowRequest={linksSlowRequest} /> : linksError ? <div className="links-load-error" role="alert"><strong>Impossible de charger les liens</strong><span>{linksError}</span><button className="cancel-button" type="button" onClick={retryLinkLoad}>Réessayer</button></div> : !currentUser ? <div className="empty-state"><span className="empty-icon"><Icon name="link" /></span><strong>Connectez-vous pour voir vos liens</strong><span>Les liens sont privés et associés à votre compte.</span><button className="primary-button" type="button" onClick={() => setAuthMode("login")}>Se connecter</button></div> : <>
                <table><thead><tr><th>LIEN</th><th>CLICS</th><th>CRÉÉ LE</th><th>STATUT</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visibleLinks.map((link) => <LinkRow key={link.slug} link={link} onCopy={copyLink} onDetails={setAnalyticsLink} onQrCode={setQrLink} onDelete={deleteLink} />)}</tbody></table>
                {filteredLinks.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" /></span><strong>{links.length ? "Aucun lien trouvé" : "Aucun lien pour le moment"}</strong><span>{links.length ? "Essayez un autre mot-clé ou filtre." : "Créez un lien pour commencer."}</span></div>}
              </>}
            </div>
            <div className="table-footer"><span>{linksLoading ? "Chargement des liens…" : linksError ? "Les liens ne sont pas disponibles" : !currentUser ? "Connectez-vous pour afficher vos liens" : filteredLinks.length ? `Affichage de ${visibleLinks.length} lien${visibleLinks.length > 1 ? "s" : ""} sur ${filteredLinks.length}` : "Aucun résultat"}</span>{!linksLoading && !linksError && currentUser && filteredLinks.length > 5 && <button className="view-all-button" type="button" onClick={() => setShowAll((value) => !value)}>{showAll ? "Réduire la liste ↑" : "Voir tous les liens →"}</button>}</div>
          </section>
          <footer className="page-footer"><span>© LinkPulse</span><span>Vos liens, vos statistiques.</span></footer>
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
