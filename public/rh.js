(function (global) {
  const RETIREMENT_AGE = 60;
  const RETIREMENT_ALERT_MONTHS = 3;
  const CDD_ALERT_DAYS = 30;

  function parseIsoDate(value) {
    if (!value) return null;
    const s = String(value).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const d = new Date(s + "T00:00:00");
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function toIso(d) {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return null;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function addYears(date, years) {
    const d = new Date(date.getTime());
    d.setFullYear(d.getFullYear() + years);
    return d;
  }

  function addMonths(date, months) {
    const d = new Date(date.getTime());
    d.setMonth(d.getMonth() + months);
    return d;
  }

  function daysBetween(from, to) {
    const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.round((b - a) / 86400000);
  }

  function formatFrDate(value) {
    const d = value instanceof Date ? value : parseIsoDate(value);
    if (!d) return "—";
    return d.toLocaleDateString("fr-FR");
  }

  function seniorityParts(hireDate, endDate) {
    if (!hireDate) return null;
    let years = endDate.getFullYear() - hireDate.getFullYear();
    let months = endDate.getMonth() - hireDate.getMonth();
    if (endDate.getDate() < hireDate.getDate()) months -= 1;
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    if (years < 0) return { years: 0, months: 0, label: "0 ans 0 mois", yearsDecimal: 0 };
    const yearsDecimal = daysBetween(hireDate, endDate) / 365.25;
    return {
      years,
      months,
      label: years + " ans " + months + " mois",
      yearsDecimal: Math.round(yearsDecimal * 1000) / 1000,
    };
  }

  function ageYears(birthDate, onDate) {
    if (!birthDate) return null;
    let age = onDate.getFullYear() - birthDate.getFullYear();
    const m = onDate.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && onDate.getDate() < birthDate.getDate())) age -= 1;
    return age;
  }

  function normalizeRh(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    return {
      meta: {
        title: (src.meta && src.meta.title) || "Ressources humaines Senegal Mines",
        importedAt: (src.meta && src.meta.importedAt) || null,
        sources: Array.isArray(src.meta && src.meta.sources) ? src.meta.sources : [],
        retirementAge: Number((src.meta && src.meta.retirementAge) || RETIREMENT_AGE),
        retirementAlertMonths: Number((src.meta && src.meta.retirementAlertMonths) || RETIREMENT_ALERT_MONTHS),
        cddAlertDays: Number((src.meta && src.meta.cddAlertDays) || CDD_ALERT_DAYS),
      },
      employees: Array.isArray(src.employees) ? src.employees.map(normalizeEmployee) : [],
      cddContracts: Array.isArray(src.cddContracts) ? src.cddContracts.map(normalizeCdd) : [],
    };
  }

  function normalizeEmployee(row) {
    return {
      id: String((row && row.id) || ""),
      matricule: String((row && row.matricule) || "").trim(),
      lastName: String((row && row.lastName) || "").trim(),
      firstName: String((row && row.firstName) || "").trim(),
      birthDate: (row && row.birthDate) || null,
      hireDate: (row && row.hireDate) || null,
      exitDate: (row && row.exitDate) || null,
      contract: String((row && row.contract) || "").trim(),
      active: row && row.exitDate ? false : row && row.active === false ? false : true,
    };
  }

  function normalizeCdd(row) {
    return {
      id: String((row && row.id) || ""),
      number: Number((row && row.number) || 0) || 0,
      name: String((row && row.name) || "").trim(),
      startDate: (row && row.startDate) || null,
      endDate: (row && row.endDate) || null,
      category: String((row && row.category) || "").trim(),
    };
  }

  function enrichEmployee(emp, today = new Date(), meta = {}) {
    const retirementAge = Number(meta.retirementAge || RETIREMENT_AGE);
    const alertMonths = Number(meta.retirementAlertMonths || RETIREMENT_ALERT_MONTHS);
    const birth = parseIsoDate(emp.birthDate);
    const hire = parseIsoDate(emp.hireDate);
    const exit = parseIsoDate(emp.exitDate);
    const end = exit || today;
    const seniority = seniorityParts(hire, end);
    const age = ageYears(birth, today);
    const retirementDate = birth ? addYears(birth, retirementAge) : null;
    const alertDate = retirementDate ? addMonths(retirementDate, -alertMonths) : null;
    let alertLevel = "ok";
    let alertLabel = "Suivi normal";
    if (!birth || !hire) {
      alertLevel = "missing";
      alertLabel = "Données incomplètes";
    } else if (exit) {
      alertLevel = "exited";
      alertLabel = "Sorti";
    } else if (age != null && age >= retirementAge) {
      alertLevel = "reached";
      alertLabel = "Âge de " + retirementAge + " ans atteint";
    } else if (alertDate && today >= alertDate) {
      alertLevel = "warn";
      alertLabel = "Alerte retraite (" + alertMonths + " mois)";
    }
    return {
      ...emp,
      fullName: [emp.lastName, emp.firstName].filter(Boolean).join(" "),
      age,
      seniority,
      retirementDate: toIso(retirementDate),
      alertDate: toIso(alertDate),
      alertLevel,
      alertLabel,
    };
  }

  function enrichCdd(row, today = new Date(), meta = {}) {
    const alertDays = Number(meta.cddAlertDays || CDD_ALERT_DAYS);
    const start = parseIsoDate(row.startDate);
    const end = parseIsoDate(row.endDate);
    const daysLeft = end ? daysBetween(today, end) : null;
    let alertLevel = "ok";
    let alertLabel = "Valide";
    if (!end) {
      alertLevel = "missing";
      alertLabel = "Date de fin manquante";
    } else if (daysLeft < 0) {
      alertLevel = "expired";
      alertLabel = "Échu";
    } else if (daysLeft <= alertDays) {
      alertLevel = "warn";
      alertLabel = "Renouvellement à prévoir";
    }
    return {
      ...row,
      daysLeft,
      alertLevel,
      alertLabel,
      startDateFr: formatFrDate(start),
      endDateFr: formatFrDate(end),
    };
  }

  function buildViews(rh, today = new Date()) {
    const data = normalizeRh(rh);
    const employees = data.employees
      .map((e) => enrichEmployee(e, today, data.meta))
      .sort((a, b) => String(a.matricule).localeCompare(String(b.matricule), undefined, { numeric: true }));
    const cddContracts = data.cddContracts
      .map((c) => enrichCdd(c, today, data.meta))
      .sort((a, b) => {
        if (a.endDate && b.endDate) return a.endDate.localeCompare(b.endDate);
        return (a.number || 0) - (b.number || 0);
      });

    const retirementAlerts = employees.filter((e) => e.alertLevel === "warn" || e.alertLevel === "reached");
    const cddAlerts = cddContracts.filter((c) => c.alertLevel === "warn" || c.alertLevel === "expired");
    const activeEmployees = employees.filter((e) => e.active && !e.exitDate);

    const byEnd = {};
    for (const c of cddContracts) {
      if (!c.endDate) continue;
      if (!byEnd[c.endDate]) byEnd[c.endDate] = { endDate: c.endDate, count: 0, categories: new Set() };
      byEnd[c.endDate].count += 1;
      if (c.category) byEnd[c.endDate].categories.add(c.category);
    }
    const cddRecap = Object.values(byEnd)
      .map((x) => ({
        endDate: x.endDate,
        count: x.count,
        categories: [...x.categories].sort().join(" / "),
      }))
      .sort((a, b) => a.endDate.localeCompare(b.endDate));

    return {
      meta: data.meta,
      employees,
      cddContracts,
      activeEmployees,
      retirementAlerts,
      cddAlerts,
      cddRecap,
      summary: {
        employees: employees.length,
        active: activeEmployees.length,
        retirementAlerts: retirementAlerts.length,
        retirementReached: employees.filter((e) => e.alertLevel === "reached").length,
        cdd: cddContracts.length,
        cddAlerts: cddAlerts.length,
        cddExpired: cddContracts.filter((c) => c.alertLevel === "expired").length,
      },
    };
  }

  function emptyRh() {
    return normalizeRh({
      meta: {
        title: "Ressources humaines Senegal Mines",
        importedAt: null,
        sources: [],
        retirementAge: RETIREMENT_AGE,
        retirementAlertMonths: RETIREMENT_ALERT_MONTHS,
        cddAlertDays: CDD_ALERT_DAYS,
      },
      employees: [],
      cddContracts: [],
    });
  }

  global.SenRh = {
    RETIREMENT_AGE,
    RETIREMENT_ALERT_MONTHS,
    CDD_ALERT_DAYS,
    normalizeRh,
    normalizeEmployee,
    normalizeCdd,
    enrichEmployee,
    enrichCdd,
    buildViews,
    emptyRh,
    formatFrDate,
    parseIsoDate,
  };
})(typeof window !== "undefined" ? window : globalThis);
