const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const SHORT = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

const PRODUCT_NAMES = {
  bc: "Attapulgite Basse Carbonatation",
  vrac: "Attapulgite Vrac",
  mine: "Attapulgite Minerai Brut",
  mal: "Hormite Malaxage",
  cla: "Hormite Classique",
  bb: "Hormite Big Bag",
};

const ICONS = {
  board: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  boxes: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></svg>',
  truck: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 7h13v10H1z"/><path d="M14 10h4l3 3v4h-7V10z"/><circle cx="5.5" cy="18.5" r="1.5"/><circle cx="17.5" cy="18.5" r="1.5"/></svg>',
  mine: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 3 9v2h18V9L12 3z"/><path d="M5 11v8h4v-5h6v5h4v-8"/></svg>',
  mix: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4h12"/><path d="M8 4v4l-4 8a4 4 0 0 0 3.5 6h9a4 4 0 0 0 3.5-6l-4-8V4"/><path d="M9 14h6"/></svg>',
  grain: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c4 3 6 6 6 10a6 6 0 0 1-12 0c0-4 2-7 6-10z"/><path d="M12 13v8"/></svg>',
  bag: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 7V5a4 4 0 0 1 8 0v2"/><rect x="5" y="7" width="14" height="14" rx="2"/><path d="M9 12h6"/></svg>',
  port: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 17h18"/><path d="M12 3v10"/><path d="M7 9h10l2 4H5l2-4z"/><path d="M5 21c2-3 4-4 7-4s5 1 7 4"/></svg>',
  settings: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V20a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H4a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z"/></svg>',
  bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>',
  refresh: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a9 9 0 1 1-2.6-6.3"/><path d="M21 3v6h-6"/></svg>',
  chevron: '<svg class="ico chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 9 6 6 6-6"/></svg>',
  panel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>',
  collapse: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 18 9 12l6-6"/></svg>',
  expand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6"/></svg>',
  excel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m8.5 12.5 3.5 4.5M12 12.5l-3.5 4.5"/><path d="M15.5 12.5v4.5h2"/></svg>',
  save: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
  menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  user: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
  lock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  logout: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  alert: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.3 3.9 1.8 19a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  factory: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 20h20"/><path d="M5 20V10l5 3V10l5 3V8l7 4v8"/><path d="M9 20v-3h4v3"/></svg>',
  note: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/></svg>',
  ship: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1"/><path d="M19.4 18H4.6L3 12h18l-1.6 6z"/><path d="M12 12V4l7 3-1.5 3"/></svg>',
  trend: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
  audit: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M3.5 9a9 9 0 0 1 2.2-3"/></svg>',
  eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.1A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-2.2 3.3"/><path d="M6.1 6.1C3.7 7.8 2 12 2 12s3.5 7 10 7a10.4 10.4 0 0 0 4.2-.9"/></svg>',
  home: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10.5V20h14v-9.5"/><path d="M10 20v-5h4v5"/></svg>',
  people: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><path d="M14.5 19a5 5 0 0 1 7.5-4.3"/></svg>',
};

const MODULES = [
  {
    id: "production",
    label: "Production",
    desc: "Journal de production, stocks usine et ports, préparation bateau.",
    icon: "factory",
  },
  {
    id: "rh",
    label: "Gestion des employés",
    desc: "RH, effectifs, fiches collaborateurs et suivi du personnel.",
    icon: "people",
  },
];

const RH_NAV = [
  {
    label: "Ressources humaines",
    items: [
      { id: "rh-board", label: "Tableau de bord", icon: "board" },
      { id: "employees", label: "Employés", icon: "people" },
      { id: "retirement", label: "Ancienneté / Retraite", icon: "alert", badgeKey: "retirement" },
      { id: "cdd", label: "Contrats CDD", icon: "note", badgeKey: "cdd" },
    ],
  },
];

const RH_PAGE_TITLES = {
  "rh-board": "Tableau de bord RH",
  employees: "Employés",
  retirement: "Ancienneté / Retraite",
  cdd: "Contrats CDD",
};

const NAV = [
  {
    label: "Vue D'ensemble",
    items: [
      { id: "board", label: "Tableau De Bord", icon: "board" },
      { id: "stock", label: "Inventaire / Stock", icon: "boxes", badgeKey: "bc" },
    ],
  },
  {
    label: "Attapulgite",
    items: [
      { id: "bc", label: PRODUCT_NAMES.bc, icon: "boxes" },
      { id: "vrac", label: PRODUCT_NAMES.vrac, icon: "truck" },
      { id: "mine", label: PRODUCT_NAMES.mine, icon: "mine" },
    ],
  },
  {
    label: "Hormite",
    items: [
      { id: "mal", label: PRODUCT_NAMES.mal, icon: "mix" },
      { id: "cla", label: PRODUCT_NAMES.cla, icon: "grain" },
      { id: "bb", label: PRODUCT_NAMES.bb, icon: "bag" },
    ],
  },
  {
    label: "Ports",
    items: [
      { id: "ports", label: "Stocks Ports", icon: "port", badgeKey: "ports" },
    ],
  },
  {
    label: "Administration",
    items: [
      { id: "bateau", label: "Paramètres", icon: "settings" },
      { id: "audit", label: "Journal", icon: "audit" },
      { id: "users", label: "Utilisateurs", icon: "user", adminOnly: true },
    ],
  },
];

const PAGE_TITLES = {
  board: "Tableau De Bord",
  stock: "Inventaire / Stock",
  bc: PRODUCT_NAMES.bc,
  vrac: PRODUCT_NAMES.vrac,
  mine: PRODUCT_NAMES.mine,
  mal: PRODUCT_NAMES.mal,
  cla: PRODUCT_NAMES.cla,
  bb: PRODUCT_NAMES.bb,
  ports: "Stocks Ports",
  bateau: "Paramètres",
  audit: "Journal",
  users: "Utilisateurs",
  profile: "Mon Profil",
};

const ROLE_LABELS = {
  admin: "Administrateur",
  editor: "Éditeur",
  viewer: "Lecteur",
};

const TOKEN_KEY = "senmines_token";
const REMEMBER_KEY = "senmines_remember";
const REMEMBER_USER_KEY = "senmines_remember_user";

function readStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
}

function rememberedUsername() {
  try {
    return localStorage.getItem(REMEMBER_USER_KEY) || "";
  } catch (_) {
    return "";
  }
}

function isRememberEnabled() {
  try {
    return localStorage.getItem(REMEMBER_KEY) === "1";
  } catch (_) {
    return false;
  }
}

function isAppPage(page) {
  return Object.prototype.hasOwnProperty.call(PAGE_TITLES, page);
}

function isRhPage(page) {
  return Object.prototype.hasOwnProperty.call(RH_PAGE_TITLES, page);
}

function parseHashRoute() {
  const parts = decodeURIComponent((location.hash || "").replace(/^#\/?/, ""))
    .split(/[/?&]/)
    .filter(Boolean);
  const head = parts[0] || "";
  if (!head || head === "login") return { module: "", page: "" };
  if (head === "hub") return { module: "hub", page: "" };
  if (head === "rh") return { module: "rh", page: isRhPage(parts[1]) ? parts[1] : "rh-board" };
  if (head === "production") {
    const page = parts[1] || "board";
    return { module: "production", page: isAppPage(page) ? page : "board" };
  }
  if (isAppPage(head)) return { module: "production", page: head };
  return { module: "hub", page: "" };
}

function pageFromHash() {
  return parseHashRoute().page;
}

function applyRouteFromUrl() {
  const route = parseHashRoute();
  if (!route.module) return;
  state.module = route.module;
  if (route.module === "production") {
    if (route.page === "users" && state.user && !isAdmin()) state.page = "board";
    else state.page = route.page || "board";
  } else if (route.module === "rh") {
    state.rhPage = route.page || "employees";
  }
}

function syncRouteToUrl() {
  if (!state.user) {
    if (location.hash && location.hash !== "#/login") history.replaceState(null, "", location.pathname + "#/login");
    return;
  }
  let want = "#/hub";
  if (state.module === "production") want = "#/production/" + (state.page || "board");
  else if (state.module === "rh") want = "#/rh/" + (state.rhPage || "rh-board");
  else want = "#/hub";
  if (location.hash !== want) history.replaceState(null, "", location.pathname + want);
}

function syncDocumentTitle() {
  if (!state.user) {
    document.title = "Connexion — Senegal Mines";
    return;
  }
  if (state.module === "hub" || !state.module) {
    document.title = "Modules — Senegal Mines";
    return;
  }
  if (state.module === "rh") {
    document.title = (RH_PAGE_TITLES[state.rhPage] || "RH") + " — Senegal Mines";
    return;
  }
  if (!state.data) {
    document.title = "Chargement — Senegal Mines";
    return;
  }
  const name = PAGE_TITLES[state.page] || "Production";
  document.title = name + " — Senegal Mines";
}

function enterModule(moduleId) {
  if (moduleId === "production") {
    state.module = "production";
    state.page = "board";
    state.userMenuOpen = false;
    return;
  }
  if (moduleId === "rh") {
    state.module = "rh";
    state.rhPage = "rh-board";
    state.userMenuOpen = false;
  }
}

function goHub() {
  state.module = "hub";
  state.userMenuOpen = false;
}

const AUDIT_SOURCE_LABELS = {
  save: "Saisie",
  rollback: "Restauration",
  migrate: "Migration",
  seed: "Seed",
  "seed-file": "Seed fichier",
  backfill: "Initialisation",
};

const LINES = {
  bc: {
    line: "attBc",
    title: PRODUCT_NAMES.bc,
    lede: "Extraction à l'usine et sorties Senmines / prestataires. Le stock se calcule tout seul.",
    groups: [
      { name: "Usine", cols: [
        { key: "extraction", label: "Extraction (t)", kind: "num" },
        { key: "obs", label: "Observations", kind: "text" },
      ]},
      { name: "Port Dakar", cols: [
        { key: "dkS", label: "Senmines", kind: "num" },
        { key: "dkP", label: "Prestataires", kind: "num" },
        { key: "dkT", label: "Total", kind: "calc" },
      ]},
      { name: "Port Kaolack", cols: [
        { key: "klS", label: "Senmines", kind: "num" },
        { key: "klP", label: "Prestataires", kind: "num" },
        { key: "klT", label: "Total", kind: "calc" },
      ]},
      { name: "Stock", cols: [
        { key: "autres", label: "Autres clients", kind: "num" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
      ]},
    ],
  },
  vrac: {
    line: "vrac",
    title: PRODUCT_NAMES.vrac,
    lede: "La production du jour vaut les heures multipliées par la cadence (11 tonnes / heure si la cadence est vide).",
    groups: [
      { name: "Production", cols: [
        { key: "hours", label: "Heures", kind: "num" },
        { key: "rate", label: "Tonnes / heure", kind: "num" },
        { key: "production", label: "Production (t)", kind: "calc" },
      ]},
      { name: "Qualité", cols: [
        { key: "h2o", label: "Humidité (%)", kind: "num" },
        { key: "dens", label: "Densité", kind: "num" },
        { key: "lt05", label: "Granulométrie < 0,5 mm", kind: "num" },
        { key: "b05_085", label: "Granulométrie 0,5–0,85 mm", kind: "num" },
        { key: "b085_1", label: "Granulométrie 0,85–1 mm", kind: "num" },
        { key: "b1_17", label: "Granulométrie 1–1,7 mm", kind: "num" },
        { key: "b17_335", label: "Granulométrie 1,7–3,35 mm", kind: "num" },
        { key: "b335_5", label: "Granulométrie 3,35–5 mm", kind: "num" },
        { key: "b5_63", label: "Granulométrie 5–6,3 mm", kind: "num" },
        { key: "gt63", label: "Granulométrie > 6,3 mm", kind: "num" },
        { key: "abs", label: "Absorption", kind: "num" },
        { key: "caco", label: "Carbonate de calcium", kind: "num" },
        { key: "ph", label: "pH", kind: "num" },
      ]},
      { name: "Port Dakar", cols: [
        { key: "dkS", label: "Senmines", kind: "num" },
        { key: "dkP", label: "Prestataires", kind: "num" },
        { key: "dkT", label: "Total", kind: "calc" },
      ]},
      { name: "Port Kaolack", cols: [
        { key: "klS", label: "Senmines", kind: "num" },
        { key: "klP", label: "Prestataires", kind: "num" },
        { key: "klT", label: "Total", kind: "calc" },
      ]},
      { name: "Stock", cols: [
        { key: "autres", label: "Autres clients", kind: "num" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
      ]},
    ],
  },
  mine: {
    line: "mine",
    title: PRODUCT_NAMES.mine,
    lede: "Les sorties suivent la production attapulgite vrac multipliée par le ratio du mois.",
    groups: [
      { name: "Mouvement", cols: [
        { key: "extraction", label: "Extraction (t)", kind: "num" },
        { key: "sorties", label: "Sorties (t)", kind: "calc" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
        { key: "obs", label: "Observations", kind: "text" },
      ]},
    ],
  },
  mal: {
    line: "mal",
    title: PRODUCT_NAMES.mal,
    lede: "Production = heures × cadence (23 tonnes / heure par défaut). Les sorties = production hormite classique × ratio du mois.",
    groups: [
      { name: "Production", cols: [
        { key: "hours", label: "Heures", kind: "num" },
        { key: "rate", label: "Tonnes / heure", kind: "num" },
        { key: "production", label: "Production (t)", kind: "calc" },
        { key: "vide", label: "Taux de vide (%)", kind: "num" },
        { key: "plast", label: "Plasticité", kind: "num" },
      ]},
      { name: "Stock", cols: [
        { key: "sorties", label: "Sorties (t)", kind: "calc" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
      ]},
    ],
  },
  cla: {
    line: "cla",
    title: PRODUCT_NAMES.cla,
    lede: "Production = heures × cadence (6 tonnes / heure par défaut). Le passage en hormite big bag reprend l'ensachage du jour.",
    groups: [
      { name: "Production", cols: [
        { key: "hours", label: "Heures", kind: "num" },
        { key: "rate", label: "Tonnes / heure", kind: "num" },
        { key: "production", label: "Production (t)", kind: "calc" },
      ]},
      { name: "Qualité", cols: [
        { key: "h2o", label: "Humidité (%)", kind: "num" },
        { key: "dens", label: "Densité", kind: "num" },
        { key: "gt4", label: "Granulométrie > 4 mm", kind: "num" },
        { key: "b4_355", label: "Granulométrie 4–3,55 mm", kind: "num" },
        { key: "b355_236", label: "Granulométrie 3,55–2,36 mm", kind: "num" },
        { key: "b236_17", label: "Granulométrie 2,36–1,7 mm", kind: "num" },
        { key: "b17_1", label: "Granulométrie 1,7–1 mm", kind: "num" },
        { key: "b1_05", label: "Granulométrie 1–0,5 mm", kind: "num" },
        { key: "gt05", label: "Granulométrie > 0,5 mm", kind: "num" },
        { key: "abs", label: "Absorption", kind: "num" },
        { key: "ph", label: "pH", kind: "num" },
      ]},
      { name: "Port Dakar", cols: [
        { key: "dkS", label: "Senmines", kind: "num" },
        { key: "dkP", label: "Prestataires", kind: "num" },
        { key: "dkT", label: "Total", kind: "calc" },
      ]},
      { name: "Port Kaolack", cols: [
        { key: "klS", label: "Senmines", kind: "num" },
        { key: "klP", label: "Prestataires", kind: "num" },
        { key: "klT", label: "Total", kind: "calc" },
      ]},
      { name: "Stock", cols: [
        { key: "autres", label: "Autres clients", kind: "num" },
        { key: "versBb", label: "Vers hormite big bag", kind: "calc" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
      ]},
    ],
  },
  bb: {
    line: "bb",
    title: PRODUCT_NAMES.bb,
    lede: "L'ensachage alimente le stock hormite big bag et sort le même tonnage du stock hormite classique.",
    groups: [
      { name: "Ensachage", cols: [
        { key: "hours", label: "Heures", kind: "num" },
        { key: "ensachage", label: "Ensachage (t)", kind: "num" },
        { key: "tph", label: "Tonnes / heure", kind: "calc" },
      ]},
      { name: "Qualité", cols: [
        { key: "h2o", label: "Humidité (%)", kind: "num" },
        { key: "dens", label: "Densité", kind: "num" },
        { key: "lt355", label: "Granulométrie < 3,55 mm", kind: "num" },
        { key: "b355_236", label: "Granulométrie 3,55–2,36 mm", kind: "num" },
        { key: "b236_17", label: "Granulométrie 2,36–1,7 mm", kind: "num" },
        { key: "b17_1", label: "Granulométrie 1,7–1 mm", kind: "num" },
        { key: "b1_05", label: "Granulométrie 1–0,5 mm", kind: "num" },
        { key: "gt05", label: "Granulométrie > 0,5 mm", kind: "num" },
        { key: "abs", label: "Absorption", kind: "num" },
        { key: "ph", label: "pH", kind: "num" },
      ]},
      { name: "Port Dakar", cols: [
        { key: "dkS", label: "Senmines", kind: "num" },
        { key: "dkP", label: "Prestataires", kind: "num" },
        { key: "dkT", label: "Total", kind: "calc" },
      ]},
      { name: "Port Kaolack", cols: [
        { key: "klS", label: "Senmines", kind: "num" },
        { key: "klP", label: "Prestataires", kind: "num" },
        { key: "klT", label: "Total", kind: "calc" },
      ]},
      { name: "Stock", cols: [
        { key: "autres", label: "Autres clients", kind: "num" },
        { key: "regul", label: "Régularisation", kind: "num" },
        { key: "stock", label: "Stock cumulé", kind: "calc" },
      ]},
    ],
  },
};

const PORTS = [
  { id: "attBcPort", label: PRODUCT_NAMES.bc },
  { id: "attPort", label: PRODUCT_NAMES.vrac },
  { id: "hormPort", label: PRODUCT_NAMES.cla },
  { id: "hormPortBb", label: PRODUCT_NAMES.bb },
];

/** Objectifs mensuels de production (t) — alerte prime à l'atteinte. */
const MONTHLY_OBJECTIVES = { vrac: 4500, cla: 2500 };

const state = {
  year: 2026,
  month: 11,
  module: "hub",
  page: "board",
  rhPage: "rh-board",
  port: "attPort",
  search: "",
  rhSearch: "",
  rhFilter: "all",
  rhData: null,
  rhLoading: false,
  data: null,
  view: null,
  userMenuOpen: false,
  darkMode: localStorage.getItem("senmines_dark") !== "0",
  sidebarCollapsed: localStorage.getItem("senmines_sidebar") === "1",
  mobileNavOpen: false,
  audit: [],
  auditLoading: false,
  dbInfo: null,
  token: readStoredToken(),
  user: null,
  users: [],
  loginError: "",
  loginBusy: false,
  rememberMe: isRememberEnabled(),
};

// Phones, landscape phones and tablets: the sidebar becomes an off-canvas drawer (see styles.css, max-width 1024px).
const MOBILE_NAV_QUERY = "(max-width: 1024px)";
function isMobileNav() {
  return !!(window.matchMedia && window.matchMedia(MOBILE_NAV_QUERY).matches);
}

function navCollapsedClass() {
  return state.sidebarCollapsed && !isMobileNav() ? "is-collapsed" : "";
}
function navShellClass() {
  return state.mobileNavOpen && isMobileNav() ? "is-nav-open" : "";
}
function navBurger() {
  return `<button class="nav-burger" type="button" data-act="open-nav" title="Menu" aria-label="Ouvrir le menu" aria-expanded="${state.mobileNavOpen ? "true" : "false"}">${ICONS.menu}</button>`;
}
function navBackdrop() {
  return `<div class="nav-backdrop" data-act="close-nav" aria-hidden="true"></div>`;
}

function apiBase() {
  const raw = (window.SENMINES_API_BASE || "").trim().replace(/\/+$/, "");
  return raw;
}

function apiUrl(path) {
  const p = path.startsWith("/") ? path : "/" + path;
  const base = apiBase();
  return base ? base + p : p;
}

function api(url, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (state.token) headers.Authorization = "Bearer " + state.token;
  return fetch(apiUrl(url), Object.assign({}, opts, { headers }));
}

function userInitials(user) {
  const name = (user && user.fullName) || "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function canWrite() {
  return state.user && (state.user.role === "admin" || state.user.role === "editor");
}

function isAdmin() {
  return state.user && state.user.role === "admin";
}

function setSession(token, user, opts = {}) {
  state.token = token || "";
  state.user = user || null;
  const remember = opts.remember != null ? !!opts.remember : isRememberEnabled();
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (state.token) {
      if (remember) localStorage.setItem(TOKEN_KEY, state.token);
      else sessionStorage.setItem(TOKEN_KEY, state.token);
    }
    if (opts.username != null) {
      if (remember && opts.username) localStorage.setItem(REMEMBER_USER_KEY, String(opts.username));
      else if (!remember) localStorage.removeItem(REMEMBER_USER_KEY);
    }
    localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
    state.rememberMe = remember;
  } catch (_) {}
}

const app = document.getElementById("app");
const modalHost = document.createElement("div");
modalHost.id = "modal-host";
document.body.appendChild(modalHost);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function closeModal() {
  modalHost.innerHTML = "";
  modalHost.className = "";
}

function showAlertModal({ title, message, detail, tone = "danger" }) {
  return new Promise((resolve) => {
    const done = () => {
      closeModal();
      resolve();
    };
    modalHost.className = "is-open";
    modalHost.innerHTML = `
      <div class="modal-backdrop" data-modal-dismiss></div>
      <div class="modal modal-${esc(tone)}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-icon" aria-hidden="true">${tone === "success" ? "✓" : tone === "warn" ? "!" : "!"}</div>
        <div class="modal-body">
          <h2 id="modal-title">${esc(title)}</h2>
          <p class="modal-msg">${esc(message)}</p>
          ${detail ? `<p class="modal-detail">${esc(detail)}</p>` : ""}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn modal-primary" data-modal-ok>Compris</button>
        </div>
      </div>`;
    modalHost.querySelector("[data-modal-ok]").focus();
    modalHost.querySelectorAll("[data-modal-dismiss], [data-modal-ok]").forEach((el) => {
      el.addEventListener("click", done);
    });
    const onKey = (event) => {
      if (event.key === "Escape" || event.key === "Enter") {
        document.removeEventListener("keydown", onKey);
        done();
      }
    };
    document.addEventListener("keydown", onKey);
  });
}

function showConfirmModal({ title, message, confirmLabel = "Confirmer", cancelLabel = "Annuler", tone = "warn" }) {
  return new Promise((resolve) => {
    const finish = (ok) => {
      closeModal();
      resolve(ok);
    };
    modalHost.className = "is-open";
    modalHost.innerHTML = `
      <div class="modal-backdrop" data-modal-cancel></div>
      <div class="modal modal-${esc(tone)}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-icon" aria-hidden="true">?</div>
        <div class="modal-body">
          <h2 id="modal-title">${esc(title)}</h2>
          <p class="modal-msg">${esc(message)}</p>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn ghost" data-modal-cancel>${esc(cancelLabel)}</button>
          <button type="button" class="btn modal-primary" data-modal-ok>${esc(confirmLabel)}</button>
        </div>
      </div>`;
    modalHost.querySelector("[data-modal-ok]").focus();
    modalHost.querySelectorAll("[data-modal-cancel]").forEach((el) => {
      el.addEventListener("click", () => finish(false));
    });
    modalHost.querySelector("[data-modal-ok]").addEventListener("click", () => finish(true));
    const onKey = (event) => {
      if (event.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        finish(false);
      }
    };
    document.addEventListener("keydown", onKey);
  });
}

function showAuditDetailModal(detail, { allowRollback = false } = {}) {
  return new Promise((resolve) => {
    const finish = (ok) => {
      closeModal();
      resolve(ok);
    };
    const changes = (detail.diff && detail.diff.changes) || [];
    const total = (detail.diff && detail.diff.total) || 0;
    const truncated = detail.diff && detail.diff.truncated;
    const rows = changes.length
      ? changes
          .map(
            (item) => `
          <tr>
            <td>${esc(item.path)}</td>
            <td class="audit-current">${esc(String(item.current))}</td>
            <td class="audit-version">${esc(String(item.version))}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="3" class="empty">Aucune différence avec l'état actuel.</td></tr>`;
    modalHost.className = "is-open";
    modalHost.innerHTML = `
      <div class="modal-backdrop" data-modal-cancel></div>
      <div class="modal modal-wide modal-${allowRollback ? "danger" : "warn"}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-body">
          <h2 id="modal-title">Détail saisie #${esc(detail.id)}</h2>
          <p class="modal-msg">
            ${esc(formatAuditDate(detail.savedAt))} · ${esc(AUDIT_SOURCE_LABELS[detail.source] || detail.source || "—")}
            · ${esc(formatBytes(detail.bytes))}
            ${detail.years && detail.years.length ? " · Exercices " + esc(detail.years.join(", ")) : ""}
          </p>
          <p class="modal-detail">${total} différence(s) par rapport à la version actuelle${truncated ? " (aperçu limité)" : ""}. Vérifiez avant toute restauration.</p>
          <div class="audit-diff-wrap">
            <table class="audit-diff-table">
              <thead>
                <tr><th>Emplacement</th><th>Actuel</th><th>Cette version</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn ghost" data-modal-cancel>${allowRollback ? "Annuler" : "Fermer"}</button>
          ${
            allowRollback
              ? `<button type="button" class="btn modal-primary" data-modal-ok>Restaurer cette version</button>`
              : ""
          }
        </div>
      </div>`;
    const okBtn = modalHost.querySelector("[data-modal-ok]");
    if (okBtn) okBtn.focus();
    else modalHost.querySelector("[data-modal-cancel]").focus();
    modalHost.querySelectorAll("[data-modal-cancel]").forEach((el) => {
      el.addEventListener("click", () => finish(false));
    });
    if (okBtn) okBtn.addEventListener("click", () => finish(true));
    const onKey = (event) => {
      if (event.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        finish(false);
      }
    };
    document.addEventListener("keydown", onKey);
  });
}

async function fetchAuditDetail(id) {
  const res = await api("/api/audit/" + id);
  if (!res.ok) throw new Error("detail failed");
  return res.json();
}

function normalizeStore(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Données invalides");
  if (raw.years) return raw;
  const year = Number(raw.meta && raw.meta.year) || 2026;
  return {
    meta: {
      title: (raw.meta && raw.meta.title) || "Productions Sénégal Mines",
      activeYear: year,
      source: (raw.meta && raw.meta.source) || "",
      importedAt: (raw.meta && raw.meta.importedAt) || new Date().toISOString(),
    },
    settings: raw.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } },
    years: {
      [String(year)]: {
        meta: { year, label: "Exercice " + year, openedFrom: null, openedAt: new Date().toISOString() },
        settings: raw.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } },
        months: raw.months || {},
      },
    },
  };
}

function yearList() {
  return Object.keys(state.data.years)
    .map(Number)
    .sort((a, b) => a - b);
}

function yearData() {
  return state.data.years[String(state.year)];
}

function yearSettings() {
  const y = yearData();
  return y.settings || state.data.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } };
}

function activePayload() {
  const y = yearData();
  return {
    meta: { year: state.year },
    settings: yearSettings(),
    months: y.months,
  };
}

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function blankDays(count) {
  return Array.from({ length: count }, () => ({}));
}

function blankMonth(year, month, opening, ratios) {
  const dayCount = daysInMonth(year, month);
  const empty = () => blankDays(dayCount);
  return {
    dayCount,
    opening: JSON.parse(JSON.stringify(opening || {})),
    ratios: Object.assign({ mine: 2.41, mal: 3.2 }, ratios || {}),
    ships: { dakar: {}, kaolack: {} },
    days: {
      attBc: empty(),
      vrac: empty(),
      mine: empty(),
      mal: empty(),
      cla: empty(),
      bb: empty(),
      attBcPort: empty(),
      attPort: empty(),
      hormPort: empty(),
      hormPortBb: empty(),
    },
  };
}

function fmt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) < 0.0005) return "";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n);
}

