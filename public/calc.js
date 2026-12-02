(function (root) {
  function num(v) {
    if (v == null || v === "") return 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function rateOf(v, fallback) {
    if (v == null || v === "") return fallback;
    return num(v);
  }

  function sumBy(days, key) {
    let s = 0;
    for (const d of days) s += num(d[key]);
    return s;
  }

  function avgNZ(days, key) {
    let s = 0;
    let c = 0;
    for (const d of days) {
      const v = d[key];
      if (v == null || v === "" || Number(v) === 0) continue;
      s += Number(v);
      c += 1;
    }
    return c ? s / c : 0;
  }

  function wavg(days, key, weightKey) {
    let nume = 0;
    let den = 0;
    for (const d of days) {
      const w = num(d[weightKey]);
      const raw = d[key];
      if (!w || raw == null || raw === "") continue;
      nume += Number(raw) * w;
      den += w;
    }
    return den ? nume / den : 0;
  }

  function blend(prev, prevW, month, monthW) {
    const den = num(prevW) + num(monthW);
    if (!den) return 0;
    return (num(prev) * num(prevW) + num(month) * num(monthW)) / den;
  }

  function dayAt(list, index) {
    return (list && list[index]) || {};
  }

  function computeMonth(month, settings) {
    const open = month.opening || {};
    const src = month.days || {};
    const ratios = month.ratios || {};
    const mineRatio = ratios.mine == null || ratios.mine === "" ? 2.41 : num(ratios.mine);
    const malRatio = ratios.mal == null || ratios.mal === "" ? 3.2 : num(ratios.mal);
    const vracRate = settings.rates.vrac;
    const malRate = settings.rates.mal;
    const claRate = settings.rates.cla;

    const attBc = [];
    const vrac = [];
    const mine = [];
    const mal = [];
    const cla = [];
    const bb = [];
    const attBcPort = [];
    const attPort = [];
    const hormPort = [];
    const hormPortBb = [];

    let bcStock = num(open.attBc && open.attBc.stock);
    let vracStock = num(open.vrac && open.vrac.stock);
    let mineStock = num(open.mine && open.mine.stock);
    let malStock = num(open.mal && open.mal.stock);
    let claStock = num(open.cla && open.cla.stock);
    let bbStock = num(open.bb && open.bb.stock);
    let bcDk = num(open.attBcPort && open.attBcPort.dkStock);
    let bcKl = num(open.attBcPort && open.attBcPort.klStock);
    let apDk = num(open.attPort && open.attPort.dkStock);
    let apKl = num(open.attPort && open.attPort.klStock);
    let hpDk = num(open.hormPort && open.hormPort.dkStock);
    let hpKl = num(open.hormPort && open.hormPort.klStock);
    let hbDk = num(open.hormPortBb && open.hormPortBb.dkStock);
    let hbKl = num(open.hormPortBb && open.hormPortBb.klStock);
    const lists = [src.attBc, src.vrac, src.mine, src.mal, src.cla, src.bb, src.attBcPort, src.attPort, src.hormPort, src.hormPortBb];
    let count = 0;
    for (const list of lists) count = Math.max(count, (list || []).length);
    if (!count) count = month.dayCount || 30;

    for (let i = 0; i < count; i += 1) {
      const b = dayAt(src.attBc, i);
      const v = dayAt(src.vrac, i);
      const mi = dayAt(src.mine, i);
      const ma = dayAt(src.mal, i);
      const c = dayAt(src.cla, i);
      const g = dayAt(src.bb, i);
      const pbc = dayAt(src.attBcPort, i);
      const pap = dayAt(src.attPort, i);
      const php = dayAt(src.hormPort, i);
      const phb = dayAt(src.hormPortBb, i);

      const vHours = num(v.hours);
      const vRate = rateOf(v.rate, vracRate);
      const vProd = v.prodOverride != null && v.prodOverride !== "" ? num(v.prodOverride) : vHours * vRate;
      const vDk = num(v.dkS) + num(v.dkP);
      const vKl = num(v.klS) + num(v.klP);
      vracStock = vracStock + vProd - vDk - vKl - num(v.autres) + num(v.regul);

      const cHours = num(c.hours);
      const cRate = rateOf(c.rate, claRate);
      const cProd = c.prodOverride != null && c.prodOverride !== "" ? num(c.prodOverride) : cHours * cRate;
      const cDk = num(c.dkS) + num(c.dkP);
      const cKl = num(c.klS) + num(c.klP);
      const versBb = num(g.ensachage);
      claStock = claStock + cProd - cDk - cKl - num(c.autres) - versBb + num(c.regul);

      const bHours = num(g.hours);
      const bEns = num(g.ensachage);
      const bDk = num(g.dkS) + num(g.dkP);
      const bKl = num(g.klS) + num(g.klP);
      bbStock = bbStock + bEns - bDk - bKl - num(g.autres) + num(g.regul);

      const mHours = num(ma.hours);
      const mRate = rateOf(ma.rate, malRate);
      const mProd = ma.prodOverride != null && ma.prodOverride !== "" ? num(ma.prodOverride) : mHours * mRate;
      const mSorties = cProd * malRatio;
      malStock = malStock + mProd - mSorties + num(ma.regul);

      const extractionMine = num(mi.extraction);
      const mineSorties = vProd * mineRatio;
      mineStock = mineStock + extractionMine - mineSorties + num(mi.regul);

      const bcDkT = num(b.dkS) + num(b.dkP);
      const bcKlT = num(b.klS) + num(b.klP);
      bcStock = bcStock + num(b.extraction) - bcDkT - bcKlT - num(b.autres) + num(b.regul);

      const bcInDk = bcDkT;
      const bcInKl = bcKlT;
      bcDk = bcDk + bcInDk - num(pbc.dkSorties) + num(pbc.dkRegul);
      bcKl = bcKl + bcInKl - num(pbc.klSorties) + num(pbc.klRegul);

      const apInDk = vDk;
      const apInKl = vKl;
      apDk = apDk + apInDk - num(pap.dkSorties) + num(pap.dkRegul);
      apKl = apKl + apInKl - num(pap.klSorties) + num(pap.klRegul);

      hpDk = hpDk + cDk - num(php.dkSorties) + num(php.dkRegul);
      hpKl = hpKl + cKl - num(php.klSorties) + num(php.klRegul);
      hbDk = hbDk + bDk - num(phb.dkSorties) + num(phb.dkRegul);
      hbKl = hbKl + bKl - num(phb.klSorties) + num(phb.klRegul);

      const day = i + 1;
      attBc.push({
        day,
        extraction: b.extraction ?? null,
        obs: b.obs || "",
        dkS: b.dkS ?? null,
        dkP: b.dkP ?? null,
        dkT: bcDkT,
        klS: b.klS ?? null,
        klP: b.klP ?? null,
        klT: bcKlT,
        autres: b.autres ?? null,
        regul: b.regul ?? null,
        stock: bcStock,
      });
      vrac.push({
        day,
        hours: v.hours ?? null,
        rate: v.rate ?? null,
        production: vProd,
        h2o: v.h2o ?? null,
        dens: v.dens ?? null,
        lt05: v.lt05 ?? null,
        b05_085: v.b05_085 ?? null,
        b085_1: v.b085_1 ?? null,
        b1_17: v.b1_17 ?? null,
        b17_335: v.b17_335 ?? null,
        b335_5: v.b335_5 ?? null,
        b5_63: v.b5_63 ?? null,
        gt63: v.gt63 ?? null,
        abs: v.abs ?? null,
        caco: v.caco ?? null,
        ph: v.ph ?? null,
        dkS: v.dkS ?? null,
        dkP: v.dkP ?? null,
        dkT: vDk,
        klS: v.klS ?? null,
        klP: v.klP ?? null,
        klT: vKl,
        autres: v.autres ?? null,
        regul: v.regul ?? null,
        stock: vracStock,
      });
      mine.push({
        day,
        extraction: mi.extraction ?? null,
        sorties: mineSorties,
        regul: mi.regul ?? null,
        obs: mi.obs || "",
        stock: mineStock,
      });
      mal.push({
        day,
        hours: ma.hours ?? null,
        rate: ma.rate ?? null,
        production: mProd,
        vide: ma.vide ?? null,
        plast: ma.plast ?? null,
        sorties: mSorties,
        regul: ma.regul ?? null,
        stock: malStock,
      });
      cla.push({
        day,
        hours: c.hours ?? null,
        rate: c.rate ?? null,
        production: cProd,
        h2o: c.h2o ?? null,
        dens: c.dens ?? null,
        gt4: c.gt4 ?? null,
        b4_355: c.b4_355 ?? null,
        b355_236: c.b355_236 ?? null,
        b236_17: c.b236_17 ?? null,
        b17_1: c.b17_1 ?? null,
        b1_05: c.b1_05 ?? null,
        gt05: c.gt05 ?? null,
        abs: c.abs ?? null,
        ph: c.ph ?? null,
        dkS: c.dkS ?? null,
        dkP: c.dkP ?? null,
        dkT: cDk,
        klS: c.klS ?? null,
        klP: c.klP ?? null,
        klT: cKl,
        autres: c.autres ?? null,
        versBb,
        regul: c.regul ?? null,
        stock: claStock,
      });
      bb.push({
        day,
        hours: g.hours ?? null,
        ensachage: g.ensachage ?? null,
        tph: bHours ? bEns / bHours : 0,
        h2o: g.h2o ?? null,
        dens: g.dens ?? null,
        lt355: g.lt355 ?? null,
        b355_236: g.b355_236 ?? null,
        b236_17: g.b236_17 ?? null,
        b17_1: g.b17_1 ?? null,
        b1_05: g.b1_05 ?? null,
        gt05: g.gt05 ?? null,
        abs: g.abs ?? null,
        ph: g.ph ?? null,
        dkS: g.dkS ?? null,
        dkP: g.dkP ?? null,
        dkT: bDk,
        klS: g.klS ?? null,
        klP: g.klP ?? null,
        klT: bKl,
        autres: g.autres ?? null,
        regul: g.regul ?? null,
        stock: bbStock,
      });
      attBcPort.push(portDay(day, pbc, bcInDk, bcInKl, bcDk, bcKl));
      attPort.push(portDay(day, pap, apInDk, apInKl, apDk, apKl));
      hormPort.push(portDay(day, php, cDk, cKl, hpDk, hpKl));
      hormPortBb.push(portDay(day, phb, bDk, bKl, hbDk, hbKl));
    }

    const bcQ = [];
    const vQ = ["h2o", "dens", "lt05", "b05_085", "b085_1", "b1_17", "b17_335", "b335_5", "b5_63", "gt63", "abs", "caco", "ph"];
    const cQ = ["h2o", "dens", "gt4", "b4_355", "b355_236", "b236_17", "b17_1", "b1_05", "gt05", "abs", "ph"];
    const bQ = ["h2o", "dens", "lt355", "b355_236", "b236_17", "b17_1", "b1_05", "gt05", "abs", "ph"];
    const mQ = ["vide", "plast"];

    return {
      ratios: { mine: mineRatio, mal: malRatio },
      attBc: pack(attBc, open.attBc, ["extraction", "dkS", "dkP", "dkT", "klS", "klP", "klT", "autres", "regul"], bcQ, "extraction", "stock"),
      vrac: pack(vrac, open.vrac, ["hours", "production", "dkS", "dkP", "dkT", "klS", "klP", "klT", "autres", "regul"], vQ, "production", "stock"),
      mine: pack(mine, open.mine, ["extraction", "sorties", "regul"], [], "extraction", "stock"),
      mal: pack(mal, open.mal, ["hours", "production", "sorties", "regul"], mQ, "production", "stock"),
      cla: pack(cla, open.cla, ["hours", "production", "dkS", "dkP", "dkT", "klS", "klP", "klT", "autres", "versBb", "regul"], cQ, "production", "stock"),
      bb: pack(bb, open.bb, ["hours", "ensachage", "dkS", "dkP", "dkT", "klS", "klP", "klT", "autres", "regul"], bQ, "ensachage", "stock"),
      attBcPort: packPort(attBcPort, open.attBcPort),
      attPort: packPort(attPort, open.attPort),
      hormPort: packPort(hormPort, open.hormPort),
      hormPortBb: packPort(hormPortBb, open.hormPortBb),
      dashboard: dashboard({
        attBc: bcStock,
        vrac: vracStock,
        cla: claStock,
        bb: bbStock,
        bcDk,
        bcKl,
        apDk,
        apKl,
        hpDk,
        hpKl,
        hbDk,
        hbKl,
        ships: month.ships || {},
        voyage: settings.voyageTonnes || 29,
        voyageMonth: month.voyageTonnes || null,
        mineStock,
        malStock,
        brutFlags: month.stockBrut || {},
      }),
      flows: {
        extractionBc: sumBy(attBc, "extraction"),
        productionVrac: sumBy(vrac, "production"),
        extractionMine: sumBy(mine, "extraction"),
        productionMal: sumBy(mal, "production"),
        productionCla: sumBy(cla, "production"),
        ensachageBb: sumBy(bb, "ensachage"),
      },
    };
  }

  function portDay(day, src, inDk, inKl, stockDk, stockKl) {
    return {
      day,
      dkEntrees: inDk,
      dkSorties: src.dkSorties ?? null,
      dkRegul: src.dkRegul ?? null,
      dkObs: src.dkObs || "",
      dkStock: stockDk,
      klEntrees: inKl,
      klSorties: src.klSorties ?? null,
      klRegul: src.klRegul ?? null,
      klObs: src.klObs || "",
      klStock: stockKl,
    };
  }

  function pack(days, opening, flowKeys, qualityKeys, weightKey, stockKey) {
    const open = opening || {};
    const month = {};
    for (const key of flowKeys) month[key] = sumBy(days, key);
    month[stockKey] = days.length ? days[days.length - 1][stockKey] : num(open[stockKey]);
    const avg = {};
    for (const key of flowKeys) {
      if (key === "production" || key === "ensachage" || key === "sorties" || key === "dkT" || key === "klT" || key === "versBb") {
        avg[key] = avgNZ(days, key);
      } else {
        avg[key] = avgNZ(days, key);
      }
    }
    if (flowKeys.includes("hours") && flowKeys.includes("production")) {
      avg.rate = month.hours ? month.production / month.hours : 0;
      month.rate = avg.rate;
    }
    if (flowKeys.includes("hours") && flowKeys.includes("ensachage")) {
      avg.tph = month.hours ? month.ensachage / month.hours : 0;
      month.tph = avg.tph;
    }
    const monthWeight = month[weightKey] || 0;
    for (const key of qualityKeys) {
      month[key] = wavg(days, key, weightKey);
      avg[key] = month[key];
    }
    const cumul = {};
    for (const key of flowKeys) cumul[key] = num(open[key]) + num(month[key]);
    cumul[stockKey] = month[stockKey];
    const openWeight = num(open[weightKey]);
    for (const key of qualityKeys) {
      cumul[key] = blend(open[key], openWeight, month[key], monthWeight);
    }
    return { days, month, avg, cumul, opening: open, qualityKeys, flowKeys, weightKey };
  }

  function packPort(days, opening) {
    const open = opening || {};
    const keys = ["dkEntrees", "dkSorties", "dkRegul", "klEntrees", "klSorties", "klRegul"];
    const month = {};
    for (const key of keys) month[key] = sumBy(days, key);
    month.dkStock = days.length ? days[days.length - 1].dkStock : num(open.dkStock);
    month.klStock = days.length ? days[days.length - 1].klStock : num(open.klStock);
    const avg = {};
    for (const key of keys) avg[key] = avgNZ(days, key);
    const cumul = {};
    for (const key of keys) cumul[key] = num(open[key]) + num(month[key]);
    cumul.dkStock = month.dkStock;
    cumul.klStock = month.klStock;
    return { days, month, avg, cumul, opening: open };
  }

  function normalizeShips(ships) {
    const empty = { attBc: null, attVrac: null, hormCla: null, hormBb: null };
    if (!ships) return { dakar: { ...empty }, kaolack: { ...empty } };
    if (ships.dakar || ships.kaolack) {
      return {
        dakar: Object.assign({}, empty, ships.dakar || {}),
        kaolack: Object.assign({}, empty, ships.kaolack || {}),
      };
    }
    return {
      dakar: {
        attBc: ships.attBc ?? null,
        attVrac: ships.attVrac ?? null,
        hormCla: ships.hormCla ?? null,
        hormBb: ships.hormBb ?? null,
      },
      kaolack: { ...empty },
    };
  }

  function prepRows(baseRows, shipsPort, portKey) {
    return baseRows.map((row) => {
      const raw = shipsPort[row.shipKey];
      const bateau = raw == null || raw === "" ? 0 : num(raw);
      const port = num(row[portKey]);
      return {
        id: row.id,
        shipKey: row.shipKey,
        label: row.label,
        bateauVal: raw == null || raw === "" ? null : num(raw),
        fabriquer: Math.max(0, bateau - num(row.usine) - port),
        transporter: Math.max(0, bateau - port),
      };
    });
  }

  function dashboard(s) {
    const ships = normalizeShips(s.ships);
    const rows = [
      { id: "attBc", shipKey: "attBc", label: "Attapulgite Basse Carbonatation", usine: s.attBc, dakar: s.bcDk, kaolack: s.bcKl },
      { id: "vrac", shipKey: "attVrac", label: "Attapulgite Vrac", usine: s.vrac, dakar: s.apDk, kaolack: s.apKl },
      { id: "cla", shipKey: "hormCla", label: "Hormite Classique", usine: s.cla, dakar: s.hpDk, kaolack: s.hpKl },
      { id: "bb", shipKey: "hormBb", label: "Hormite Big Bag", usine: s.bb, dakar: s.hbDk, kaolack: s.hbKl },
    ];
    const dakar = prepRows(rows, ships.dakar, "dakar");
    const kaolack = prepRows(rows, ships.kaolack, "kaolack");
    const flags = s.brutFlags || {};
    const brutMine = num(s.mineStock);
    const brut = {
      mine: num(s.mineStock),
      mal: num(s.malStock),
      shownMine: !flags.mine || flags.mine.shown !== false,
      shownMal: !flags.mal || flags.mal.shown !== false,
    };
    const totVrac = {
      // Excel: "Totaux Vrac" = SUM(C7:C9), plus C11 (minerai brut) in the months whose formula includes it
      usine: num(rows[0].usine) + num(rows[1].usine) + num(rows[2].usine) + (flags.mine && flags.mine.inVrac ? brutMine : 0),
      dakar: num(rows[0].dakar) + num(rows[1].dakar) + num(rows[2].dakar),
      kaolack: num(rows[0].kaolack) + num(rows[1].kaolack) + num(rows[2].kaolack),
    };
    const totBb = {
      usine: num(rows[3].usine),
      dakar: num(rows[3].dakar),
      kaolack: num(rows[3].kaolack),
    };
    const tot = {
      usine: totVrac.usine + totBb.usine,
      dakar: totVrac.dakar + totBb.dakar,
      kaolack: totVrac.kaolack + totBb.kaolack,
    };
    const voyageDefault = s.voyage || 29;
    const vm = s.voyageMonth || {};
    const voyageDakar = num(vm.dakar) > 0 ? num(vm.dakar) : voyageDefault;
    const voyageKaolack = num(vm.kaolack) > 0 ? num(vm.kaolack) : voyageDefault;
    const voyageTonnes = voyageDakar;
    const voyagesDakar = (num(dakar[0].transporter) + num(dakar[1].transporter) + num(dakar[2].transporter)) / voyageDakar;
    const voyagesKaolack = (num(kaolack[0].transporter) + num(kaolack[1].transporter) + num(kaolack[2].transporter)) / voyageKaolack;
    return {
      rows,
      dakar,
      kaolack,
      totVrac,
      totBb,
      tot,
      voyages: voyagesDakar,
      voyagesDakar,
      voyagesKaolack,
      voyageTonnes,
      voyageDakar,
      voyageKaolack,
      brut,
      ships,
    };
  }

  function build(data) {
    const settings = data.settings || { rates: { vrac: 11, mal: 23, cla: 6 }, voyageTonnes: 29 };
    const months = [];
    for (let m = 1; m <= 12; m += 1) {
      months.push(computeMonth(data.months[String(m)] || { opening: {}, days: {}, ships: {}, ratios: {} }, settings));
    }
    return { months, settings };
  }

  function closingSnapshot(viewMonth) {
    function flows(section, keys) {
      const out = {};
      for (const key of keys) out[key] = num(section.cumul[key]);
      return out;
    }
    const q = (section) => {
      const out = {};
      for (const key of section.qualityKeys || []) out[key] = section.cumul[key] || 0;
      return out;
    };
    return {
      attBc: flows(viewMonth.attBc, ["extraction", "dkS", "dkP", "klS", "klP", "autres", "regul", "stock"]),
      vrac: Object.assign(flows(viewMonth.vrac, ["hours", "production", "dkS", "dkP", "klS", "klP", "autres", "regul", "stock"]), q(viewMonth.vrac)),
      mine: flows(viewMonth.mine, ["extraction", "sorties", "regul", "stock"]),
      mal: Object.assign(flows(viewMonth.mal, ["hours", "production", "sorties", "regul", "stock"]), q(viewMonth.mal)),
      cla: Object.assign(flows(viewMonth.cla, ["hours", "production", "dkS", "dkP", "klS", "klP", "autres", "versBb", "regul", "stock"]), q(viewMonth.cla)),
      bb: Object.assign(flows(viewMonth.bb, ["hours", "ensachage", "dkS", "dkP", "klS", "klP", "autres", "regul", "stock"]), q(viewMonth.bb)),
      attBcPort: portSnap(viewMonth.attBcPort),
      attPort: portSnap(viewMonth.attPort),
      hormPort: portSnap(viewMonth.hormPort),
      hormPortBb: portSnap(viewMonth.hormPortBb),
    };
  }

  function portSnap(section) {
    return {
      dkEntries: num(section.cumul.dkEntrees),
      dkSorties: num(section.cumul.dkSorties),
      dkRegul: num(section.cumul.dkRegul),
      dkStock: num(section.cumul.dkStock),
      klEntries: num(section.cumul.klEntrees),
      klSorties: num(section.cumul.klSorties),
      klRegul: num(section.cumul.klRegul),
      klStock: num(section.cumul.klStock),
    };
  }

  function newYearOpening(closing) {
    const resetKeys = [
      "extraction",
      "hours",
      "production",
      "ensachage",
      "sorties",
      "dkS",
      "dkP",
      "klS",
      "klP",
      "autres",
      "regul",
      "versBb",
      "dkEntries",
      "dkSorties",
      "dkRegul",
      "klEntries",
      "klSorties",
      "klRegul",
    ];
    const out = JSON.parse(JSON.stringify(closing || {}));
    for (const bag of Object.values(out)) {
      if (!bag || typeof bag !== "object") continue;
      for (const key of resetKeys) {
        if (Object.prototype.hasOwnProperty.call(bag, key)) bag[key] = 0;
      }
    }
    return out;
  }

  root.SenminesCalc = { build, closingSnapshot, newYearOpening };
})(typeof globalThis !== "undefined" ? globalThis : this);