function dayLabel(day) {
  return `${day} ${SHORT[state.month - 1]}`;
}

function inputVal(value) {
  if (value == null || value === "" || Number(value) === 0) return "";
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  const rounded = Math.round(n * 1000) / 1000;
  return String(rounded).replace(".", ",");
}

function parseNum(text) {
  const clean = String(text || "").trim().replace(/\s/g, "").replace(",", ".");
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

function monthData() {
  return yearData().months[String(state.month)];
}

function monthView() {
  return state.view.months[state.month - 1];
}

function ensureLine(line) {
  const month = monthData();
  if (!month.opening) month.opening = {};
  if (!month.opening[line]) month.opening[line] = {};
  if (!month.days) month.days = {};
  if (!month.days[line]) month.days[line] = [];
  return month;
}

// Freeze the page behind the open drawer and restore the scroll position on close.
let navLockScrollY = 0;
function syncNavLock() {
  const body = document.body;
  const shouldLock = !!(state.mobileNavOpen && isMobileNav() && state.user);
  const locked = body.classList.contains("nav-locked");
  if (shouldLock && !locked) {
    navLockScrollY = window.scrollY || 0;
    body.style.top = -navLockScrollY + "px";
    body.classList.add("nav-locked");
  } else if (!shouldLock && locked) {
    body.classList.remove("nav-locked");
    body.style.top = "";
    window.scrollTo(0, navLockScrollY);
  }
}

function render(opts = {}) {
  syncNavLock();
  document.documentElement.classList.toggle("theme-dark", !!state.darkMode);
  if (!state.user) {
    syncRouteToUrl();
    syncDocumentTitle();
    app.innerHTML = loginPage();
    const userInput = app.querySelector("[name=username]");
    if (userInput && opts.focusLogin !== false) userInput.focus();
    return;
  }
  if (!state.module || state.module === "hub") {
    syncRouteToUrl();
    syncDocumentTitle();
    app.innerHTML = hubPage();
    return;
  }
  if (state.module === "rh") {
    syncRouteToUrl();
    syncDocumentTitle();
    app.innerHTML = rhShell();
    if (opts.focusRhSearch) {
      const scope = opts.rhSearchScope || "top";
      const input =
        app.querySelector(`[data-rh-search][data-rh-scope="${scope}"]`) ||
        app.querySelector("[data-rh-search]");
      if (input) {
        input.focus();
        const pos = opts.caret == null ? input.value.length : opts.caret;
        try {
          input.setSelectionRange(pos, pos);
        } catch (_) {}
      }
    }
    return;
  }
  if (!state.data) {
    syncDocumentTitle();
    app.innerHTML = `<div class="boot-screen" role="status"><div class="boot-spinner" aria-hidden="true"><span class="ring"></span><span class="ring"></span><span class="dot"></span></div><strong>Senegal Mines</strong><span>Chargement…</span></div>`;
    return;
  }
  if (!state.data.years[String(state.year)]) state.year = yearList().at(-1);
  state.data.meta.activeYear = state.year;
  state.view = SenminesCalc.build(activePayload());
  syncRouteToUrl();
  syncDocumentTitle();
  const wrap = document.querySelector(".table-wrap");
  const scroll = wrap ? { top: wrap.scrollTop, left: wrap.scrollLeft } : null;
  app.innerHTML = shell();
  const next = document.querySelector(".table-wrap");
  if (scroll && next) {
    next.scrollTop = scroll.top;
    next.scrollLeft = scroll.left;
  }
  if (opts.focusSearch) {
    const input = app.querySelector("[data-act-search]");
    if (input) {
      input.focus();
      const pos = opts.caret == null ? input.value.length : opts.caret;
      try {
        input.setSelectionRange(pos, pos);
      } catch (_) {}
    }
  }
  animateCounters(app);
}

function passwordField({ name, label, autocomplete = "current-password", required = true, placeholder = "" }) {
  return `
    <label class="password-field">${esc(label)}
      <span class="password-wrap">
        <input name="${esc(name)}" type="password" autocomplete="${esc(autocomplete)}" ${required ? "required" : ""} ${placeholder ? `placeholder="${esc(placeholder)}"` : ""}>
        <button type="button" class="password-toggle" data-act="toggle-password" aria-label="Afficher le mot de passe" title="Afficher / masquer">
          ${ICONS.eye}
        </button>
      </span>
    </label>`;
}

function loginPage() {
  const userValue = rememberedUsername();
  const remember = isRememberEnabled();
  return `
    <div class="login-screen">
      <button class="login-theme-btn" type="button" data-act="toggle-theme" title="${state.darkMode ? "Mode clair" : "Mode sombre"}" aria-label="Thème">
        ${ICONS.moon}
      </button>
      <form class="login-card" data-act-login>
        <img class="login-mark" src="/assets/sen-mines-logo-mark.svg" width="56" height="56" alt="Senegal Mines">
        <h1>Senegal Mines</h1>
        <p class="login-lede">Connexion à la plateforme Senegal Mines</p>
        ${state.loginError ? `<p class="login-error">${esc(state.loginError)}</p>` : ""}
        <label>Identifiant
          <input name="username" autocomplete="username" required value="${esc(userValue)}">
        </label>
        ${passwordField({ name: "password", label: "Mot de passe", autocomplete: "current-password" })}
        <label class="login-remember">
          <input type="checkbox" name="remember" ${remember ? "checked" : ""}>
          <span>Se souvenir de moi</span>
        </label>
        <button class="btn btn-primary login-submit" type="submit" ${state.loginBusy ? "disabled" : ""}>
          ${state.loginBusy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </div>`;
}

function hubPage() {
  const first = ((state.user && state.user.fullName) || "").trim().split(/\s+/)[0] || "vous";
  return `
    <div class="hub-screen">
      <header class="hub-top">
        <div class="hub-brand">
          <img src="/assets/sen-mines-logo-mark.svg" width="48" height="48" alt="">
          <div>
            <strong>Senegal Mines</strong>
            <span>Plateforme métier</span>
          </div>
        </div>
        <div class="hub-actions">
          <div class="hub-user-chip" title="${esc(state.user.fullName)}">
            <div class="hub-avatar" aria-hidden="true">${esc(userInitials(state.user))}</div>
            <div class="hub-user-meta">
              <strong>${esc(state.user.fullName)}</strong>
              <span>${esc(ROLE_LABELS[state.user.role] || state.user.role)}</span>
            </div>
          </div>
          <div class="hub-actions-sep" aria-hidden="true"></div>
          <button class="hub-icon-btn" type="button" data-act="toggle-theme" title="${state.darkMode ? "Mode clair" : "Mode sombre"}" aria-label="Thème">
            ${ICONS.moon}
          </button>
          <button class="hub-icon-btn hub-logout" type="button" data-act="user-action" data-action="deconnexion" title="Déconnexion" aria-label="Déconnexion">
            ${ICONS.logout}
          </button>
        </div>
      </header>
      <main class="hub-main">
        <p class="hub-eyebrow">Bienvenue, ${esc(first)}</p>
        <h1 class="hub-title">Où souhaitez-vous aller ?</h1>
        <p class="hub-sub">Choisissez un module pour continuer.</p>
        <div class="hub-grid">
          ${MODULES.map((mod) => `
            <button type="button" class="hub-card hub-card-${esc(mod.id)}" data-act="enter-module" data-module="${esc(mod.id)}">
              <span class="hub-card-ico">${ICONS[mod.icon] || ""}</span>
              <span class="hub-card-label">${esc(mod.label)}</span>
              <span class="hub-card-desc">${esc(mod.desc)}</span>
              <span class="hub-card-cta">Ouvrir</span>
            </button>`).join("")}
        </div>
      </main>
    </div>`;
}

function rhViews() {
  if (!window.SenRh) return null;
  return window.SenRh.buildViews(state.rhData || window.SenRh.emptyRh());
}

function rhBadges() {
  const views = rhViews();
  if (!views) return { retirement: 0, cdd: 0, total: 0 };
  return {
    retirement: views.summary.retirementAlerts,
    cdd: views.summary.cddAlerts,
    total: views.summary.retirementAlerts + views.summary.cddAlerts,
  };
}

function rhStatusTone(level) {
  if (level === "reached" || level === "expired") return "danger";
  if (level === "warn") return "warn";
  if (level === "missing" || level === "exited") return "muted";
  return "ok";
}

function rhStatusChip(level, label) {
  return `<span class="rh-chip rh-chip-${rhStatusTone(level)}">${esc(label)}</span>`;
}

function rhStatusCell(level, label, { quiet = false } = {}) {
  const tone = rhStatusTone(level);
  let cellClass = "calc";
  if (!quiet) {
    if (tone === "danger") cellClass += " rh-cell-danger";
    else if (tone === "warn") cellClass += " rh-cell-warn";
  } else if (tone === "danger" || tone === "warn") {
    cellClass += " rh-cell-quiet";
  }
  return `<td class="${cellClass}">${rhStatusChip(level, label)}</td>`;
}

function rhFilterOptions() {
  if (state.rhPage === "employees") {
    return [
      { id: "all", label: "Tous" },
      { id: "active", label: "Actifs" },
      { id: "exited", label: "Sortis" },
      { id: "alerts", label: "Alertes" },
    ];
  }
  if (state.rhPage === "retirement") {
    return [
      { id: "all", label: "Tous" },
      { id: "alerts", label: "Alertes" },
      { id: "reached", label: "60 ans atteint" },
      { id: "warn", label: "Sous 3 mois" },
      { id: "ok", label: "Suivi normal" },
    ];
  }
  if (state.rhPage === "cdd") {
    return [
      { id: "all", label: "Tous" },
      { id: "alerts", label: "Alertes" },
      { id: "warn", label: "À renouveler" },
      { id: "expired", label: "Échus" },
      { id: "ok", label: "Valides" },
    ];
  }
  return [
    { id: "all", label: "Vue globale" },
    { id: "alerts", label: "Alertes" },
  ];
}

function rhToolsBar(extra = "") {
  return `<div class="tools">${extra || ""}<button type="button" data-act="rh-reload">${ICONS.refresh}<span>Actualiser</span></button></div>`;
}

function rhStatusCounts() {
  const views = rhViews();
  if (!views) return {};
  if (state.rhPage === "employees") {
    return {
      all: views.employees.length,
      active: views.employees.filter((e) => !e.exitDate && e.active).length,
      exited: views.employees.filter((e) => !!e.exitDate).length,
      alerts: views.summary.retirementAlerts,
    };
  }
  if (state.rhPage === "retirement") {
    return {
      all: views.employees.length,
      alerts: views.summary.retirementAlerts,
      reached: views.employees.filter((e) => e.alertLevel === "reached").length,
      warn: views.employees.filter((e) => e.alertLevel === "warn").length,
      ok: views.employees.filter((e) => e.alertLevel === "ok").length,
    };
  }
  if (state.rhPage === "cdd") {
    return {
      all: views.cddContracts.length,
      alerts: views.summary.cddAlerts,
      warn: views.cddContracts.filter((c) => c.alertLevel === "warn").length,
      expired: views.cddContracts.filter((c) => c.alertLevel === "expired").length,
      ok: views.cddContracts.filter((c) => c.alertLevel === "ok").length,
    };
  }
  return {
    all: views.summary.employees + views.summary.cdd,
    alerts: views.summary.retirementAlerts + views.summary.cddAlerts,
  };
}

function rhStatusFilterBar() {
  const options = rhFilterOptions();
  const counts = rhStatusCounts();
  return `
    <div class="months rh-filter-months" role="group" aria-label="Filtrer par statut">
      ${options.map((f) => {
        const count = counts[f.id];
        const label = count != null ? f.label + " (" + count + ")" : f.label;
        return `<button type="button" data-act="rh-filter" data-filter="${esc(f.id)}" class="${state.rhFilter === f.id ? "active" : ""}">${esc(label)}</button>`;
      }).join("")}
    </div>`;
}

function rhTableSearch(placeholder = "Rechercher…") {
  return `<label class="search rh-table-search">${ICONS.search}<input data-rh-search data-rh-scope="table" placeholder="${esc(placeholder)}" value="${esc(state.rhSearch || "")}" aria-label="${esc(placeholder)}"></label>`;
}

function rhPanelTools(placeholder = "Rechercher…") {
  return `<div class="rh-panel-tools">${rhTableSearch(placeholder)}${rhStatusFilterBar()}</div>`;
}

function rhShell() {
  const theme = state.darkMode ? "theme-dark" : "";
  const collapsed = navCollapsedClass();
  const title = RH_PAGE_TITLES[state.rhPage] || "RH";
  const badges = rhBadges();
  const views = state.rhData ? rhViews() : null;
  const filters = rhFilterOptions();
  const cta =
    state.rhPage === "employees" && canWrite()
      ? `<button class="btn btn-primary topbar-cta" type="button" data-act="rh-emp-new">Nouvel employé</button>`
      : state.rhPage === "cdd" && canWrite()
        ? `<button class="btn btn-primary topbar-cta" type="button" data-act="rh-cdd-new">Nouveau CDD</button>`
        : "";
  return `
    <div class="app-shell ${theme} ${collapsed} ${navShellClass()}">
      <aside class="sidebar ${collapsed}" aria-label="Navigation RH">
        <div class="brand">
          <button class="brand-mark-btn" type="button" data-act="go-hub" title="Retour aux modules" aria-label="Retour aux modules">
            <img class="brand-mark" src="/assets/sen-mines-logo-mark.svg" width="40" height="40" alt="Senegal Mines">
          </button>
          <div class="brand-text">
            <strong>Senegal <em>Mines</em></strong>
            <span>Gestion des employés</span>
          </div>
          <button class="sidebar-toggle" type="button" data-act="toggle-sidebar" title="${state.sidebarCollapsed ? "Déplier le menu" : "Replier le menu"}" aria-label="${state.sidebarCollapsed ? "Déplier le menu" : "Replier le menu"}" aria-expanded="${state.sidebarCollapsed ? "false" : "true"}">
            ${state.sidebarCollapsed ? ICONS.expand : ICONS.collapse}
          </button>
        </div>
        <nav class="nav-section">
          <div class="nav-group">
            <button class="nav-item" data-act="go-hub" title="Modules">
              ${ICONS.home}
              <span class="label">Modules</span>
            </button>
          </div>
          ${RH_NAV.map((section) => `
            <div class="nav-group">
              <div class="nav-label">${esc(section.label)}</div>
              ${section.items.map((item) => `
                <button class="nav-item ${item.id === state.rhPage ? "active" : ""}" data-act="rh-page" data-page="${item.id}" title="${esc(item.label)}">
                  ${ICONS[item.icon] || ""}
                  <span class="label">${esc(item.label)}</span>
                  ${item.badgeKey && badges[item.badgeKey] ? `<span class="badge">${esc(badges[item.badgeKey])}</span>` : ""}
                </button>`).join("")}
            </div>`).join("")}
        </nav>
        <div class="user-menu-wrap ${state.userMenuOpen ? "open" : ""}">
          <button class="user-card" type="button" data-act="toggle-user-menu" aria-expanded="${state.userMenuOpen ? "true" : "false"}">
            <div class="avatar" aria-hidden="true">${esc(userInitials(state.user))}</div>
            <div class="user-meta">
              <strong>${esc(state.user.fullName)}</strong>
              <span>${esc(ROLE_LABELS[state.user.role] || state.user.role)}</span>
            </div>
            ${ICONS.chevron}
          </button>
          <div class="user-dropdown" role="menu">
            <button type="button" role="menuitem" data-act="go-hub">${ICONS.home}<span>Modules</span></button>
            <button type="button" role="menuitem" data-act="user-action" data-action="profil">${ICONS.user}<span>Profil</span></button>
            <button type="button" role="menuitem" data-act="user-action" data-action="securite">${ICONS.lock}<span>Mot de passe</span></button>
            <button type="button" role="menuitem" class="danger" data-act="user-action" data-action="deconnexion">${ICONS.logout}<span>Déconnexion</span></button>
          </div>
        </div>
      </aside>
      ${navBackdrop()}
      <div class="main">
        <header class="app-header">
          <div class="topbar">
            <div class="topbar-left">
              ${navBurger()}
              <div class="topbar-title-wrap">
                <h1>${esc(title)}</h1>
              </div>
            </div>
            <div class="topbar-actions">
              <div class="topbar-cluster">
                <label class="year-select" title="Filtrer">
                  <span class="year-select-label">Filtre</span>
                  <select class="year-select-input" data-rh-filter aria-label="Filtrer les données RH">
                    ${filters.map((f) => `<option value="${esc(f.id)}" ${state.rhFilter === f.id ? "selected" : ""}>${esc(f.label)}</option>`).join("")}
                  </select>
                </label>
                <label class="search">${ICONS.search}<input data-rh-search data-rh-scope="top" placeholder="Rechercher…" value="${esc(state.rhSearch || "")}"></label>
              </div>
              <div class="topbar-cluster topbar-icons">
                <button class="icon-btn" type="button" data-act="go-hub" title="Modules">${ICONS.home}</button>
                <button class="icon-btn" type="button" data-act="toggle-theme" title="${state.darkMode ? "Mode clair" : "Mode sombre"}">${ICONS.moon}</button>
                <button class="icon-btn notif-btn" type="button" data-act="rh-show-alerts" title="Alertes RH">
                  ${ICONS.bell}
                  ${badges.total ? `<span class="notif-badge">${badges.total > 9 ? "9+" : esc(badges.total)}</span>` : ""}
                </button>
                <button class="icon-btn" type="button" data-act="rh-reload" title="Actualiser">${ICONS.refresh}</button>
              </div>
              ${cta}
            </div>
          </div>
        </header>
        <div class="subbar">
          <div class="meta-pills">
            <div class="pill">Aujourd'hui: <strong>${esc(todayLabel())}</strong></div>
            <div class="pill">Effectif: <strong>${esc(views ? views.summary.active : "—")}</strong></div>
            <div class="pill">Alertes: <strong>${esc(badges.total || 0)}</strong></div>
            ${views && views.meta.importedAt ? `<div class="pill">Import: <strong>${esc(new Date(views.meta.importedAt).toLocaleDateString("fr-FR"))}</strong></div>` : ""}
          </div>
          <div class="year-month-nav">
            <div class="months">
              ${filters.map((f) => `
                <button type="button" data-act="rh-filter" data-filter="${esc(f.id)}" class="${state.rhFilter === f.id ? "active" : ""}">${esc(f.label)}</button>
              `).join("")}
            </div>
          </div>
        </div>
        <main class="content">${rhContent()}</main>
      </div>
    </div>`;
}

function rhMatchQuery(row, q) {
  if (!q) return true;
  const hay = [
    row.matricule,
    row.number,
    row.lastName,
    row.firstName,
    row.fullName,
    row.name,
    row.category,
    row.contract,
    row.alertLabel,
    row.age,
    row.daysLeft,
    row.seniority && row.seniority.label,
    row.birthDate && window.SenRh.formatFrDate(row.birthDate),
    row.hireDate && window.SenRh.formatFrDate(row.hireDate),
    row.exitDate && window.SenRh.formatFrDate(row.exitDate),
    row.retirementDate && window.SenRh.formatFrDate(row.retirementDate),
    row.alertDate && window.SenRh.formatFrDate(row.alertDate),
    row.startDateFr,
    row.endDateFr,
  ]
    .filter(Boolean)
    .join(" ");
  return textMatch(hay, q);
}

function rhApplyEmployeeFilter(rows) {
  const f = state.rhFilter || "all";
  if (f === "active") return rows.filter((e) => !e.exitDate && e.active);
  if (f === "exited") return rows.filter((e) => !!e.exitDate);
  if (f === "alerts") return rows.filter((e) => e.alertLevel === "warn" || e.alertLevel === "reached");
  if (f === "reached") return rows.filter((e) => e.alertLevel === "reached");
  if (f === "warn") return rows.filter((e) => e.alertLevel === "warn");
  if (f === "ok") return rows.filter((e) => e.alertLevel === "ok");
  return rows;
}

function rhApplyCddFilter(rows) {
  const f = state.rhFilter || "all";
  if (f === "alerts") return rows.filter((c) => c.alertLevel === "warn" || c.alertLevel === "expired");
  if (f === "warn") return rows.filter((c) => c.alertLevel === "warn");
  if (f === "expired") return rows.filter((c) => c.alertLevel === "expired");
  if (f === "ok") return rows.filter((c) => c.alertLevel === "ok");
  return rows;
}

function rhContent() {
  if (state.rhLoading && !state.rhData) {
    return `<section class="panel"><div class="empty"><strong>Chargement RH…</strong></div></section>`;
  }
  if (!state.rhData) {
    return `
      <section class="panel">
        <div class="empty">
          <strong>Données RH indisponibles</strong>
          <p>Impossible de charger le référentiel employés / CDD.</p>
          <button class="btn btn-primary" type="button" data-act="rh-reload">Réessayer</button>
        </div>
      </section>`;
  }

  if (state.rhPage === "rh-board") return rhBoardPage();
  if (state.rhPage === "retirement") return rhRetirementPage();
  if (state.rhPage === "cdd") return rhCddPage();
  return rhEmployeesPage();
}

function rhBoardPage() {
  const views = rhViews();
  const s = views.summary;
  const q = String(state.rhSearch || "").trim().toLowerCase();
  let retirementRows = views.retirementAlerts.filter((e) => rhMatchQuery(e, q));
  let cddRows = views.cddAlerts.filter((c) => rhMatchQuery(c, q));
  if (state.rhFilter === "alerts") {
    // already alert lists
  } else if (state.rhFilter && state.rhFilter !== "all") {
    retirementRows = rhApplyEmployeeFilter(views.employees).filter((e) => rhMatchQuery(e, q));
    cddRows = rhApplyCddFilter(views.cddContracts).filter((c) => rhMatchQuery(c, q));
  }
  return `
    ${rhToolsBar(`<button class="primary" type="button" data-act="rh-page" data-page="retirement">Ouvrir retraite</button><button type="button" data-act="rh-page" data-page="cdd">Ouvrir CDD</button>`)}
    <div class="note">Alertes retraite : 3 mois avant 60 ans. Alertes CDD : 1 mois avant échéance. Calculs à la date du jour.</div>
    <div class="kpi-grid">
      ${kpi("Effectif actif", s.active, "collaborateurs en poste", "teal", "people")}
      ${kpi("Employés suivis", s.employees, "fiches référentiel", "blue", "user")}
      ${kpi("Alertes retraite", s.retirementAlerts, "sous 3 mois ou âge atteint", s.retirementAlerts ? "orange" : "green", "alert")}
      ${kpi("Âge 60 ans atteint", s.retirementReached, "départs à traiter", s.retirementReached ? "red" : "green", "alert")}
      ${kpi("Contrats CDD", s.cdd, "suivi 2026", "teal", "note")}
      ${kpi("Alertes CDD", s.cddAlerts, "renouvellement / échéance", s.cddAlerts ? "orange" : "green", "bell")}
      ${kpi("CDD échus", s.cddExpired, "contrats dépassés", s.cddExpired ? "red" : "green", "audit")}
      ${kpi("Sources Excel", (views.meta.sources || []).length, "fichiers importés", "blue", "boxes")}
    </div>
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Retraite à surveiller</h2>
        </div>
        <div class="rh-panel-tools">
          ${rhTableSearch("Rechercher…")}
          <button class="btn" type="button" data-act="rh-page" data-page="retirement">Voir la feuille</button>
        </div>
      </div>
      ${retirementRows.length ? `
        <div class="table-wrap">
          <table class="rh-table">
            <thead><tr><th>Matricule</th><th class="text">Nom</th><th>Âge</th><th>Retraite</th><th>Statut</th></tr></thead>
            <tbody>
              ${retirementRows.slice(0, 10).map((e) => `
                <tr>
                  <td class="num">${esc(e.matricule)}</td>
                  <td class="text">${esc(e.fullName)}</td>
                  <td class="num">${e.age != null ? esc(e.age) : "—"}</td>
                  <td class="calc">${esc(window.SenRh.formatFrDate(e.retirementDate))}</td>
                  ${rhStatusCell(e.alertLevel, e.alertLabel, { quiet: true })}
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : `<div class="empty">Aucune alerte retraite pour le filtre actuel.</div>`}
    </section>
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Échéances CDD</h2>
        </div>
        <div class="rh-panel-tools">
          ${rhTableSearch("Rechercher…")}
          <button class="btn" type="button" data-act="rh-page" data-page="cdd">Voir la feuille</button>
        </div>
      </div>
      ${cddRows.length ? `
        <div class="table-wrap">
          <table class="rh-table">
            <thead><tr><th class="text">Nom</th><th>Fin</th><th>Jours</th><th>Catégorie</th><th>Statut</th></tr></thead>
            <tbody>
              ${cddRows.slice(0, 10).map((c) => `
                <tr>
                  <td class="text">${esc(c.name)}</td>
                  <td class="calc">${esc(c.endDateFr)}</td>
                  <td class="num">${c.daysLeft != null ? esc(c.daysLeft) : "—"}</td>
                  <td class="calc">${esc(c.category || "—")}</td>
                  ${rhStatusCell(c.alertLevel, c.alertLabel, { quiet: true })}
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : `<div class="empty">Aucune alerte CDD pour le filtre actuel.</div>`}
      ${views.cddRecap.length ? `
        <div class="rh-recap">
          <h4>Récapitulatif des échéances</h4>
          <ul>
            ${views.cddRecap.map((r) => `
              <li>
                <strong>${esc(window.SenRh.formatFrDate(r.endDate))}</strong>
                — ${esc(r.count)} personne(s)
                ${r.categories ? `<span class="rh-muted">(${esc(r.categories)})</span>` : ""}
              </li>`).join("")}
          </ul>
        </div>` : ""}
    </section>`;
}

function rhEmployeesPage() {
  const views = rhViews();
  const q = String(state.rhSearch || "").trim().toLowerCase();
  const rows = rhApplyEmployeeFilter(views.employees.filter((e) => rhMatchQuery(e, q)));
  const activeCount = views.employees.filter((e) => !e.exitDate).length;
  const exitedCount = views.employees.length - activeCount;
  return `
    ${rhToolsBar(canWrite() ? `<button class="primary" type="button" data-act="rh-emp-new">Nouvel employé</button>` : "")}
    <div class="kpi-grid">
      ${kpi("Fiches", rows.length, "après filtre / recherche", "teal", "people")}
      ${kpi("Actifs", activeCount, "sans date de sortie", "green", "user")}
      ${kpi("Sortis", exitedCount, "historique", exitedCount ? "orange" : "blue", "audit")}
      ${kpi("Alertes retraite", views.summary.retirementAlerts, "à traiter", views.summary.retirementAlerts ? "red" : "green", "alert")}
    </div>
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Référentiel employés</h2>
        </div>
        ${rhPanelTools("Rechercher un employé…")}
      </div>
      <div class="table-wrap">
        <table class="rh-table">
          <thead>
            <tr>
              <th>Matricule</th>
              <th class="text">Nom</th>
              <th class="text">Prénom</th>
              <th>Naissance</th>
              <th>Embauche</th>
              <th>Sortie</th>
              <th>Contrat</th>
              <th>Statut</th>
              ${canWrite() ? "<th></th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((e) => `
              <tr>
                <td class="num">${esc(e.matricule)}</td>
                <td class="text">${esc(e.lastName)}</td>
                <td class="text">${esc(e.firstName)}</td>
                <td class="calc">${esc(window.SenRh.formatFrDate(e.birthDate))}</td>
                <td class="calc">${esc(window.SenRh.formatFrDate(e.hireDate))}</td>
                <td class="calc">${esc(window.SenRh.formatFrDate(e.exitDate))}</td>
                <td class="calc">${esc(e.contract || "—")}</td>
                ${rhStatusCell(e.exitDate ? "exited" : "ok", e.exitDate ? "Sorti" : "Actif")}
                ${canWrite() ? `<td class="rh-actions"><button class="btn" type="button" data-act="rh-emp-edit" data-id="${esc(e.id)}">Modifier</button></td>` : ""}
              </tr>`).join("") : `<tr><td colspan="${canWrite() ? 9 : 8}" class="empty">Aucun employé pour ce filtre.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>`;
}

function rhRetirementPage() {
  const views = rhViews();
  const q = String(state.rhSearch || "").trim().toLowerCase();
  const rows = rhApplyEmployeeFilter(views.employees.filter((e) => rhMatchQuery(e, q)));
  return `
    ${rhToolsBar(`<button class="primary" type="button" data-act="rh-filter" data-filter="alerts">Voir les alertes</button>`)}
    <div class="note">Retraite estimée au 60ᵉ anniversaire. Alerte automatique dès 3 mois avant.</div>
    <div class="kpi-grid">
      ${kpi("Lignes affichées", rows.length, "filtre courant", "teal", "people")}
      ${kpi("Alertes", views.summary.retirementAlerts, "warn + atteint", views.summary.retirementAlerts ? "orange" : "green", "alert")}
      ${kpi("Âge atteint", views.summary.retirementReached, "60 ans et plus", views.summary.retirementReached ? "red" : "green", "alert")}
      ${kpi("Suivi normal", views.employees.filter((e) => e.alertLevel === "ok").length, "hors alerte", "blue", "trend")}
    </div>
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Ancienneté et départs à la retraite</h2>
        </div>
        ${rhPanelTools("Rechercher…")}
      </div>
      <div class="table-wrap">
        <table class="rh-table">
          <thead>
            <tr>
              <th>Matricule</th>
              <th class="text">Nom</th>
              <th>Ancienneté</th>
              <th>Âge</th>
              <th>Retraite estimée</th>
              <th>Date alerte</th>
              <th>Alerte</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((e) => `
              <tr>
                <td class="num">${esc(e.matricule)}</td>
                <td class="text">${esc(e.fullName)}</td>
                <td class="calc">${esc((e.seniority && e.seniority.label) || "—")}</td>
                <td class="num">${e.age != null ? esc(e.age) : "—"}</td>
                <td class="calc">${esc(window.SenRh.formatFrDate(e.retirementDate))}</td>
                <td class="calc">${esc(window.SenRh.formatFrDate(e.alertDate))}</td>
                ${rhStatusCell(e.alertLevel, e.alertLabel)}
              </tr>`).join("") : `<tr><td colspan="7" class="empty">Aucune ligne pour ce filtre.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>`;
}

function rhCddPage() {
  const views = rhViews();
  const q = String(state.rhSearch || "").trim().toLowerCase();
  const rows = rhApplyCddFilter(views.cddContracts.filter((c) => rhMatchQuery(c, q)));
  return `
    ${rhToolsBar(canWrite() ? `<button class="primary" type="button" data-act="rh-cdd-new">Nouveau CDD</button>` : `<button class="primary" type="button" data-act="rh-filter" data-filter="alerts">Voir les alertes</button>`)}
    <div class="note">Renouvellement à prévoir automatiquement 1 mois avant la date de fin.</div>
    <div class="kpi-grid">
      ${kpi("Contrats affichés", rows.length, "filtre courant", "teal", "note")}
      ${kpi("Alertes CDD", views.summary.cddAlerts, "sous 30 jours / échus", views.summary.cddAlerts ? "orange" : "green", "bell")}
      ${kpi("Échus", views.summary.cddExpired, "date dépassée", views.summary.cddExpired ? "red" : "green", "alert")}
      ${kpi("Échéances", views.cddRecap.length, "dates regroupées", "blue", "audit")}
    </div>
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Suivi des échéances CDD</h2>
        </div>
        ${rhPanelTools("Rechercher un contrat…")}
      </div>
      <div class="table-wrap">
        <table class="rh-table">
          <thead>
            <tr>
              <th>N°</th>
              <th class="text">Nom</th>
              <th>Début</th>
              <th>Fin</th>
              <th>Catégorie</th>
              <th>Jours restants</th>
              <th>Suivi / Alerte</th>
              ${canWrite() ? "<th></th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((c) => `
              <tr>
                <td class="num">${esc(c.number)}</td>
                <td class="text">${esc(c.name)}</td>
                <td class="calc">${esc(c.startDateFr)}</td>
                <td class="calc">${esc(c.endDateFr)}</td>
                <td class="calc">${esc(c.category || "—")}</td>
                <td class="num">${c.daysLeft != null ? esc(c.daysLeft) : "—"}</td>
                ${rhStatusCell(c.alertLevel, c.alertLabel)}
                ${canWrite() ? `<td class="rh-actions"><button class="btn" type="button" data-act="rh-cdd-edit" data-id="${esc(c.id)}">Modifier</button></td>` : ""}
              </tr>`).join("") : `<tr><td colspan="${canWrite() ? 8 : 7}" class="empty">Aucun contrat pour ce filtre.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
    ${views.cddRecap.length ? `
      <section class="panel anim-rise">
        <div class="panel-head"><div><h2>Récapitulatif des échéances</h2></div></div>
        <ul class="obs-list">
          ${views.cddRecap.map((r) => `
            <li>
              <strong>${esc(window.SenRh.formatFrDate(r.endDate))}</strong>
              — ${esc(r.count)} personne(s)
              ${r.categories ? `· ${esc(r.categories)}` : ""}
            </li>`).join("")}
        </ul>
      </section>` : ""}`;
}

function searchQuery() {
  return String(state.search || "").trim().toLowerCase();
}

function textMatch(value, q) {
  if (!q) return true;
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .includes(
      q
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
    );
}

function navItemMatches(item, q) {
  if (!q) return true;
  return textMatch(item.label, q) || textMatch(PAGE_TITLES[item.id], q) || textMatch(item.id, q);
}

function searchPageHits() {
  const q = searchQuery();
  if (!q) return [];
  const hits = [];
  for (const section of NAV) {
    for (const item of section.items) {
      if (navItemMatches(item, q)) hits.push({ page: item.id, label: item.label, kind: "page" });
    }
  }
  return hits;
}

function searchNoteHits() {
  const q = searchQuery();
  if (!q) return [];
  return monthNotes().filter((note) => textMatch(note.text, q) || textMatch(note.where, q));
}

function searchBar() {
  const q = searchQuery();
  if (!q) return "";
  const pages = searchPageHits();
  const notes = searchNoteHits();
  return `
    <div class="search-bar">
      <div class="search-bar-summary">
        <strong>Recherche</strong>
        <span>« ${esc(state.search.trim())} » · ${pages.length} page(s), ${notes.length} observation(s)</span>
      </div>
      <div class="search-hits">
        ${pages.length ? pages.map((hit) => `<button type="button" class="search-chip" data-act="page" data-page="${hit.page}">${esc(hit.label)}</button>`).join("") : `<span class="search-empty">Aucune page</span>`}
        ${notes.slice(0, 6).map((note) => `<button type="button" class="search-chip note" data-act="page" data-page="board">${note.day ? "J" + note.day + " · " : ""}${esc(note.where)}</button>`).join("")}
      </div>
      <button type="button" class="btn" data-act="clear-search">Effacer</button>
    </div>`;
}

function todayLabel() {
  const d = new Date();
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
}

function navBadges() {
  const view = monthView();
  const fabriquer = [...view.dashboard.dakar, ...view.dashboard.kaolack].filter((row) => Number(row.fabriquer) > 0).length;
  const portsNeg = ["attBcPort", "attPort", "hormPort", "hormPortBb"].reduce((n, key) => {
    const last = view[key].days.at(-1);
    return n + (Number(last.dkStock) < 0 ? 1 : 0) + (Number(last.klStock) < 0 ? 1 : 0);
  }, 0);
  return { bc: fabriquer || "", ports: portsNeg || "" };
}

function notifCount() {
  const badges = navBadges();
  return (Number(badges.bc) || 0) + (Number(badges.ports) || 0);
}

function shell() {
  const badges = navBadges();
  const alerts = notifCount();
  const theme = state.darkMode ? "theme-dark" : "";
  const collapsed = navCollapsedClass();
  return `
    <div class="app-shell ${theme} ${collapsed} ${navShellClass()}">
      <aside class="sidebar ${collapsed}" aria-label="Navigation Senegal Mines">
        <div class="brand">
          <button class="brand-mark-btn" type="button" data-act="go-hub" title="Retour aux modules" aria-label="Retour aux modules">
            <img class="brand-mark" src="/assets/sen-mines-logo-mark.svg" width="40" height="40" alt="Senegal Mines">
          </button>
          <div class="brand-text">
            <strong>Senegal <em>Mines</em></strong>
            <span>Production ${esc(state.year)}</span>
          </div>
          <button class="sidebar-toggle" type="button" data-act="toggle-sidebar" title="${state.sidebarCollapsed ? "Déplier le menu" : "Replier le menu"}" aria-label="${state.sidebarCollapsed ? "Déplier le menu" : "Replier le menu"}" aria-expanded="${state.sidebarCollapsed ? "false" : "true"}">
            ${state.sidebarCollapsed ? ICONS.expand : ICONS.collapse}
          </button>
        </div>
        <div class="brand-divider" aria-hidden="true"></div>
        <nav class="nav-section">
          <div class="nav-group">
            <button class="nav-item" data-act="go-hub" title="Modules">
              ${ICONS.home}
              <span class="label">Modules</span>
            </button>
          </div>
          ${NAV.map((section) => {
            const q = searchQuery();
            const items = section.items.filter((item) => {
              if (item.adminOnly && !isAdmin()) return false;
              return navItemMatches(item, q);
            });
            if (!items.length) return "";
            return `
            <div class="nav-group">
              <div class="nav-label">${esc(section.label)}</div>
              ${items.map((item) => `
                <button class="nav-item ${item.id === state.page ? "active" : ""}" data-act="page" data-page="${item.id}" title="${esc(item.label)}">
                  ${ICONS[item.icon] || ""}
                  <span class="label">${esc(item.label)}</span>
                  ${item.badgeKey && badges[item.badgeKey] ? `<span class="badge">${esc(badges[item.badgeKey])}</span>` : ""}
                </button>`).join("")}
            </div>`;
          }).join("")}
          ${searchQuery() && !NAV.some((section) => section.items.some((item) => navItemMatches(item, searchQuery()))) ? `<div class="nav-empty">Aucun menu pour « ${esc(state.search.trim())} »</div>` : ""}
        </nav>
        <div class="user-menu-wrap ${state.userMenuOpen ? "open" : ""}">
          <button class="user-card" type="button" data-act="toggle-user-menu" aria-expanded="${state.userMenuOpen ? "true" : "false"}">
            <div class="avatar" aria-hidden="true">${esc(userInitials(state.user))}</div>
            <div class="user-meta">
              <strong>${esc(state.user.fullName)}</strong>
              <span>${esc(ROLE_LABELS[state.user.role] || state.user.role)}</span>
            </div>
            ${ICONS.chevron}
          </button>
          <div class="user-dropdown" role="menu">
            <button type="button" role="menuitem" data-act="go-hub">${ICONS.home}<span>Modules</span></button>
            <button type="button" role="menuitem" data-act="user-action" data-action="profil">${ICONS.user}<span>Profil</span></button>
            <button type="button" role="menuitem" data-act="user-action" data-action="securite">${ICONS.lock}<span>Mot de passe</span></button>
            ${isAdmin() ? `<button type="button" role="menuitem" data-act="user-action" data-action="users">${ICONS.user}<span>Utilisateurs</span></button>` : ""}
            <button type="button" role="menuitem" data-act="user-action" data-action="parametres">${ICONS.settings}<span>Paramètres</span></button>
            <button type="button" role="menuitem" class="danger" data-act="user-action" data-action="deconnexion">${ICONS.logout}<span>Déconnexion</span></button>
          </div>
        </div>
      </aside>
      ${navBackdrop()}
      <div class="main">
        <header class="app-header">
          <div class="topbar">
            <div class="topbar-left">
              ${navBurger()}
              <div class="topbar-title-wrap">
                <h1>${esc(PAGE_TITLES[state.page] || "Production")}</h1>
              </div>
            </div>
            <div class="topbar-actions">
              <div class="topbar-cluster">
                <label class="year-select" title="Exercice">
                  <span class="year-select-label">Année</span>
                  <select class="year-select-input" data-act-year aria-label="Sélectionner l'exercice">
                    ${yearList().map((y) => `<option value="${y}" ${y === state.year ? "selected" : ""}>${y}</option>`).join("")}
                  </select>
                </label>
                <label class="search">${ICONS.search}<input data-act-search placeholder="Rechercher…" value="${esc(state.search || "")}"></label>
              </div>
              <div class="topbar-cluster topbar-icons">
                <button class="icon-btn" type="button" data-act="go-hub" title="Modules">${ICONS.home}</button>
                <button class="icon-btn" type="button" data-act="toggle-theme" title="${state.darkMode ? "Mode clair" : "Mode sombre"}">${ICONS.moon}</button>
                <button class="icon-btn notif-btn" type="button" data-act="show-notifs" title="Notifications">
                  ${ICONS.bell}
                  ${alerts ? `<span class="notif-badge">${alerts > 9 ? "9+" : alerts}</span>` : ""}
                </button>
                <button class="icon-btn" type="button" data-act="refresh" title="Actualiser">${ICONS.refresh}</button>
              </div>
              <button class="btn btn-primary topbar-cta" type="button" data-act="new-year" title="Créer un nouvel exercice">Nouvelle année</button>
            </div>
          </div>
        </header>
        <div class="subbar">
          <div class="meta-pills">
            <div class="pill">Aujourd'hui: <strong>${esc(todayLabel())}</strong></div>
            <div class="pill">Mois: <strong>${esc(MONTHS[state.month - 1])}</strong></div>
            ${yearData().meta && yearData().meta.openedFrom ? `<div class="pill">Report depuis: <strong>31/12/${esc(yearData().meta.openedFrom)}</strong></div>` : ""}
          </div>
          <div class="year-month-nav">
            <div class="months">
              ${SHORT.map((name, i) => `<button type="button" data-act="month" data-month="${i + 1}" class="${i + 1 === state.month ? "active" : ""}">${name}</button>`).join("")}
            </div>
          </div>
        </div>
        <main class="content">${searchBar()}${body()}</main>
      </div>
    </div>`;
}

function body() {
  if (state.page === "board") return dashboard();
  if (state.page === "stock") return stockPage();
  if (state.page === "ports") return portsPage();
  if (state.page === "bateau") return paramsPage();
  if (state.page === "audit") return auditPage();
  if (state.page === "users") return usersPage();
  if (state.page === "profile") return profilePage();
  return journal(LINES[state.page]);
}

function profilePage() {
  const u = state.user;
  return `
    <section class="panel profile-panel">
      <div class="profile-hero">
        <div class="profile-avatar profile-avatar-lg" aria-hidden="true">${esc(userInitials(u))}</div>
        <div class="profile-hero-meta">
          <h2>${esc(u.fullName)}</h2>
          <div class="profile-hero-line">
            <span class="profile-username">@${esc(u.username)}</span>
            <span class="profile-role-badge">${esc(ROLE_LABELS[u.role] || u.role)}</span>
          </div>
        </div>
      </div>
      <div class="profile-grid">
        <form class="profile-card" data-act-profile>
          <div class="profile-card-head">
            <h3>Informations</h3>
            <p>Mettez à jour votre nom affiché dans l'application.</p>
          </div>
          <div class="profile-meta-row">
            <div class="profile-meta-chip">
              <span>Identifiant</span>
              <strong>${esc(u.username)}</strong>
            </div>
            <div class="profile-meta-chip">
              <span>Rôle</span>
              <strong>${esc(ROLE_LABELS[u.role] || u.role)}</strong>
            </div>
          </div>
          <label>Nom complet
            <input name="fullName" value="${esc(u.fullName)}" required maxlength="80">
          </label>
          <div class="profile-card-actions">
            <button class="btn btn-primary" type="submit">Enregistrer</button>
          </div>
        </form>
        <form class="profile-card" data-act-password>
          <div class="profile-card-head">
            <h3>Sécurité</h3>
            <p>Changez votre mot de passe. Minimum 6 caractères.</p>
          </div>
          ${passwordField({ name: "currentPassword", label: "Mot de passe actuel", autocomplete: "current-password" })}
          ${passwordField({ name: "newPassword", label: "Nouveau mot de passe", autocomplete: "new-password", placeholder: "Min. 6 caractères" })}
          ${passwordField({ name: "confirmPassword", label: "Confirmer le nouveau", autocomplete: "new-password" })}
          <div class="profile-card-actions">
            <button class="btn btn-primary" type="submit">Mettre à jour le mot de passe</button>
          </div>
        </form>
      </div>
    </section>`;
}

async function loadUsers() {
  if (!isAdmin()) return;
  const res = await api("/api/users");
  if (!res.ok) throw new Error("users failed");
  const payload = await res.json();
  state.users = payload.users || [];
}

function showCreateUserModal() {
  return new Promise((resolve) => {
    const finish = (payload) => {
      closeModal();
      resolve(payload);
    };
    modalHost.className = "is-open";
    modalHost.innerHTML = `
      <div class="modal-backdrop" data-modal-cancel></div>
      <div class="modal modal-form modal-warn" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-body">
          <h2 id="modal-title">Nouvel utilisateur</h2>
          <p class="modal-msg">Créez un compte et définissez ses droits d'accès.</p>
          <form class="modal-form-grid" data-modal-create-user>
            <label>Identifiant
              <input name="username" required minlength="3" autocomplete="off" placeholder="ex. mkane">
            </label>
            <label>Nom complet
              <input name="fullName" required autocomplete="name" placeholder="ex. Marième Kane">
            </label>
            <label>Rôle
              <select name="role" required>
                <option value="editor">Éditeur</option>
                <option value="viewer">Lecteur</option>
                <option value="admin">Administrateur</option>
              </select>
            </label>
            ${passwordField({
              name: "password",
              label: "Mot de passe",
              autocomplete: "new-password",
              placeholder: "Min. 6 caractères",
            })}
            <p class="modal-form-error" data-modal-error hidden></p>
            <div class="modal-actions modal-actions-inline">
              <button type="button" class="btn ghost" data-modal-cancel>Annuler</button>
              <button type="submit" class="btn btn-primary">Créer l'utilisateur</button>
            </div>
          </form>
        </div>
      </div>`;
    const form = modalHost.querySelector("[data-modal-create-user]");
    const errorEl = modalHost.querySelector("[data-modal-error]");
    form.username.focus();
    modalHost.querySelectorAll("[data-modal-cancel]").forEach((el) => {
      el.addEventListener("click", () => finish(null));
    });
    modalHost.querySelectorAll("[data-act=toggle-password]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = btn.closest(".password-wrap");
        const input = wrap && wrap.querySelector("input");
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
        btn.classList.toggle("is-on", show);
      });
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errorEl.hidden = true;
      const body = {
        username: form.username.value,
        fullName: form.fullName.value,
        role: form.role.value,
        password: form.password.value,
      };
      try {
        const res = await api("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload.error || "Création impossible");
        finish(payload.user);
      } catch (error) {
        errorEl.textContent = error.message || "Création impossible";
        errorEl.hidden = false;
      }
    });
    const onKey = (event) => {
      if (event.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        finish(null);
      }
    };
    document.addEventListener("keydown", onKey);
  });
}

function usersPage() {
  if (!isAdmin()) {
    return `<section class="panel"><p class="empty">Accès réservé aux administrateurs.</p></section>`;
  }
  const q = searchQuery();
  const rows = (state.users || []).filter((u) => {
    if (!q) return true;
    return (
      textMatch(u.fullName, q) ||
      textMatch(u.username, q) ||
      textMatch(ROLE_LABELS[u.role] || u.role, q) ||
      textMatch(u.active ? "Actif" : "Inactif", q)
    );
  });
  const selfId = state.user && state.user.id;
  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Gestion des utilisateurs</h2>
        </div>
        <div class="panel-head-actions">
          <button class="btn" type="button" data-act="refresh-users">${ICONS.refresh} Actualiser</button>
          <button class="btn btn-primary" type="button" data-act="open-create-user">Ajouter</button>
        </div>
      </div>
      <div class="table-wrap audit-wrap">
        <table class="audit-table users-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Créé le</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((u) => {
                      const isSelf = Number(u.id) === Number(selfId);
                      return `
              <tr class="${u.active ? "" : "user-row-inactive"}${isSelf ? " user-row-self" : ""}">
                <td>
                  <div class="user-cell">
                    <div class="user-cell-avatar" aria-hidden="true">${esc(userInitials(u))}</div>
                    <div class="user-cell-meta">
                      <strong>${esc(u.fullName)}</strong>
                      <span>@${esc(u.username)}${isSelf ? " · vous" : ""}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <select class="user-role-select" data-act-user-role data-id="${u.id}" ${isSelf ? "title=\"Votre rôle\"" : ""}>
                    ${["admin", "editor", "viewer"]
                      .map(
                        (role) =>
                          `<option value="${role}" ${u.role === role ? "selected" : ""}>${esc(
                            ROLE_LABELS[role]
                          )}</option>`
                      )
                      .join("")}
                  </select>
                </td>
                <td><span class="tag ${u.active ? "ok" : "bad"}">${u.active ? "Actif" : "Inactif"}</span></td>
                <td class="user-date">${esc(formatAuditDate(u.createdAt))}</td>
                <td class="audit-actions">
                  <button class="btn" type="button" data-act="user-toggle" data-id="${u.id}" data-active="${u.active ? "0" : "1"}" ${isSelf ? "disabled title=\"Impossible sur votre compte\"" : ""}>
                    ${u.active ? "Désactiver" : "Activer"}
                  </button>
                  <button class="btn" type="button" data-act="user-reset-password" data-id="${u.id}">Mot de passe</button>
                </td>
              </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="5" class="empty">${q ? `Aucun utilisateur pour « ${esc(state.search.trim())} ».` : "Aucun utilisateur"}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>`;
}

function formatAuditDate(iso) {
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      dateStyle: "short",
      timeStyle: "medium",
    });
  } catch {
    return iso || "—";
  }
}

function formatBytes(n) {
  const v = Number(n) || 0;
  if (v < 1024) return v + " o";
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + " Ko";
  return (v / (1024 * 1024)).toFixed(1) + " Mo";
}

async function loadAuditLog() {
  state.auditLoading = true;
  try {
    const res = await api("/api/audit?limit=100");
    if (!res.ok) throw new Error("audit failed");
    const payload = await res.json();
    state.audit = Array.isArray(payload.entries) ? payload.entries : [];
  } catch {
    state.audit = [];
    showToast("Impossible de charger le journal", "danger");
  } finally {
    state.auditLoading = false;
  }
}

async function loadDbInfo() {
  try {
    const res = await api("/api/db-info");
    if (!res.ok) throw new Error("db-info failed");
    state.dbInfo = await res.json();
  } catch {
    state.dbInfo = null;
  }
}

function auditPage() {
  const q = searchQuery();
  const rows = (state.audit || []).filter((entry) => {
    if (!q) return true;
    return (
      textMatch(String(entry.id), q) ||
      textMatch(formatAuditDate(entry.savedAt), q) ||
      textMatch(AUDIT_SOURCE_LABELS[entry.source] || entry.source, q) ||
      textMatch(formatBytes(entry.bytes), q)
    );
  });
  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Journal des saisies</h2>
        </div>
        <button class="btn" type="button" data-act="refresh-audit">${ICONS.refresh} Actualiser</button>
      </div>
      ${
        state.auditLoading
          ? `<p class="empty">Chargement du journal…</p>`
          : rows.length
            ? `<div class="table-wrap audit-wrap"><table class="audit-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Origine</th>
                    <th>Taille</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${rows
                    .map(
                      (entry, index) => `
                    <tr class="${index === 0 ? "current-version" : ""}">
                      <td>${entry.id}</td>
                      <td>${esc(formatAuditDate(entry.savedAt))}</td>
                      <td><span class="tag ${entry.source === "rollback" ? "warn" : "ok"}">${esc(
                        AUDIT_SOURCE_LABELS[entry.source] || entry.source || "—"
                      )}</span></td>
                      <td>${esc(formatBytes(entry.bytes))}</td>
                      <td class="audit-actions">
                        <button class="btn" type="button" data-act="audit-detail" data-id="${entry.id}">Détail</button>
                        ${
                          index === 0
                            ? `<span class="muted-label">Version actuelle</span>`
                            : `<button class="btn" type="button" data-act="rollback" data-id="${entry.id}">Restaurer</button>`
                        }
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table></div>`
            : `<p class="empty">${q ? `Aucune entrée pour « ${esc(state.search.trim())} ».` : "Aucune version enregistrée pour le moment. Modifiez une saisie pour créer une entrée dans le journal."}</p>`
      }
    </section>`;
}

function shipInput(port, shipKey, value) {
  return `<input class="cell" data-bind="s|${port}|${shipKey}" value="${esc(inputVal(value))}" inputmode="decimal">`;
}

function shipAlertFromBind(bind) {
  const [scope, port, shipKey] = String(bind || "").split("|");
  if (scope !== "s" || !port || !shipKey) return null;
  const dash = monthView().dashboard;
  const rows = port === "kaolack" ? dash.kaolack : dash.dakar;
  const row = rows.find((item) => item.shipKey === shipKey);
  if (!row) return null;
  const fabriquer = Number(row.fabriquer) || 0;
  const transporter = Number(row.transporter) || 0;
  if (fabriquer <= 0 && transporter <= 0) return null;
  const portLabel = port === "kaolack" ? "Kaolack" : "Dakar";
  const parts = [];
  if (fabriquer > 0) parts.push("reste à fabriquer " + fmt(fabriquer) + " t");
  if (transporter > 0) parts.push("reste à transporter " + fmt(transporter) + " t");
  return {
    title: "Préparation bateau",
    message: row.label + " (" + portLabel + ") : " + parts.join(", ") + ".",
    detail: "Le tonnage bateau dépasse le stock usine et/ou port disponible.",
    tone: "warn",
  };
}

function shipCellClass(value) {
  return Number(value) > 0 ? "ship-alert" : "";
}

function stockSheet() {
  const dash = monthView().dashboard;
  const q = searchQuery();
  const inv = dash.rows.filter((row) => textMatch(row.label, q));
  const dk = dash.dakar.filter((row) => textMatch(row.label, q));
  const kl = dash.kaolack.filter((row) => textMatch(row.label, q));
  // Brut rows follow the STOCK sheet of the workbook: only in the months where it has them.
  const brut = [
    { label: PRODUCT_NAMES.mine, usine: dash.brut.mine, show: dash.brut.shownMine },
    { label: "Hormite Brut", usine: dash.brut.mal, show: dash.brut.shownMal },
  ].filter((row) => row.show && textMatch(row.label, q));
  return `
    <div class="stock-sheet">
      <div class="stock-top">
        <section class="stock-block inventaire">
          <div class="stock-title">INVENTAIRE</div>
          <div class="stock-unit">(exprimé en tonnes)</div>
          <table class="stock-table">
            <thead>
              <tr>
                <th class="prod"></th>
                <th>Usine</th>
                <th colspan="2" class="group">Port</th>
              </tr>
              <tr>
                <th class="prod"></th>
                <th></th>
                <th>Dakar</th>
                <th>Kaolack</th>
              </tr>
            </thead>
            <tbody>
              ${inv.map((row) => `<tr>
                <td class="prod">${esc(row.label)}</td>
                <td class="calc">${fmt(row.usine)}</td>
                <td class="calc">${fmt(row.dakar)}</td>
                <td class="calc">${fmt(row.kaolack)}</td>
              </tr>`).join("")}
              ${brut.map((row) => `<tr class="brut">
                <td class="prod">${esc(row.label)}</td>
                <td class="calc">${fmt(row.usine)}</td>
                <td class="calc"></td>
                <td class="calc"></td>
              </tr>`).join("")}
              <tr class="blank"><td colspan="4"></td></tr>
              <tr class="foot">
                <td class="prod">Totaux Vrac</td>
                <td class="calc">${fmt(dash.totVrac.usine)}</td>
                <td class="calc">${fmt(dash.totVrac.dakar)}</td>
                <td class="calc">${fmt(dash.totVrac.kaolack)}</td>
              </tr>
              <tr class="foot">
                <td class="prod">Totaux Big Bag</td>
                <td class="calc">${fmt(dash.totBb.usine)}</td>
                <td class="calc">${fmt(dash.totBb.dakar)}</td>
                <td class="calc">${fmt(dash.totBb.kaolack)}</td>
              </tr>
              <tr class="foot total">
                <td class="prod">TOTAUX</td>
                <td class="calc">${fmt(dash.tot.usine)}</td>
                <td class="calc">${fmt(dash.tot.dakar)}</td>
                <td class="calc">${fmt(dash.tot.kaolack)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="stock-block bateau">
          <div class="stock-title">PRÉPARATION BATEAU</div>
          <div class="stock-unit">(exprimé en tonnes)</div>
          <table class="stock-table">
            <thead>
              <tr>
                <th class="prod"></th>
                <th class="port-name" colspan="3">DAKAR</th>
              </tr>
              <tr>
                <th class="prod"></th>
                <th>Bateau</th>
                <th>Reste à fabriquer</th>
                <th>Reste à transporter</th>
              </tr>
            </thead>
            <tbody>
              ${dk.map((row) => `<tr>
                <td class="prod">${esc(row.label)}</td>
                <td class="num">${shipInput("dakar", row.shipKey, row.bateauVal)}</td>
                <td class="calc ${shipCellClass(row.fabriquer)}">${fmt(row.fabriquer)}</td>
                <td class="calc ${shipCellClass(row.transporter)}">${fmt(row.transporter)}</td>
              </tr>`).join("")}
              <tr class="blank"><td colspan="4"></td></tr>
              <tr class="foot">
                <td class="prod">Nb. Voyages Vrac <span class="muted-label">(÷ ${fmt(dash.voyageDakar)} t)</span></td>
                <td class="calc" colspan="3">${fmt(dash.voyagesDakar)}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <section class="stock-block bateau kaolack">
        <div class="stock-unit">(exprimé en tonnes)</div>
        <table class="stock-table">
          <thead>
            <tr>
              <th class="prod"></th>
              <th class="port-name" colspan="3">KAOLACK</th>
            </tr>
            <tr>
              <th class="prod"></th>
              <th>Bateau</th>
              <th>Reste à fabriquer</th>
              <th>Reste à transporter</th>
            </tr>
          </thead>
          <tbody>
            ${kl.map((row) => `<tr>
              <td class="prod">${esc(row.label)}</td>
              <td class="num">${shipInput("kaolack", row.shipKey, row.bateauVal)}</td>
              <td class="calc ${shipCellClass(row.fabriquer)}">${fmt(row.fabriquer)}</td>
              <td class="calc ${shipCellClass(row.transporter)}">${fmt(row.transporter)}</td>
            </tr>`).join("")}
            <tr class="blank"><td colspan="4"></td></tr>
            <tr class="foot">
              <td class="prod">Nb. Voyages Vrac <span class="muted-label">(÷ ${fmt(dash.voyageKaolack)} t)</span></td>
              <td class="calc" colspan="3">${fmt(dash.voyagesKaolack)}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>`;
}

function stockPage() {
  return `
    ${tools(`<button class="primary" data-act="propagate">Aligner les mois suivants</button>`)}
    <section class="panel stock-panel">
      <div class="panel-head">
        <div>
          <h2>Feuille STOCK — ${esc(MONTHS[state.month - 1])}</h2>
        </div>
      </div>
      ${stockSheet()}
    </section>`;
}

function tools(extra) {
  const saveBtn = canWrite()
    ? `<button class="primary" type="button" data-act="save-now" title="Enregistrer immédiatement en base">${ICONS.save}<span>Enregistrer</span></button>`
    : "";
  return `<div class="tools">${saveBtn}${extra || ""}<button class="primary" type="button" data-act="export-xlsx" title="Télécharger le classeur Excel (.xlsm) avec toutes les formules">${ICONS.excel}<span>Exporter Excel</span></button></div>`;
}

function kpi(label, value, hint, tone, icon) {
  const n = Number(value);
  const count = Number.isFinite(n) ? String(n) : "0";
  return `<article class="kpi anim-rise">
    <div class="label">${esc(label)}</div>
    <div class="value" data-count="${esc(count)}">${fmt(value) || "0"}</div>
    <div class="kpi-ico ${tone}">${ICONS[icon] || ICONS.board}</div>
    <div class="hint">${esc(hint)}</div>
  </article>`;
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function animateCounters(root = document) {
  if (prefersReducedMotion()) return;
  const nodes = [...root.querySelectorAll("[data-count]")];
  nodes.forEach((el, i) => {
    const target = Number(el.getAttribute("data-count"));
    if (!Number.isFinite(target)) return;
    const duration = 850;
    const delay = Math.min(i * 45, 320);
    const startAt = performance.now() + delay;
    el.textContent = "0";
    const tick = (now) => {
      if (now < startAt) {
        requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - startAt) / duration);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = fmt(target * eased) || "0";
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = fmt(target) || "0";
    };
    requestAnimationFrame(tick);
  });
}

function dashboard() {
  const view = monthView();
  const dash = view.dashboard;
  const flows = view.flows;
  const gap = stockGap();
  const q = searchQuery();
  const notes = monthNotes().filter((note) => !q || textMatch(note.text, q) || textMatch(note.where, q));
  const negStocks = dash.rows.filter((row) => Number(row.usine) < 0 || Number(row.dakar) < 0 || Number(row.kaolack) < 0).length;
  const prepAll = [...dash.dakar, ...dash.kaolack];
  const toMake = prepAll.filter((row) => Number(row.fabriquer) > 0).length;
  const toMove = prepAll.filter((row) => Number(row.transporter) > 0).length;
  return `
    ${tools(`<button class="primary" data-act="propagate">Aligner les mois suivants</button>`)}
    ${gap ? `<div class="note">Le report de ce mois diffère de la fin du mois précédent de ${esc(fmt(gap))} t sur au moins un stock. Utilisez « Aligner les mois suivants » pour recopier les cumuls.</div>` : ""}
    <div class="kpi-grid">
      ${kpi("Vrac produit", flows.productionVrac, `objectif ${fmt(MONTHLY_OBJECTIVES.vrac)} t` + (Number(flows.productionVrac) >= MONTHLY_OBJECTIVES.vrac ? " · prime" : ""), Number(flows.productionVrac) >= MONTHLY_OBJECTIVES.vrac ? "green" : "teal", "truck")}
      ${kpi("Hormite classique", flows.productionCla, `objectif ${fmt(MONTHLY_OBJECTIVES.cla)} t` + (Number(flows.productionCla) >= MONTHLY_OBJECTIVES.cla ? " · prime" : ""), Number(flows.productionCla) >= MONTHLY_OBJECTIVES.cla ? "green" : "teal", "grain")}
      ${kpi("Ensachage big bag", flows.ensachageBb, "tonnes ce mois", "blue", "bag")}
      ${kpi("Voyages vrac Dakar", dash.voyagesDakar, `reste / ${dash.voyageTonnes} t`, "orange", "ship")}
      ${kpi("Stock usine vrac", dash.rows[1].usine, "fin de mois", "teal", "factory")}
      ${kpi("Stock usine classique", dash.rows[2].usine, "fin de mois", "green", "boxes")}
      ${kpi("Stock Dakar vrac", dash.rows[1].dakar, "port", "blue", "port")}
      ${kpi(PRODUCT_NAMES.bc + " · stock usine", dash.rows[0].usine, "stock usine", "teal", "mine")}
      ${kpi("Stocks négatifs", negStocks, "lignes à surveiller", negStocks ? "red" : "green", "alert")}
      ${kpi("Reste à fabriquer", toMake, "produits concernés", toMake ? "orange" : "green", "mix")}
      ${kpi("Reste à transporter", toMove, "vers le bateau", toMove ? "orange" : "green", "trend")}
      ${kpi("Observations", notes.length, "saisies ce mois", notes.length ? "orange" : "teal", "note")}
    </div>
    <section class="panel stock-panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Inventaire et préparation bateau</h2>
        </div>
        <button class="btn" data-act="page" data-page="stock">Ouvrir la feuille STOCK</button>
      </div>
      ${stockSheet()}
    </section>
    ${yearProductionPanel()}
    <section class="panel anim-rise">
      <div class="panel-head"><div><h2>Observations</h2></div></div>
      ${notes.length ? `<ul class="obs-list">${notes.map((note) => `<li><strong>${note.day ? "J" + note.day + " · " : ""}${esc(note.where)}</strong> — ${esc(note.text)}</li>`).join("")}</ul>` : `<div class="empty">Aucune observation saisie ce mois-ci.</div>`}
    </section>`;
}

function yearSeries() {
  return [
    { key: "extractionBc", label: PRODUCT_NAMES.bc, unit: "Extraction (t)", tone: "teal" },
    { key: "productionVrac", label: PRODUCT_NAMES.vrac, unit: "Production (t)", tone: "blue" },
    { key: "extractionMine", label: PRODUCT_NAMES.mine, unit: "Extraction (t)", tone: "orange" },
    { key: "productionMal", label: PRODUCT_NAMES.mal, unit: "Production (t)", tone: "green" },
    { key: "productionCla", label: PRODUCT_NAMES.cla, unit: "Production (t)", tone: "teal" },
    { key: "ensachageBb", label: PRODUCT_NAMES.bb, unit: "Ensachage (t)", tone: "blue" },
  ];
}

function yearProductionPanel() {
  const q = searchQuery();
  const series = yearSeries().filter((item) => textMatch(item.label, q) || textMatch(item.unit, q));
  const months = state.view.months;
  const rows = series.map((item) => {
    const values = months.map((m) => Number(m.flows[item.key] || 0));
    const total = values.reduce((a, b) => a + b, 0);
    const active = values.filter((v) => v > 0);
    const avg = active.length ? total / active.length : 0;
    return { ...item, values, total, avg };
  });
  if (!rows.length) {
    return `
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>Production sur l'année — détail par produit</h2>
            <div class="empty">Aucun produit ne correspond à « ${esc(state.search.trim())} ».</div>
          </div>
        </div>
      </section>`;
  }
  const monthTotals = SHORT.map((_, i) => rows.reduce((sum, row) => sum + row.values[i], 0));
  const grand = rows.reduce((sum, row) => sum + row.total, 0);

  return `
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Production sur l'année — détail par produit</h2>
        </div>
      </div>
      <div class="year-legend">
        ${rows.map((row) => `<span class="legend-item"><i class="${row.tone}"></i>${esc(row.label)}</span>`).join("")}
      </div>
      <div class="table-wrap year-wrap">
        <table class="year-table">
          <thead>
            <tr>
              <th class="prod sticky">Produit</th>
              <th>Indicateur</th>
              ${SHORT.map((name, i) => `<th class="${i + 1 === state.month ? "current" : ""}">${name}</th>`).join("")}
              <th>Total</th>
              <th>Moyenne</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td class="prod sticky">${esc(row.label)}</td>
                <td class="muted">${esc(row.unit)}</td>
                ${row.values.map((value, i) => `<td class="calc ${i + 1 === state.month ? "current" : ""} ${value ? "" : "zero"}">${fmt(value)}</td>`).join("")}
                <td class="calc total">${fmt(row.total)}</td>
                <td class="calc">${fmt(row.avg)}</td>
              </tr>`).join("")}
            <tr class="foot">
              <td class="prod sticky">TOTAL</td>
              <td class="muted">Somme des lignes</td>
              ${monthTotals.map((value, i) => `<td class="calc ${i + 1 === state.month ? "current" : ""}">${fmt(value)}</td>`).join("")}
              <td class="calc total">${fmt(grand)}</td>
              <td class="calc">${fmt(grand / 12)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="year-cards">
        ${rows.map((row) => `
          <article class="year-card anim-rise">
            <div class="label">${esc(row.label)}</div>
            <div class="value" data-count="${Number.isFinite(Number(row.total)) ? Number(row.total) : 0}">${fmt(row.total) || "0"}</div>
            <div class="hint">Total ${esc(state.year)} · ${esc(row.unit)}</div>
            <div class="mini-bars wide">
              ${row.values.map((value, i) => `<span class="mini-bar ${row.tone} ${i + 1 === state.month ? "current" : ""}" title="${SHORT[i]}: ${fmt(value) || "0"}" style="height:${Math.max(value ? 8 : 2, (value / Math.max(row.total ? Math.max(...row.values) : 1, 1)) * 42)}px; animation-delay:${(i * 0.03).toFixed(2)}s"></span>`).join("")}
            </div>
          </article>`).join("")}
      </div>
    </section>`;
}

function stockGap() {
  if (state.month === 1) return 0;
  const prev = state.view.months[state.month - 2];
  const open = monthData().opening || {};
  const pairs = [
    [prev.attBc.days.at(-1).stock, open.attBc && open.attBc.stock],
    [prev.vrac.days.at(-1).stock, open.vrac && open.vrac.stock],
    [prev.cla.days.at(-1).stock, open.cla && open.cla.stock],
    [prev.bb.days.at(-1).stock, open.bb && open.bb.stock],
  ];
  const max = pairs.reduce((acc, [a, b]) => Math.max(acc, Math.abs(Number(a || 0) - Number(b || 0))), 0);
  return max > 0.5 ? max : 0;
}

const NOTE_LINE_LABELS = {
  attBc: PRODUCT_NAMES.bc,
  vrac: PRODUCT_NAMES.vrac,
  mine: PRODUCT_NAMES.mine,
  mal: PRODUCT_NAMES.mal,
  cla: PRODUCT_NAMES.cla,
  bb: PRODUCT_NAMES.bb,
  attBcPort: PRODUCT_NAMES.bc + " · port",
  attPort: PRODUCT_NAMES.vrac + " · port",
  hormPort: PRODUCT_NAMES.cla + " · port",
  hormPortBb: PRODUCT_NAMES.bb + " · port",
  stock: "Stock",
};

function monthNotes() {
  const view = monthView();
  const found = [];
  const seen = new Set();
  const push = (day, where, text) => {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    const key = (day || "") + "|" + where + "|" + clean;
    if (seen.has(key)) return;
    seen.add(key);
    found.push({ day: day || null, where, text: clean });
  };
  for (const day of view.attBc.days) push(day.day, PRODUCT_NAMES.bc, day.obs);
  for (const day of view.mine.days) push(day.day, PRODUCT_NAMES.mine, day.obs);
  for (const port of ["attBcPort", "attPort", "hormPort", "hormPortBb"]) {
    const name = NOTE_LINE_LABELS[port];
    for (const day of view[port].days) {
      push(day.day, name + " · Dakar", day.dkObs);
      push(day.day, name + " · Kaolack", day.klObs);
    }
  }
  for (const note of monthData().notes || []) {
    push(note.day, NOTE_LINE_LABELS[note.line] || "Stock", note.text);
  }
  found.sort((a, b) => (a.day || 99) - (b.day || 99));
  return found.slice(0, 40);
}

function monthProduction(line) {
  const section = monthView()[line];
  return Number(section && section.month && section.month.production) || 0;
}

function objectiveBanner(line) {
  const target = MONTHLY_OBJECTIVES[line];
  if (!target) return "";
  const prod = monthProduction(line);
  const pct = Math.min(100, (prod / target) * 100);
  const reached = prod >= target;
  const label = line === "vrac" ? PRODUCT_NAMES.vrac : PRODUCT_NAMES.cla;
  return `
    <div class="objective-banner ${reached ? "reached" : ""}">
      <div class="objective-top">
        <strong>${esc(label)} — objectif mensuel</strong>
        <span>${esc(fmt(prod) || "0")} / ${esc(fmt(target))} t${reached ? " · Objectif atteint — prime due" : ""}</span>
      </div>
      <div class="objective-bar" aria-hidden="true"><span style="width:${pct.toFixed(1)}%"></span></div>
      ${reached ? `<p class="objective-prime">Félicitations : l'objectif de ${esc(fmt(target))} t est atteint. Une prime est due.</p>` : `<p class="objective-rest">Reste ${esc(fmt(Math.max(0, target - prod)))} t pour déclencher la prime.</p>`}
    </div>`;
}

function productionSnapshot() {
  return { vrac: monthProduction("vrac"), cla: monthProduction("cla") };
}

function objectiveAlerts(before) {
  const alerts = [];
  for (const [line, target] of Object.entries(MONTHLY_OBJECTIVES)) {
    const prev = Number(before[line]) || 0;
    const now = monthProduction(line);
    if (prev < target && now >= target) {
      const label = line === "vrac" ? PRODUCT_NAMES.vrac : PRODUCT_NAMES.cla;
      alerts.push({
        title: "Objectif atteint — Prime",
        message:
          label +
          " : " +
          (fmt(now) || "0") +
          " t produites ce mois (objectif " +
          fmt(target) +
          " t). L'équipe mérite une prime.",
        detail: "Objectif mensuel atteint pour " + MONTHS[state.month - 1] + " " + state.year + ".",
        tone: "success",
      });
    }
  }
  return alerts;
}

function journal(schema) {
  const section = monthView()[schema.line];
  const cols = schema.groups.flatMap((group) => group.cols);
  return `
    ${tools("")}
    ${objectiveBanner(schema.line)}
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>${esc(schema.title)}</h2>
        </div>
      </div>
      <div class="table-wrap">${grid(schema, section, cols)}</div>
    </section>`;
}

function grid(schema, section, cols) {
  const groupRow = schema.groups.map((group) => `<th class="group" colspan="${group.cols.length}">${esc(group.name)}</th>`).join("");
  const head = cols.map((col) => `<th class="sub${schema.line === "attBc" && col.key === "stock" ? " col-stock" : ""}">${esc(col.label)}</th>`).join("");
  const days = section.days.map((day, index) => `<tr><td class="day">${dayLabel(day.day)}</td>${cols.map((col) => cellHtml(schema.line, index, col, day)).join("")}</tr>`).join("");
  return `<table>
    <thead><tr><th class="day" rowspan="2">Jour</th>${groupRow}</tr><tr>${head}</tr></thead>
    <tbody>
      <tr class="report"><td class="day">Report</td>${cols.map((col) => openCell(schema.line, col, section.opening)).join("")}</tr>
      ${days}
      ${footRow("Mois", section.month, cols, schema.line)}
      ${footRow("Cumulé", section.cumul, cols, schema.line)}
      ${footRow("Moyenne", section.avg, cols, schema.line)}
    </tbody>
  </table>`;
}

/** Mise en forme conditionnelle reprise du classeur Excel (fond rouge / texte blanc). */
const CF_RULES = {
  vrac: {
    dens: { gt: 650 },
    lt05: { gt: 2 },
    b05_085: { gt: 2 },
    b085_1: { gt: 2 },
    gt63: { gt: 3 },
    abs: { between: [1e-50, 89.999999999999] },
  },
  cla: {
    dens: { gt: 615 },
    gt4: { gt: 615 },
    b4_355: { gt: 4 },
    b1_05: { gt: 16 },
    gt05: { gt: 1 },
    abs: { between: [1e-50, 309.999999999999] },
  },
  bb: {
    dens: { gt: 615 },
    lt355: { gt: 4 },
    b1_05: { gt: 16 },
    gt05: { gt: 1 },
    abs: { between: [1e-50, 309.999999999999] },
  },
};

const CF_PRODUCT = {
  vrac: PRODUCT_NAMES.vrac,
  cla: PRODUCT_NAMES.cla,
  bb: PRODUCT_NAMES.bb,
};

const CF_FIELD = {
  dens: "Densité",
  lt05: "Granulométrie < 0,5 mm",
  b05_085: "Granulométrie 0,5–0,85 mm",
  b085_1: "Granulométrie 0,85–1 mm",
  gt63: "Granulométrie > 6,3 mm",
  abs: "Absorption",
  gt4: "Granulométrie > 4 mm",
  b4_355: "Granulométrie 4–3,55 mm",
  b1_05: "Granulométrie 1–0,5 mm",
  gt05: "Granulométrie > 0,5 mm",
  lt355: "Granulométrie < 3,55 mm",
};

function cfAlert(line, key, value) {
  const rules = CF_RULES[line];
  if (!rules || !rules[key]) return false;
  if (value === "" || value == null) return false;
  const n = Number(value);
  if (!Number.isFinite(n)) return false;
  const rule = rules[key];
  if (rule.gt != null) return n > rule.gt;
  if (rule.between) return n >= rule.between[0] && n <= rule.between[1];
  return false;
}

function cfClass(line, key, value) {
  return cfAlert(line, key, value) ? "cf-alert" : "";
}

function cfAlertPayload(line, key, value) {
  if (!cfAlert(line, key, value)) return null;
  const rule = CF_RULES[line][key];
  const field = CF_FIELD[key] || key;
  const product = CF_PRODUCT[line] || line;
  const n = Number(value);
  let message;
  if (rule.gt != null) {
    message = `${field} = ${fmt(n)} dépasse le seuil de ${fmt(rule.gt)} sur ${product}.`;
  } else if (rule.between) {
    const max = Math.round(rule.between[1]);
    message = `${field} = ${fmt(n)} est en dessous du minimum attendu (${fmt(max)}) sur ${product}.`;
  } else {
    message = `${field} = ${fmt(n)} est hors spécification sur ${product}.`;
  }
  return {
    title: "Alerte qualité",
    message,
    detail: "La cellule est affichée en rouge. Vérifiez la mesure ou corrigez la saisie.",
    tone: "danger",
  };
}

function cfAlertFromBind(bind, raw) {
  const [scope, line, b, c] = String(bind || "").split("|");
  if (scope !== "d" && scope !== "o") return null;
  const key = scope === "o" ? b : c;
  if (!key || !CF_RULES[line]) return null;
  return cfAlertPayload(line, key, parseNum(raw));
}

function cellHtml(line, index, col, day) {
  const alert = cfClass(line, col.key, day[col.key]);
  const stock = line === "attBc" && col.key === "stock" ? " col-stock" : "";
  if (col.kind === "calc") return `<td class="calc${stock} ${Number(day[col.key]) < 0 ? "neg" : ""}">${fmt(day[col.key])}</td>`;
  if (col.kind === "text") return `<td class="text"><input class="cell text" data-bind="d|${line}|${index}|${col.key}" value="${esc(day[col.key] || "")}"></td>`;
  return `<td class="num ${alert}"><input class="cell ${alert}" data-bind="d|${line}|${index}|${col.key}" value="${esc(inputVal(day[col.key]))}" inputmode="decimal"></td>`;
}

function openCell(line, col, opening) {
  const value = openingValue(col, opening || {});
  const alert = cfClass(line, col.key, value);
  const stock = line === "attBc" && col.key === "stock" ? " col-stock" : "";
  const editableCalc = col.key === "stock" || col.key === "production" || col.key === "sorties" || col.key === "versBb" || col.key === "ensachage";
  if (col.kind === "calc" && !editableCalc) return `<td class="calc${stock}">${fmt(value)}</td>`;
  if (col.kind === "calc") return `<td class="num${stock}"><input class="cell" data-bind="o|${line}|${col.key}" value="${esc(inputVal(value))}" inputmode="decimal"></td>`;
  if (col.kind === "text") return `<td class="text"><input class="cell text" data-bind="o|${line}|${col.key}" value="${esc(value || "")}"></td>`;
  return `<td class="num ${alert}"><input class="cell ${alert}" data-bind="o|${line}|${col.key}" value="${esc(inputVal(value))}" inputmode="decimal"></td>`;
}

function openingValue(col, opening) {
  if (col.key === "dkT") return Number(opening.dkS || 0) + Number(opening.dkP || 0);
  if (col.key === "klT") return Number(opening.klS || 0) + Number(opening.klP || 0);
  if (col.key === "tph") return Number(opening.hours) ? Number(opening.ensachage || 0) / Number(opening.hours) : 0;
  return opening[col.key];
}

function footRow(label, bag, cols, line) {
  return `<tr class="foot"><td class="day">${label}</td>${cols.map((col) => {
    if (col.kind === "text") return `<td class="calc"></td>`;
    const alert = cfClass(line, col.key, bag[col.key]);
    const stock = line === "attBc" && col.key === "stock" ? " col-stock" : "";
    return `<td class="calc${stock} ${alert}">${fmt(bag[col.key])}</td>`;
  }).join("")}</tr>`;
}

function niceMax(value) {
  if (!(value > 0)) return 10;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const f = value / exp;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return step * exp;
}

const PORT_CHART_MODES = [
  { id: "total", label: "Total" },
  { id: "dakar", label: "Dakar" },
  { id: "kaolack", label: "Kaolack" },
];

// Grouped bar chart: port exits ("sorties") per month for every product.
function portSortiesPanel() {
  const mode = PORT_CHART_MODES.some((m) => m.id === state.portChart) ? state.portChart : "total";
  const tones = ["teal", "blue", "orange", "green"];
  const series = PORTS.map((p, i) => {
    const values = state.view.months.map((m) => {
      const bag = (m[p.id] && m[p.id].month) || {};
      const dk = Number(bag.dkSorties || 0);
      const kl = Number(bag.klSorties || 0);
      return mode === "dakar" ? dk : mode === "kaolack" ? kl : dk + kl;
    });
    return { id: p.id, label: p.label, tone: tones[i % tones.length], values, total: values.reduce((a, b) => a + b, 0) };
  });
  const maxValue = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const W = 960;
  const H = 320;
  const pad = { l: 58, r: 12, t: 14, b: 30 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const groupW = plotW / 12;
  const gap = 2;
  const barW = Math.max(3, (groupW * 0.8 - gap * (series.length - 1)) / series.length);
  const y = (v) => pad.t + plotH - (v / maxValue) * plotH;
  const axis = (v) => (Math.abs(v) < 0.0005 ? "0" : fmt(v));
  const ticks = [0, 1, 2, 3, 4].map((k) => (maxValue / 4) * k);
  const grid = ticks
    .map((t) => `<line class="pc-grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text class="pc-axis" x="${pad.l - 8}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end">${axis(t)}</text>`)
    .join("");
  const groups = SHORT.map((name, m) => {
    const x0 = pad.l + groupW * m;
    const startX = x0 + (groupW - (barW * series.length + gap * (series.length - 1))) / 2;
    const bars = series
      .map((s, i) => {
        const v = s.values[m];
        const h = Math.max(v > 0 ? 2 : 0, (v / maxValue) * plotH);
        const x = startX + i * (barW + gap);
        return `<rect class="pc-bar ${s.tone}" x="${x.toFixed(1)}" y="${(pad.t + plotH - h).toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${esc(name)} · ${esc(s.label)} : ${axis(v)} t</title></rect>`;
      })
      .join("");
    const now = m + 1 === state.month ? `<rect class="pc-now" x="${x0.toFixed(1)}" y="${pad.t}" width="${groupW.toFixed(1)}" height="${plotH}"/>` : "";
    return `${now}${bars}<text class="pc-axis${m + 1 === state.month ? " current" : ""}" x="${(x0 + groupW / 2).toFixed(1)}" y="${H - 9}" text-anchor="middle">${esc(name)}</text>`;
  }).join("");
  const modeLabel = mode === "dakar" ? "Port de Dakar" : mode === "kaolack" ? "Port de Kaolack" : "Dakar + Kaolack";
  return `
    <section class="panel anim-rise">
      <div class="panel-head">
        <div>
          <h2>Sorties aux ports par mois — ${esc(state.year)}</h2>
          <div class="muted-label">${esc(modeLabel)} · en tonnes</div>
        </div>
      </div>
      <div class="tabs">${PORT_CHART_MODES.map((m) => `<button type="button" data-act="port-chart" data-mode="${m.id}" class="${m.id === mode ? "active" : ""}">${m.label}</button>`).join("")}</div>
      <div class="year-legend">
        ${series.map((s) => `<span class="legend-item"><i class="${s.tone}"></i>${esc(s.label)} · ${fmt(s.total) || "0"} t</span>`).join("")}
      </div>
      <div class="port-chart">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sorties aux ports par mois et par produit">
          ${grid}
          ${groups}
        </svg>
      </div>
    </section>`;
}

function portsPage() {
  const port = state.port;
  const section = monthView()[port];
  const cols = [
    ["dkEntrees", "dkEntries", "Entrées", "calc"],
    ["dkSorties", "dkSorties", "Sorties", "num"],
    ["dkRegul", "dkRegul", "Régularisation", "num"],
    ["dkObs", "dkObs", "Observations", "text"],
    ["dkStock", "dkStock", "Stock", "calc"],
    ["klEntrees", "klEntries", "Entrées", "calc"],
    ["klSorties", "klSorties", "Sorties", "num"],
    ["klRegul", "klRegul", "Régularisation", "num"],
    ["klObs", "klObs", "Observations", "text"],
    ["klStock", "klStock", "Stock", "calc"],
  ];
  const head = `<th class="group" colspan="5">Dakar</th><th class="group" colspan="5">Kaolack</th>`;
  const sub = cols.map((col) => `<th class="sub">${col[2]}</th>`).join("");
  const bodyRows = section.days.map((day, index) => `<tr><td class="day">${dayLabel(day.day)}</td>${cols.map((col) => portCell(port, index, col, day)).join("")}</tr>`).join("");
  const open = section.opening || {};
  return `
    ${tools("")}
    ${portSortiesPanel()}
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Stocks aux ports</h2>
        </div>
      </div>
      <div class="tabs">${PORTS.map((item) => `<button data-act="port" data-port="${item.id}" class="${item.id === port ? "active" : ""}">${esc(item.label)}</button>`).join("")}</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th class="day" rowspan="2">Jour</th>${head}</tr><tr>${sub}</tr></thead>
          <tbody>
            <tr class="report"><td class="day">Report</td>${cols.map((col) => portOpenCell(port, col, open)).join("")}</tr>
            ${bodyRows}
            ${portFoot("Mois", section.month, cols)}
            ${portFoot("Cumulé", section.cumul, cols)}
            ${portFoot("Moyenne", section.avg, cols)}
          </tbody>
        </table>
      </div>
    </section>`;
}

function portCell(port, index, col, day) {
  const [key, , , kind] = col;
  if (kind === "calc") return `<td class="calc ${Number(day[key]) < 0 ? "neg" : ""}">${fmt(day[key])}</td>`;
  if (kind === "text") return `<td class="text"><input class="cell text" data-bind="d|${port}|${index}|${key}" value="${esc(day[key] || "")}"></td>`;
  return `<td class="num"><input class="cell" data-bind="d|${port}|${index}|${key}" value="${esc(inputVal(day[key]))}" inputmode="decimal"></td>`;
}

function portOpenCell(port, col, opening) {
  const [, openKey, , kind] = col;
  const value = opening[openKey];
  if (kind === "calc" && openKey.endsWith("Stock") === false && !openKey.includes("Entries")) {
    return `<td class="calc">${fmt(value)}</td>`;
  }
  if (kind === "text") return `<td class="text"><input class="cell text" data-bind="o|${port}|${openKey}" value="${esc(value || "")}"></td>`;
  if (kind === "calc" && openKey.endsWith("Stock")) {
    return `<td class="num"><input class="cell" data-bind="o|${port}|${openKey}" value="${esc(inputVal(value))}" inputmode="decimal"></td>`;
  }
  if (kind === "calc") return `<td class="num"><input class="cell" data-bind="o|${port}|${openKey}" value="${esc(inputVal(value))}" inputmode="decimal"></td>`;
  return `<td class="num"><input class="cell" data-bind="o|${port}|${openKey}" value="${esc(inputVal(value))}" inputmode="decimal"></td>`;
}

function portFoot(label, bag, cols) {
  return `<tr class="foot"><td class="day">${label}</td>${cols.map((col) => `<td class="calc">${col[3] === "text" ? "" : fmt(bag[col[0]])}</td>`).join("")}</tr>`;
}

function dbSavePanel() {
  const info = state.dbInfo || null;
  const engine = info && info.engine ? String(info.engine) : "…";
  const detail =
    engine === "supabase"
      ? info.project
        ? `Projet ${info.project}`
        : "Supabase distant"
      : engine === "sqlite"
        ? "Fichier local SQLite"
        : "Chargement…";
  const sqliteBtn =
    canWrite() && engine === "sqlite"
      ? `<button class="btn" type="button" data-act="export-sqlite" title="Télécharger le fichier SQLite">${ICONS.download}<span>Dump SQLite</span></button>`
      : "";
  return `
    <section class="panel db-save-panel">
      <div class="panel-head">
        <div>
          <h2>Sauvegarde base de données</h2>
          <p class="panel-sub">Auto-save actif · moteur <strong>${esc(engine)}</strong> · ${esc(detail)}</p>
        </div>
      </div>
      <div class="db-save-actions">
        <button class="btn" type="button" data-act="export-json" title="Télécharger une sauvegarde JSON (production + RH)">${ICONS.download}<span>Exporter JSON</span></button>
        ${sqliteBtn}
      </div>
    </section>`;
}

function paramsPage() {
  const month = monthData();
  const ratios = month.ratios || {};
  const settings = yearSettings();
  const years = yearList().slice().reverse();
  return `
    ${tools("")}
    ${dbSavePanel()}
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Paramètres de ${esc(MONTHS[state.month - 1])} ${esc(state.year)}</h2>
        </div>
      </div>
      <div class="params">
        <label>Ratio minerai (t minerai / t vrac)<input class="cell" data-bind="r|mine" value="${esc(inputVal(ratios.mine))}" inputmode="decimal"></label>
        <label>Ratio malaxage (t malaxage / t classique)<input class="cell" data-bind="r|mal" value="${esc(inputVal(ratios.mal))}" inputmode="decimal"></label>
        <label>Cadence vrac par défaut<input class="cell" data-bind="g|vrac" value="${esc(inputVal(settings.rates.vrac))}" inputmode="decimal"></label>
        <label>Cadence malaxage par défaut<input class="cell" data-bind="g|mal" value="${esc(inputVal(settings.rates.mal))}" inputmode="decimal"></label>
        <label>Cadence classique par défaut<input class="cell" data-bind="g|cla" value="${esc(inputVal(settings.rates.cla))}" inputmode="decimal"></label>
        <label>Tonnes par voyage (défaut année)<input class="cell" data-bind="g|voyage" value="${esc(inputVal(settings.voyageTonnes))}" inputmode="decimal"></label>
        <label>Tonnes par voyage · Dakar (${esc(MONTHS[state.month - 1])})<input class="cell" data-bind="v|dakar" value="${esc(inputVal((month.voyageTonnes || {}).dakar))}" placeholder="${esc(inputVal(settings.voyageTonnes))}" inputmode="decimal"></label>
        <label>Tonnes par voyage · Kaolack (${esc(MONTHS[state.month - 1])})<input class="cell" data-bind="v|kaolack" value="${esc(inputVal((month.voyageTonnes || {}).kaolack))}" placeholder="${esc(inputVal(settings.voyageTonnes))}" inputmode="decimal"></label>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Archives des années</h2>
        </div>
        <button class="btn primary" data-act="new-year">Ouvrir ${esc(state.year + 1)}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Année</th><th>Origine</th><th>Ouverte le</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${years.map((y) => {
              const meta = state.data.years[String(y)].meta || {};
              return `<tr class="${y === state.year ? "current-year" : ""}">
                <td><strong>${esc(y)}</strong>${y === state.year ? ' <span class="tag ok">En cours</span>' : ""}</td>
                <td>${meta.openedFrom ? "Report 31/12/" + esc(meta.openedFrom) : "Import Excel / initial"}</td>
                <td>${esc((meta.openedAt || "").slice(0, 10) || "—")}</td>
                <td><button class="btn" data-act="year" data-year="${y}">Consulter</button></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}

let saveTimer = 0;
let toastTimer = 0;

function ensureToastHost() {
  let host = document.getElementById("toast-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "toast-host";
    document.body.appendChild(host);
  }
  return host;
}

function showToast(message, tone = "success") {
  const host = ensureToastHost();
  const el = document.createElement("div");
  el.className = "toast toast-" + tone;
  el.innerHTML = `<span class="toast-dot"></span><span>${esc(message)}</span>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 220);
  }, 2200);
}

let savePending = false;

function scheduleSave() {
  clearTimeout(saveTimer);
  savePending = true;
  saveTimer = setTimeout(saveNow, 400);
}

// Small inline indicator on the export button (no full-screen overlay).
function setExportBusy(busy) {
  document.querySelectorAll('[data-act="export-xlsx"]').forEach((btn) => {
    if (busy) {
      if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
      btn.classList.add("is-busy");
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spin" aria-hidden="true"></span>Export en cours…';
    } else {
      btn.classList.remove("is-busy");
      btn.disabled = false;
      btn.innerHTML = btn.dataset.label || ICONS.excel + "<span>Exporter Excel</span>";
      delete btn.dataset.label;
    }
  });
}

function setSaveBusy(busy) {
  document.querySelectorAll('[data-act="save-now"]').forEach((btn) => {
    if (busy) {
      if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
      btn.classList.add("is-busy");
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spin" aria-hidden="true"></span>Enregistrement…';
    } else {
      btn.classList.remove("is-busy");
      btn.disabled = false;
      btn.innerHTML = btn.dataset.label || ICONS.save + "<span>Enregistrer</span>";
      delete btn.dataset.label;
    }
  });
}

function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

function stampFileName(prefix, ext) {
  const now = new Date();
  const p2 = (n) => String(n).padStart(2, "0");
  return `${prefix}-${now.getFullYear()}${p2(now.getMonth() + 1)}${p2(now.getDate())}-${p2(now.getHours())}${p2(now.getMinutes())}.${ext}`;
}

let macroHelpShown = false;

async function exportExcel() {
  if (state.exporting) return;
  state.exporting = true;
  setExportBusy(true);
  try {
    if (savePending && canWrite()) {
      clearTimeout(saveTimer);
      await saveNow();
    }
    const res = await api("/api/export/xlsx?year=" + encodeURIComponent(state.year));
    if (!res.ok) {
      const info = await res.json().catch(() => ({}));
      throw new Error(info.error || "Export impossible");
    }
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const now = new Date();
    const p2 = (n) => String(n).padStart(2, "0");
    const stamp = `${p2(now.getDate())}-${p2(now.getMonth() + 1)}-${now.getFullYear()} ${p2(now.getHours())}h${p2(now.getMinutes())}`;
    link.download = `Production-${state.year} - ${stamp}.xlsm`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    showToast("Fichier Excel exporté", "success");
    if (!macroHelpShown) {
      macroHelpShown = true;
      showAlertModal({
        title: "Avant d'ouvrir le fichier Excel",
        message:
          "Les boutons des mois (JANVIER, FÉVRIER…) utilisent des macros. Excel les bloque sur un fichier téléchargé, ce qui provoque l'erreur « Impossible d'exécuter la macro ».",
        detail:
          "Pour l'éviter : 1) clic droit sur le fichier .xlsm > Propriétés > cochez « Débloquer » > OK. 2) Ouvrez-le, puis cliquez sur « Activer la modification » et « Activer le contenu ».",
        tone: "warn",
      });
    }
  } catch (error) {
    showToast("Échec de l'export Excel : " + error.message, "danger");
  } finally {
    state.exporting = false;
    setExportBusy(false);
  }
}

async function saveNow({ silent = false, forceBusy = false } = {}) {
  clearTimeout(saveTimer);
  savePending = false;
  if (!canWrite()) {
    if (!silent) showToast("Lecture seule — enregistrement impossible", "danger");
    return false;
  }
  if (forceBusy) setSaveBusy(true);
  try {
    const res = await api("/api/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state.data),
    });
    if (!res.ok) throw new Error("save failed");
    await res.json().catch(() => ({}));
    if (!silent) showToast("Saisie enregistrée", "success");
    return true;
  } catch (error) {
    if (!silent) showToast("Échec de l'enregistrement", "danger");
    return false;
  } finally {
    if (forceBusy) setSaveBusy(false);
  }
}

async function exportJsonDump() {
  try {
    if (savePending && canWrite()) {
      clearTimeout(saveTimer);
      await saveNow({ silent: true });
    }
    const res = await api("/api/export/json");
    if (!res.ok) {
      const info = await res.json().catch(() => ({}));
      throw new Error(info.error || "Export JSON impossible");
    }
    const blob = await res.blob();
    downloadBlob(blob, stampFileName("senmines-dump", "json"));
    showToast("Sauvegarde JSON téléchargée", "success");
  } catch (error) {
    showToast("Échec de l'export JSON : " + error.message, "danger");
  }
}

async function exportSqliteDump() {
  try {
    if (savePending && canWrite()) {
      clearTimeout(saveTimer);
      await saveNow({ silent: true });
    }
    const res = await api("/api/export/sqlite");
    if (!res.ok) {
      const info = await res.json().catch(() => ({}));
      throw new Error(info.error || "Dump SQLite impossible");
    }
    const blob = await res.blob();
    downloadBlob(blob, stampFileName("production", "sqlite"));
    showToast("Fichier SQLite téléchargé", "success");
  } catch (error) {
    showToast(error.message || "Échec du dump SQLite", "danger");
  }
}

function writeBind(bind, raw) {
  const [scope, a, b, c] = bind.split("|");
  if (scope === "s") {
    const month = monthData();
    if (!month.ships) month.ships = { dakar: {}, kaolack: {} };
    if (!month.ships.dakar) month.ships.dakar = {};
    if (!month.ships.kaolack) month.ships.kaolack = {};
    if (b) month.ships[a][b] = parseNum(raw);
    else month.ships.dakar[a] = parseNum(raw);
    return;
  }
  if (scope === "v") {
    const month = monthData();
    if (!month.voyageTonnes) month.voyageTonnes = {};
    const n = parseNum(raw);
    month.voyageTonnes[a] = n > 0 ? n : null;
    return;
  }
  if (scope === "r") {
    const month = monthData();
    if (!month.ratios) month.ratios = {};
    month.ratios[a] = parseNum(raw);
    return;
  }
  if (scope === "g") {
    const settings = yearSettings();
    if (!yearData().settings) yearData().settings = JSON.parse(JSON.stringify(settings));
    const local = yearData().settings;
    if (!local.rates) local.rates = {};
    if (a === "voyage") local.voyageTonnes = parseNum(raw) || 29;
    else local.rates[a] = parseNum(raw);
    state.data.settings = local;
    return;
  }
  const line = a;
  const month = ensureLine(line);
  if (scope === "o") {
    const key = b;
    if (c === undefined) {
      const textKeys = new Set(["obs", "dkObs", "klObs"]);
      month.opening[line][key] = textKeys.has(key) ? raw : parseNum(raw);
    }
    return;
  }
  const index = Number(b);
  const key = c;
  while (month.days[line].length <= index) month.days[line].push({});
  const day = month.days[line][index];
  if (key === "obs" || key === "dkObs" || key === "klObs") day[key] = raw;
  else {
    day[key] = parseNum(raw);
    if (key === "hours" || key === "rate") delete day.prodOverride;
  }
}

function propagate() {
  for (let m = state.month; m < 12; m += 1) {
    const view = SenminesCalc.build(activePayload());
    yearData().months[String(m + 1)].opening = SenminesCalc.closingSnapshot(view.months[m - 1]);
  }
  scheduleSave();
  render();
}

async function startNewYear() {
  const from = state.year;
  const next = from + 1;
  if (state.data.years[String(next)]) {
    const openExisting = await showConfirmModal({
      title: "Exercice déjà créé",
      message: "L'année " + next + " existe déjà. Voulez-vous l'ouvrir ?",
      confirmLabel: "Ouvrir " + next,
      cancelLabel: "Annuler",
      tone: "warn",
    });
    if (!openExisting) return;
    state.year = next;
    state.month = 1;
    render();
    return;
  }
  const ok = await showConfirmModal({
    title: "Nouvel exercice " + next,
    message:
      "Créer l'exercice " +
      next +
      " ? Les soldes stocks du 31/12/" +
      from +
      " seront reportés en report N-1 de janvier " +
      next +
      ". Les cumuls de production repartent à zéro.",
    confirmLabel: "Créer " + next,
    cancelLabel: "Annuler",
    tone: "warn",
  });
  if (!ok) return;
  const view = SenminesCalc.build(activePayload());
  const closing = SenminesCalc.closingSnapshot(view.months[11]);
  const opening = SenminesCalc.newYearOpening(closing);
  const prevMonth = yearData().months["12"] || {};
  const ratios = Object.assign({ mine: 2.41, mal: 3.2 }, prevMonth.ratios || {});
  const settings = JSON.parse(JSON.stringify(yearSettings()));
  const months = {};
  for (let m = 1; m <= 12; m += 1) {
    months[String(m)] = blankMonth(next, m, opening, ratios);
  }
  state.data.years[String(next)] = {
    meta: {
      year: next,
      label: "Exercice " + next,
      openedFrom: from,
      openedAt: new Date().toISOString(),
    },
    settings,
    months,
  };
  state.year = next;
  state.month = 1;
  state.page = "stock";
  scheduleSave();
  render();
  await showAlertModal({
    title: "Exercice créé",
    message: "L'exercice " + next + " est prêt. Les stocks de fin " + from + " ont été repris en report N-1.",
    tone: "success",
  });
}

let searchTimer = null;
app.addEventListener("input", (event) => {
  const input = event.target;
  if (input.hasAttribute("data-act-search")) {
    state.search = input.value;
    const caret = input.selectionStart;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      render({ focusSearch: true, caret });
    }, 140);
  }
  if (input.hasAttribute("data-rh-search")) {
    state.rhSearch = input.value;
    const caret = input.selectionStart;
    const rhSearchScope = input.getAttribute("data-rh-scope") || "top";
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      render({ focusRhSearch: true, caret, rhSearchScope });
    }, 140);
  }
});

// Restore focus after a cell change re-renders the table (arrow / Enter navigation).
let pendingCellFocus = null;

function focusCellByBind(bind) {
  if (!bind) return false;
  const safe = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(bind) : String(bind).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const el = app.querySelector(`input.cell[data-bind="${safe}"]`);
  if (!el) return false;
  el.focus();
  try {
    el.select();
  } catch (_) {}
  return true;
}

// Spreadsheet-like move: same table (or panel), closest cell in the requested direction.
function cellNavTarget(input, dir) {
  const root = input.closest("table") || input.closest(".panel") || app;
  const cells = [...root.querySelectorAll("input.cell[data-bind]")].filter((el) => !el.disabled && !el.readOnly);
  if (cells.length < 2) return null;
  const rects = cells.map((el) => {
    const r = el.getBoundingClientRect();
    return { el, top: Math.round(r.top), left: Math.round(r.left) };
  });
  const cur = rects.find((x) => x.el === input);
  if (!cur) return null;
  if (dir === "left" || dir === "right") {
    const row = rects.filter((x) => Math.abs(x.top - cur.top) <= 10).sort((a, b) => a.left - b.left);
    const i = row.findIndex((x) => x.el === input);
    return (dir === "left" ? row[i - 1] : row[i + 1])?.el || null;
  }
  const ahead = rects.filter((x) => (dir === "down" ? x.top > cur.top + 6 : x.top < cur.top - 6));
  if (!ahead.length) return null;
  const colTol = 28;
  const sameCol = ahead.filter((x) => Math.abs(x.left - cur.left) <= colTol);
  const pool = (sameCol.length ? sameCol : ahead).slice().sort((a, b) => {
    const da = Math.abs(a.left - cur.left);
    const db = Math.abs(b.left - cur.left);
    if (da !== db) return da - db;
    return dir === "down" ? a.top - b.top : b.top - a.top;
  });
  return pool[0]?.el || null;
}

function cellArrowDir(event, input) {
  const key = event.key;
  if (key === "ArrowDown") return "down";
  if (key === "ArrowUp") return "up";
  if (key === "Enter") return event.shiftKey ? "up" : "down";
  if (key !== "ArrowLeft" && key !== "ArrowRight") return null;
  const dir = key === "ArrowLeft" ? "left" : "right";
  // Numeric cells always move; text cells keep caret until the edge (or full selection).
  if (!input.classList.contains("text")) return dir;
  const start = input.selectionStart ?? 0;
  const end = input.selectionEnd ?? 0;
  const len = input.value.length;
  if (start !== end) {
    if (start === 0 && end === len) return dir;
    return null;
  }
  if (dir === "left" && start > 0) return null;
  if (dir === "right" && end < len) return null;
  return dir;
}

app.addEventListener("keydown", (event) => {
  const input = event.target;
  if (input && input.hasAttribute("data-rh-search")) {
    if (event.key === "Escape") {
      state.rhSearch = "";
      render({
        focusRhSearch: true,
        caret: 0,
        rhSearchScope: input.getAttribute("data-rh-scope") || "top",
      });
    }
    return;
  }
  if (input && input.hasAttribute("data-act-search")) {
    if (event.key === "Escape") {
      state.search = "";
      render({ focusSearch: true, caret: 0 });
    }
    if (event.key === "Enter") {
      const hits = searchPageHits();
      if (hits.length === 1) {
        state.page = hits[0].page;
        render({ focusSearch: true, caret: input.selectionStart });
      }
    }
    return;
  }
  if (!(input instanceof HTMLInputElement) || !input.classList.contains("cell") || !input.dataset.bind) return;
  const dir = cellArrowDir(event, input);
  if (!dir) return;
  const next = cellNavTarget(input, dir);
  if (!next) return;
  event.preventDefault();
  pendingCellFocus = next.dataset.bind;
  input.blur();
  focusCellByBind(pendingCellFocus);
  pendingCellFocus = null;
});

app.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-act]");
  if (!button) {
    if (state.userMenuOpen && !event.target.closest(".user-menu-wrap")) {
      state.userMenuOpen = false;
      render();
    }
    return;
  }
  const act = button.dataset.act;
  if (act === "open-nav" || act === "close-nav") {
    state.mobileNavOpen = act === "open-nav";
    state.userMenuOpen = false;
    render();
    return;
  }
  // Picking something in the drawer closes it (the action below re-renders the page).
  if (state.mobileNavOpen && button.closest(".sidebar") && act !== "toggle-user-menu" && act !== "toggle-sidebar") {
    state.mobileNavOpen = false;
  }
  if (act === "clear-search") {
    state.search = "";
    render({ focusSearch: true, caret: 0 });
    return;
  }
  if (act === "toggle-theme") {
    state.darkMode = !state.darkMode;
    localStorage.setItem("senmines_dark", state.darkMode ? "1" : "0");
    document.documentElement.classList.toggle("theme-dark", state.darkMode);
    render();
    return;
  }
  if (act === "toggle-sidebar") {
    if (isMobileNav()) {
      // On phones the toggle just closes the drawer; the desktop collapsed preference is left untouched.
      state.mobileNavOpen = false;
    } else {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem("senmines_sidebar", state.sidebarCollapsed ? "1" : "0");
    }
    render();
    return;
  }
  if (act === "go-hub") {
    goHub();
    render();
    return;
  }
  if (act === "enter-module") {
    const moduleId = button.dataset.module;
    enterModule(moduleId);
    if (moduleId === "production" && !state.data) {
      try {
        await loadAppData();
      } catch (error) {
        showToast(error.message || "Chargement impossible", "danger");
        goHub();
        render();
        return;
      }
    }
    if (moduleId === "rh") {
      render();
      try {
        await loadRhData();
      } catch (error) {
        showToast(error.message || "Chargement RH impossible", "danger");
      }
      render();
      return;
    }
    render();
    return;
  }
  if (act === "rh-page") {
    state.rhPage = button.dataset.page || "rh-board";
    state.rhSearch = "";
    state.rhFilter = "all";
    state.userMenuOpen = false;
    render();
    return;
  }
  if (act === "rh-filter") {
    state.rhFilter = button.dataset.filter || "all";
    render();
    return;
  }
  if (act === "rh-reload") {
    try {
      await loadRhData({ force: true });
      showToast("Données RH actualisées", "success");
    } catch (error) {
      showToast(error.message || "Chargement RH impossible", "danger");
    }
    render();
    return;
  }
  if (act === "rh-show-alerts") {
    const views = rhViews();
    const lines = [];
    if (views) {
      if (views.summary.retirementAlerts) {
        lines.push(views.summary.retirementAlerts + " alerte(s) retraite");
      }
      if (views.summary.cddAlerts) {
        lines.push(views.summary.cddAlerts + " alerte(s) CDD");
      }
    }
    await showAlertModal({
      title: "Alertes RH",
      message: lines.length ? lines.join(" · ") : "Aucune alerte RH pour le moment.",
      detail: lines.length
        ? "Retraite : 3 mois avant 60 ans. CDD : 1 mois avant échéance."
        : "Les règles d’alerte restent actives et se recalculent chaque jour.",
      tone: lines.length ? "warn" : "success",
    });
    return;
  }
  if (act === "rh-emp-new") {
    await openEmployeeEditor(null);
    return;
  }
  if (act === "rh-emp-edit") {
    const emp = (state.rhData.employees || []).find((e) => e.id === button.dataset.id);
    await openEmployeeEditor(emp || null);
    return;
  }
  if (act === "rh-cdd-new") {
    await openCddEditor(null);
    return;
  }
  if (act === "rh-cdd-edit") {
    const row = (state.rhData.cddContracts || []).find((e) => e.id === button.dataset.id);
    await openCddEditor(row || null);
    return;
  }
  if (act === "show-notifs") {
    const badges = navBadges();
    const lines = [];
    if (badges.bc) lines.push(badges.bc + " produit(s) avec reste à fabriquer");
    if (badges.ports) lines.push(badges.ports + " stock(s) port négatif(s)");
    await showAlertModal({
      title: "Notifications atelier",
      message: lines.length ? lines.join(". ") + "." : "Aucune alerte atelier pour le moment.",
      detail: lines.length ? "Vérifiez Inventaire / Stock et les stocks ports." : "",
      tone: lines.length ? "warn" : "success",
    });
    return;
  }
  if (act === "toggle-password") {
    const wrap = button.closest(".password-wrap");
    const input = wrap && wrap.querySelector("input");
    if (!input) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
    button.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe");
    button.classList.toggle("is-on", show);
    return;
  }
  if (act === "toggle-user-menu") {
    state.userMenuOpen = !state.userMenuOpen;
    render();
    return;
  }
  if (act === "user-action") {
    state.userMenuOpen = false;
    const action = button.dataset.action;
    if (action === "parametres") {
      state.module = "production";
      state.page = "bateau";
      render();
      await loadDbInfo();
      render();
      return;
    }
    if (action === "users") {
      if (!isAdmin()) return;
      state.module = "production";
      state.page = "users";
      render();
      try {
        await loadUsers();
      } catch {
        showToast("Impossible de charger les utilisateurs", "danger");
      }
      render();
      return;
    }
    if (action === "profil" || action === "securite") {
      state.module = "production";
      state.page = "profile";
      render();
      if (action === "securite") {
        const focus = app.querySelector("[data-act-password] input[name=currentPassword]");
        if (focus) focus.focus();
      }
      return;
    }
    if (action === "deconnexion") {
      try {
        await api("/api/logout", { method: "POST" });
      } catch (_) {}
      setSession("", null);
      state.data = null;
      state.module = "hub";
      state.loginError = "";
      render();
      return;
    }
    return;
  }
  if (act === "month") state.month = Number(button.dataset.month);
  if (act === "page") {
    state.page = button.dataset.page;
    state.userMenuOpen = false;
    if (state.page === "audit") {
      render();
      await loadAuditLog();
      render();
      return;
    }
    if (state.page === "bateau") {
      render();
      await loadDbInfo();
      render();
      return;
    }
    if (state.page === "users") {
      if (!isAdmin()) {
        state.page = "board";
        render();
        return;
      }
      render();
      try {
        await loadUsers();
      } catch {
        showToast("Impossible de charger les utilisateurs", "danger");
      }
      render();
      return;
    }
  }
  if (act === "refresh-users") {
    try {
      await loadUsers();
      render();
    } catch {
      showToast("Impossible de charger les utilisateurs", "danger");
    }
    return;
  }
  if (act === "open-create-user") {
    const created = await showCreateUserModal();
    if (!created) return;
    try {
      await loadUsers();
      render();
      showToast("Utilisateur créé", "success");
    } catch {
      showToast("Utilisateur créé, rechargement impossible", "danger");
    }
    return;
  }
  if (act === "user-toggle") {
    const id = Number(button.dataset.id);
    const active = button.dataset.active === "1";
    try {
      const res = await api("/api/users/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Erreur");
      await loadUsers();
      render();
      showToast("Utilisateur mis à jour", "success");
    } catch (error) {
      showToast(error.message || "Échec", "danger");
    }
    return;
  }
  if (act === "user-reset-password") {
    const id = Number(button.dataset.id);
    const password = window.prompt("Nouveau mot de passe (min. 6 caractères)");
    if (password == null) return;
    try {
      const res = await api("/api/users/" + id + "/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Erreur");
      showToast("Mot de passe réinitialisé", "success");
    } catch (error) {
      showToast(error.message || "Échec", "danger");
    }
    return;
  }
  if (act === "port") state.port = button.dataset.port;
  if (act === "port-chart") state.portChart = button.dataset.mode;
  if (act === "year") {
    state.year = Number(button.dataset.year);
    state.month = 1;
  }
  if (act === "new-year") {
    await startNewYear();
    return;
  }
  if (act === "refresh-audit") {
    await loadAuditLog();
    render();
    return;
  }
  if (act === "audit-detail" || act === "rollback") {
    const id = Number(button.dataset.id);
    try {
      const detail = await fetchAuditDetail(id);
      const canRestore = state.audit[0] && Number(state.audit[0].id) !== id;
      const ok = await showAuditDetailModal(detail, { allowRollback: canRestore });
      if (!ok || !canRestore) return;
      const res = await api("/api/audit/" + id + "/rollback", { method: "POST" });
      if (!res.ok) throw new Error("rollback failed");
      const payload = await res.json();
      const dataRes = await api("/api/data");
      state.data = normalizeStore(await dataRes.json());
      if (!state.data.years[String(state.year)]) state.year = yearList().at(-1) || state.year;
      await loadAuditLog();
      render();
      showToast("Saisie enregistrée", "success");
      await showAlertModal({
        title: "Restauration effectuée",
        message: "Version #" + id + " restaurée.",
        detail: payload.restoredAt
          ? "Point d'origine : " + formatAuditDate(payload.restoredAt)
          : "",
        tone: "success",
      });
    } catch {
      showToast("Impossible de charger le détail", "danger");
    }
    return;
  }
  if (act === "refresh") {
    render();
    return;
  }
  if (act === "print") {
    window.print();
    return;
  }
  if (act === "propagate") {
    if (state.month >= 12) {
      showToast("Décembre est le dernier mois : rien à aligner", "danger");
      return;
    }
    const fromLabel = MONTHS[state.month - 1].toLowerCase();
    const nextLabel = MONTHS[state.month].toLowerCase();
    const period = state.month === 11 ? `de ${nextLabel}` : `de ${nextLabel} à décembre`;
    const fromPhrase = /^[aeiouéèêàh]/i.test(fromLabel) ? `d'${fromLabel}` : `de ${fromLabel}`;
    const ok = await showConfirmModal({
      title: "Aligner les mois suivants ?",
      message:
        `Les reports d'ouverture ${period} seront remplacés par les soldes de fin ${fromPhrase}, puis recalculés mois après mois. ` +
        "Les reports saisis à la main pour ces mois seront écrasés.",
      confirmLabel: "Aligner",
      cancelLabel: "Annuler",
      tone: "warn",
    });
    if (!ok) return;
    propagate();
    return;
  }
  if (act === "save-now") {
    await saveNow({ forceBusy: true });
    return;
  }
  if (act === "export-xlsx") {
    await exportExcel();
    return;
  }
  if (act === "export-json") {
    await exportJsonDump();
    return;
  }
  if (act === "export-sqlite") {
    await exportSqliteDump();
    return;
  }
  if (act === "export") {
    await exportJsonDump();
    return;
  }
  render();
});

app.addEventListener("change", async (event) => {
  const input = event.target;
  if (input.hasAttribute("data-rh-filter")) {
    const allowed = new Set(rhFilterOptions().map((f) => f.id));
    state.rhFilter = allowed.has(input.value) ? input.value : "all";
    render();
    return;
  }
  if (input.hasAttribute("data-act-year")) {
    state.year = Number(input.value);
    state.month = 1;
    render();
    return;
  }
  if (input.hasAttribute("data-act-user-role")) {
    const id = Number(input.dataset.id);
    try {
      const res = await api("/api/users/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: input.value }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Erreur");
      await loadUsers();
      render();
      showToast("Rôle mis à jour", "success");
    } catch (error) {
      showToast(error.message || "Échec", "danger");
      await loadUsers();
      render();
    }
    return;
  }
  if (!input.dataset.bind) return;
  if (!canWrite()) {
    showToast("Lecture seule", "danger");
    render();
    return;
  }
  const bind = input.dataset.bind;
  const raw = input.value;
  const beforeProd = productionSnapshot();
  writeBind(bind, raw);
  scheduleSave();
  const restoreBind = pendingCellFocus;
  render();
  if (restoreBind) focusCellByBind(restoreBind);
  const alertInfo = cfAlertFromBind(bind, raw) || shipAlertFromBind(bind);
  if (alertInfo) await showAlertModal(alertInfo);
  for (const objective of objectiveAlerts(beforeProd)) {
    await showAlertModal(objective);
  }
  if (restoreBind) focusCellByBind(restoreBind);
});

app.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.hasAttribute("data-act-login")) {
    event.preventDefault();
    const username = form.username.value;
    const password = form.password.value;
    const remember = !!(form.remember && form.remember.checked);
    state.rememberMe = remember;
    state.loginBusy = true;
    state.loginError = "";
    render({ focusLogin: false });
    try {
      const res = await fetch(apiUrl("/api/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Connexion impossible");
      setSession(payload.token, payload.user, { remember, username });
      state.loginBusy = false;
      state.module = "hub";
      try {
        await loadAppData();
      } catch (_) {
        state.data = null;
      }
      render();
    } catch (error) {
      state.loginBusy = false;
      state.loginError = error.message || "Connexion impossible";
      render();
    }
    return;
  }
  if (form.hasAttribute("data-act-profile")) {
    event.preventDefault();
    try {
      const res = await api("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: form.fullName.value }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Échec");
      state.user = payload.user;
      render();
      showToast("Profil enregistré", "success");
    } catch (error) {
      showToast(error.message || "Échec", "danger");
    }
    return;
  }
  if (form.hasAttribute("data-act-password")) {
    event.preventDefault();
    const currentPassword = form.currentPassword.value;
    const newPassword = form.newPassword.value;
    const confirmPassword = form.confirmPassword.value;
    if (newPassword !== confirmPassword) {
      showToast("Les mots de passe ne correspondent pas", "danger");
      return;
    }
    try {
      const res = await api("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Échec");
      if (payload.token) setSession(payload.token, payload.user || state.user);
      form.reset();
      render();
      showToast("Mot de passe mis à jour", "success");
    } catch (error) {
      showToast(error.message || "Échec", "danger");
    }
  }
});

async function loadAppData() {
  const res = await api("/api/data");
  if (res.status === 401) {
    setSession("", null);
    throw new Error("Session expirée");
  }
  if (!res.ok) throw new Error("Chargement impossible");
  state.data = normalizeStore(await res.json());
  if (!state.data.years["2026"] && yearList().length) {
    state.year = yearList()[0];
  } else {
    state.year = 2026;
    state.data.meta.activeYear = 2026;
  }
  if (!state.data.years[String(state.year)]) state.year = yearList().at(-1);
  const now = new Date();
  if (now.getFullYear() === state.year) state.month = now.getMonth() + 1;
  else state.month = 1;
}

async function loadRhData({ force = false } = {}) {
  if (state.rhData && !force) return state.rhData;
  state.rhLoading = true;
  try {
    const res = await api("/api/rh");
    if (res.status === 401) {
      setSession("", null);
      throw new Error("Session expirée");
    }
    if (!res.ok) throw new Error("Chargement RH impossible");
    const raw = await res.json();
    state.rhData = window.SenRh ? window.SenRh.normalizeRh(raw) : raw;
    return state.rhData;
  } finally {
    state.rhLoading = false;
  }
}

async function saveRhData(next, toastMsg) {
  const payload = window.SenRh.normalizeRh(next);
  const res = await api("/api/rh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Enregistrement RH impossible");
  state.rhData = payload;
  if (toastMsg) showToast(toastMsg, "success");
  return body;
}

function showRhFormModal({ title, message, fieldsHtml, confirmLabel = "Enregistrer" }) {
  return new Promise((resolve) => {
    const finish = (value) => {
      document.removeEventListener("keydown", onKey);
      closeModal();
      resolve(value);
    };
    const onKey = (event) => {
      if (event.key === "Escape") finish(null);
    };
    modalHost.className = "is-open";
    modalHost.innerHTML = `
      <div class="modal-backdrop" data-modal-cancel></div>
      <div class="modal modal-form modal-rh-form modal-warn" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-body">
          <h2 id="modal-title">${esc(title)}</h2>
          ${message ? `<p class="modal-msg">${esc(message)}</p>` : ""}
          <form class="modal-form-grid rh-form-grid" data-rh-form>
            ${fieldsHtml}
            <div class="modal-actions modal-actions-inline rh-form-actions">
              <button type="button" class="btn ghost" data-modal-cancel>Annuler</button>
              <button type="submit" class="btn btn-primary">${esc(confirmLabel)}</button>
            </div>
          </form>
        </div>
      </div>`;
    const form = modalHost.querySelector("[data-rh-form]");
    modalHost.querySelectorAll("[data-modal-cancel]").forEach((el) => {
      el.addEventListener("click", () => finish(null));
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const obj = {};
      data.forEach((v, k) => {
        obj[k] = String(v || "").trim();
      });
      finish(obj);
    });
    document.addEventListener("keydown", onKey);
    const first = form.querySelector("input, select, textarea");
    if (first) first.focus();
  });
}

async function openEmployeeEditor(existing) {
  if (!canWrite()) return;
  const isNew = !existing;
  const values = await showRhFormModal({
    title: isNew ? "Nouvel employé" : "Modifier l’employé",
    message: isNew
      ? "Renseignez l’identité, les dates clés et le type de contrat."
      : "Mettez à jour la fiche collaborateur puis enregistrez.",
    confirmLabel: isNew ? "Ajouter l’employé" : "Enregistrer",
    fieldsHtml: `
      <div class="rh-form-section span-2">
        <h3>Identité</h3>
      </div>
      <label class="rh-field">Matricule
        <input name="matricule" required autocomplete="off" placeholder="ex. 104" value="${esc((existing && existing.matricule) || "")}">
      </label>
      <label class="rh-field">Contrat
        <input name="contract" placeholder="ex. CDI, CDD…" value="${esc((existing && existing.contract) || "")}">
      </label>
      <label class="rh-field">Nom
        <input name="lastName" required autocomplete="family-name" placeholder="Nom de famille" value="${esc((existing && existing.lastName) || "")}">
      </label>
      <label class="rh-field">Prénom
        <input name="firstName" autocomplete="given-name" placeholder="Prénom" value="${esc((existing && existing.firstName) || "")}">
      </label>
      <div class="rh-form-section span-2">
        <h3>Dates</h3>
      </div>
      <label class="rh-field">Date de naissance
        <input type="date" name="birthDate" value="${esc((existing && existing.birthDate) || "")}">
      </label>
      <label class="rh-field">Date d’embauche
        <input type="date" name="hireDate" value="${esc((existing && existing.hireDate) || "")}">
      </label>
      <label class="rh-field span-2">Date de sortie
        <input type="date" name="exitDate" value="${esc((existing && existing.exitDate) || "")}">
        <span class="rh-field-hint">Laisser vide si le collaborateur est toujours en poste.</span>
      </label>
    `,
  });
  if (!values) return;
  const next = window.SenRh.normalizeRh(state.rhData);
  const row = window.SenRh.normalizeEmployee({
    id: (existing && existing.id) || ("emp-" + (values.matricule || Date.now())),
    ...values,
    birthDate: values.birthDate || null,
    hireDate: values.hireDate || null,
    exitDate: values.exitDate || null,
  });
  if (isNew) next.employees.push(row);
  else {
    next.employees = next.employees.map((e) => (e.id === existing.id ? row : e));
  }
  try {
    await saveRhData(next, isNew ? "Employé ajouté" : "Employé mis à jour");
    render();
  } catch (error) {
    showToast(error.message || "Échec enregistrement", "danger");
  }
}

async function openCddEditor(existing) {
  if (!canWrite()) return;
  const isNew = !existing;
  const values = await showRhFormModal({
    title: isNew ? "Nouveau contrat CDD" : "Modifier le contrat CDD",
    message: isNew
      ? "Saisissez le collaborateur, la catégorie et les dates du contrat."
      : "Ajustez les informations du CDD puis enregistrez.",
    confirmLabel: isNew ? "Ajouter le CDD" : "Enregistrer",
    fieldsHtml: `
      <div class="rh-form-section span-2">
        <h3>Contrat</h3>
      </div>
      <label class="rh-field">N°
        <input name="number" type="number" min="1" placeholder="ex. 12" value="${esc((existing && existing.number) || "")}">
      </label>
      <label class="rh-field">Catégorie
        <input name="category" placeholder="ex. 5, AM3…" value="${esc((existing && existing.category) || "")}">
      </label>
      <label class="rh-field span-2">Nom
        <input name="name" required autocomplete="name" placeholder="Nom complet" value="${esc((existing && existing.name) || "")}">
      </label>
      <div class="rh-form-section span-2">
        <h3>Période</h3>
      </div>
      <label class="rh-field">Date de début
        <input type="date" name="startDate" value="${esc((existing && existing.startDate) || "")}">
      </label>
      <label class="rh-field">Date de fin
        <input type="date" name="endDate" required value="${esc((existing && existing.endDate) || "")}">
      </label>
      <p class="rh-field-hint span-2">Alerte automatique 1 mois avant la date de fin.</p>
    `,
  });
  if (!values) return;
  const next = window.SenRh.normalizeRh(state.rhData);
  const row = window.SenRh.normalizeCdd({
    id: (existing && existing.id) || ("cdd-" + (values.number || Date.now())),
    ...values,
    number: Number(values.number) || (existing && existing.number) || next.cddContracts.length + 1,
    startDate: values.startDate || null,
    endDate: values.endDate || null,
  });
  if (isNew) next.cddContracts.push(row);
  else {
    next.cddContracts = next.cddContracts.map((e) => (e.id === existing.id ? row : e));
  }
  try {
    await saveRhData(next, isNew ? "CDD ajouté" : "CDD mis à jour");
    render();
  } catch (error) {
    showToast(error.message || "Échec enregistrement", "danger");
  }
}

async function onHashRoute() {
  if (!state.user) return;
  const route = parseHashRoute();
  const nextModule = route.module || "hub";
  if (nextModule === "hub") {
    if (state.module === "hub") return;
    goHub();
    render();
    return;
  }
  if (nextModule === "rh") {
    const nextPage = route.page || "rh-board";
    if (state.module === "rh" && state.rhPage === nextPage && state.rhData) return;
    state.module = "rh";
    state.rhPage = nextPage;
    state.userMenuOpen = false;
    render();
    try {
      await loadRhData();
    } catch (_) {}
    render();
    return;
  }
  if (nextModule === "production") {
    if (!state.data) {
      try {
        await loadAppData();
      } catch (_) {
        goHub();
        render();
        return;
      }
    }
    const next = route.page === "users" && !isAdmin() ? "board" : route.page || "board";
    if (state.module === "production" && next === state.page) return;
    state.module = "production";
    state.page = next;
    state.userMenuOpen = false;
    if (state.page === "audit") {
      render();
      await loadAuditLog();
      render();
      return;
    }
    if (state.page === "bateau") {
      render();
      await loadDbInfo();
      render();
      return;
    }
    if (state.page === "users") {
      render();
      try {
        await loadUsers();
      } catch {
        showToast("Impossible de charger les utilisateurs", "danger");
      }
      render();
      return;
    }
    render();
  }
}

async function boot() {
  if (location.protocol === "file:") {
    app.textContent = "Ouvrez demarrer.bat pour lancer l'application, puis allez sur http://localhost:4173";
    return;
  }
  applyRouteFromUrl();
  if (state.token) {
    try {
      const me = await api("/api/me");
      if (!me.ok) throw new Error("no session");
      const payload = await me.json();
      state.user = payload.user;
      applyRouteFromUrl();
      if (!state.module) state.module = "hub";
      try {
        await loadAppData();
      } catch (_) {
        state.data = null;
      }
      if (state.module === "production" && state.page === "users" && !isAdmin()) state.page = "board";
      if (state.module === "production" && !state.data) state.module = "hub";
      if (state.module === "rh") {
        try {
          await loadRhData();
        } catch (_) {
          state.rhData = null;
        }
      }
      render();
      if (state.module === "production" && state.page === "audit") await loadAuditLog().then(() => render());
      if (state.module === "production" && state.page === "bateau") await loadDbInfo().then(() => render());
      if (state.module === "production" && state.page === "users" && isAdmin()) {
        try {
          await loadUsers();
          render();
        } catch (_) {}
      }
      return;
    } catch {
      setSession("", null);
    }
  }
  render();
}

// Leaving the phone breakpoint (rotation, resize): drop the drawer state and re-render with the right layout.
if (window.matchMedia) {
  const navMq = window.matchMedia(MOBILE_NAV_QUERY);
  const onNavMqChange = () => {
    state.mobileNavOpen = false;
    if (state.user) render();
  };
  if (navMq.addEventListener) navMq.addEventListener("change", onNavMqChange);
  else if (navMq.addListener) navMq.addListener(onNavMqChange);
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.mobileNavOpen) {
    state.mobileNavOpen = false;
    render();
  }
});

window.addEventListener("hashchange", () => {
  onHashRoute().catch(() => {});
});

boot().catch(() => {
  app.textContent = "Impossible de charger les données. Lancez demarrer.bat dans le dossier de l'application.";
});
