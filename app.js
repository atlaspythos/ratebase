(function () {
  "use strict";

  const CURRENCIES = {
    USD: { symbol: "$", locale: "en-US" },
    EUR: { symbol: "€", locale: "en-IE" },
    GBP: { symbol: "£", locale: "en-GB" },
    CAD: { symbol: "$", locale: "en-CA" },
    AUD: { symbol: "$", locale: "en-AU" }
  };

  const PRESETS = {
    developer: { net: 110000, tax: 30, exp: 750, vac: 4, hrs: 40, bill: 65, buf: 15, pHrs: 40 },
    designer: { net: 80000, tax: 28, exp: 600, vac: 4, hrs: 40, bill: 65, buf: 15, pHrs: 30 },
    writer: { net: 65000, tax: 26, exp: 350, vac: 4, hrs: 35, bill: 60, buf: 15, pHrs: 16 },
    consultant: { net: 130000, tax: 32, exp: 900, vac: 6, hrs: 35, bill: 55, buf: 20, pHrs: 24 },
    video: { net: 75000, tax: 27, exp: 800, vac: 4, hrs: 40, bill: 65, buf: 15, pHrs: 25 },
    marketer: { net: 85000, tax: 28, exp: 550, vac: 4, hrs: 40, bill: 60, buf: 15, pHrs: 20 }
  };

  const DEFAULT_PRESET_NAME =
    document.body && PRESETS[document.body.dataset.defaultPreset]
      ? document.body.dataset.defaultPreset
      : "designer";

  const DEFAULTS = Object.assign({ currency: "USD", scopeBuf: 15, urgency: 1 }, PRESETS[DEFAULT_PRESET_NAME]);

  const state = Object.assign({}, DEFAULTS);

  const els = {
    currency: document.getElementById("currency-select"),
    net: document.getElementById("input-net-income"),
    netRange: document.getElementById("range-net-income"),
    tax: document.getElementById("input-tax-rate"),
    taxRange: document.getElementById("range-tax-rate"),
    exp: document.getElementById("input-expenses"),
    expRange: document.getElementById("range-expenses"),
    vac: document.getElementById("input-vacation"),
    vacRange: document.getElementById("range-vacation"),
    hrs: document.getElementById("input-hours-week"),
    hrsRange: document.getElementById("range-hours-week"),
    bill: document.getElementById("input-billable-pct"),
    billRange: document.getElementById("range-billable-pct"),
    buf: document.getElementById("input-profit-margin"),
    bufRange: document.getElementById("range-profit-margin"),
    pHrs: document.getElementById("input-project-hours"),
    scopeBuf: document.getElementById("input-scope-buffer"),
    urgency: document.getElementById("select-urgency"),

    outHourly: document.getElementById("out-hourly"),
    outBillableHrs: document.getElementById("out-billable-hours"),
    outWorkingWeeks: document.getElementById("out-working-weeks"),
    outDay: document.getElementById("out-day-rate"),
    outWeekly: document.getElementById("out-weekly-rate"),
    outWeeklyNote: document.getElementById("out-weekly-note"),
    outMonthly: document.getElementById("out-monthly-rate"),
    outGross: document.getElementById("out-gross-revenue"),

    barTakehome: document.getElementById("bar-takehome"),
    barTax: document.getElementById("bar-tax"),
    barExpenses: document.getElementById("bar-expenses"),
    barBuffer: document.getElementById("bar-buffer"),

    legTakehome: document.getElementById("leg-takehome"),
    legTax: document.getElementById("leg-tax"),
    legExpenses: document.getElementById("leg-expenses"),
    legBuffer: document.getElementById("leg-buffer"),

    insight: document.getElementById("out-insight"),

    tierBasicPrice: document.getElementById("tier-basic-price"),
    tierBasicMeta: document.getElementById("tier-basic-meta"),
    tierStdPrice: document.getElementById("tier-std-price"),
    tierStdMeta: document.getElementById("tier-std-meta"),
    tierPremPrice: document.getElementById("tier-prem-price"),
    tierPremMeta: document.getElementById("tier-prem-meta"),

    sensitivityTbody: document.getElementById("sensitivity-tbody"),
    resetBtn: document.getElementById("reset-defaults"),
    copyLinkBtn: document.getElementById("btn-copy-link"),
    printBtn: document.getElementById("btn-print-summary"),
    toast: document.getElementById("toast"),
    presetBtns: Array.from(document.querySelectorAll(".preset-btn")),
    currencySymbols: Array.from(document.querySelectorAll("[data-currency-symbol]")),
    copyTierBtns: Array.from(document.querySelectorAll("[data-tier]"))
  };

  let lastResult = null;
  let toastTimer = null;

  function clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function formatMoney(amount, decimals) {
    const cfg = CURRENCIES[state.currency] || CURRENCIES.USD;
    const rounded = decimals ? amount : Math.round(amount);
    return new Intl.NumberFormat(cfg.locale, {
      style: "currency",
      currency: state.currency,
      maximumFractionDigits: decimals ? 2 : 0,
      minimumFractionDigits: decimals ? 2 : 0
    }).format(rounded);
  }

  function roundQuote(value) {
    if (value >= 10000) return Math.round(value / 100) * 100;
    if (value >= 1000) return Math.round(value / 50) * 50;
    if (value >= 250) return Math.round(value / 10) * 10;
    return Math.round(value / 5) * 5;
  }

  function computeForUtilization(billablePct) {
    const workingWeeks = Math.max(1, 52 - state.vac);
    const totalWorkingHours = workingWeeks * state.hrs;
    const billableHours = Math.max(1, totalWorkingHours * (billablePct / 100));
    const billablePerWeek = billableHours / workingWeeks;

    const taxFraction = Math.min(0.75, Math.max(0, state.tax / 100));
    const preTaxIncome = state.net / (1 - taxFraction);
    const estimatedTaxes = preTaxIncome - state.net;
    const annualExpenses = state.exp * 12;
    const baseRevenue = preTaxIncome + annualExpenses;
    const profitBuffer = baseRevenue * (state.buf / 100);
    const grossRevenue = baseRevenue + profitBuffer;

    const hourlyRate = grossRevenue / billableHours;
    const dayRate = hourlyRate * 8;
    const weeklyRate = hourlyRate * billablePerWeek;
    const monthlyRate = grossRevenue / 12;

    // Compare what personal take-home drops to if charging 20% less than sustainable hourly rate
    const discountedGross = grossRevenue * 0.8;
    const discountedBase = discountedGross / (1 + state.buf / 100);
    const discountedPreTax = Math.max(0, discountedBase - annualExpenses);
    const discountedTakeHome = discountedPreTax * (1 - taxFraction);
    const takeHomeDropPct = state.net > 0 ? Math.max(0, ((state.net - discountedTakeHome) / state.net) * 100) : 0;

    return {
      workingWeeks,
      totalWorkingHours,
      billableHours,
      billablePerWeek,
      estimatedTaxes,
      annualExpenses,
      profitBuffer,
      grossRevenue,
      hourlyRate,
      dayRate,
      weeklyRate,
      monthlyRate,
      discountedTakeHome,
      takeHomeDropPct
    };
  }

  function syncInputsFromState() {
    els.currency.value = state.currency;
    els.net.value = state.net;
    els.netRange.value = Math.min(250000, Math.max(20000, state.net));
    els.tax.value = state.tax;
    els.taxRange.value = Math.min(55, Math.max(5, state.tax));
    els.exp.value = state.exp;
    els.expRange.value = Math.min(4000, Math.max(0, state.exp));
    els.vac.value = state.vac;
    els.vacRange.value = Math.min(16, Math.max(0, state.vac));
    els.hrs.value = state.hrs;
    els.hrsRange.value = Math.min(60, Math.max(15, state.hrs));
    els.bill.value = state.bill;
    els.billRange.value = Math.min(90, Math.max(30, state.bill));
    els.buf.value = state.buf;
    els.bufRange.value = Math.min(35, Math.max(0, state.buf));
    els.pHrs.value = state.pHrs;
    els.scopeBuf.value = state.scopeBuf;
    els.urgency.value = String(state.urgency);

    const sym = (CURRENCIES[state.currency] || CURRENCIES.USD).symbol;
    els.currencySymbols.forEach((node) => {
      node.textContent = sym;
    });
  }

  function render() {
    const res = computeForUtilization(state.bill);
    lastResult = res;

    els.outHourly.textContent = formatMoney(res.hourlyRate);
    els.outBillableHrs.textContent = Math.round(res.billableHours).toLocaleString();
    els.outWorkingWeeks.textContent = String(res.workingWeeks);
    els.outDay.textContent = formatMoney(res.dayRate);
    els.outWeekly.textContent = formatMoney(res.weeklyRate);
    els.outWeeklyNote.textContent = Math.round(res.billablePerWeek) + " billable hrs";
    els.outMonthly.textContent = formatMoney(res.monthlyRate);
    els.outGross.textContent = formatMoney(res.grossRevenue);

    const total = Math.max(1, res.grossRevenue);
    els.barTakehome.style.width = ((state.net / total) * 100).toFixed(1) + "%";
    els.barTax.style.width = ((res.estimatedTaxes / total) * 100).toFixed(1) + "%";
    els.barExpenses.style.width = ((res.annualExpenses / total) * 100).toFixed(1) + "%";
    els.barBuffer.style.width = ((res.profitBuffer / total) * 100).toFixed(1) + "%";

    els.legTakehome.textContent = formatMoney(state.net);
    els.legTax.textContent = formatMoney(res.estimatedTaxes);
    els.legExpenses.textContent = formatMoney(res.annualExpenses);
    els.legBuffer.textContent = formatMoney(res.profitBuffer);

    const discountedHourly = formatMoney(res.hourlyRate * 0.8);
    els.insight.innerHTML =
      "Accepting <strong>" + discountedHourly + "/hr</strong> (20% under this target) drops your estimated take-home pay to <strong>" +
      formatMoney(res.discountedTakeHome) + "</strong>—a <strong>" + Math.round(res.takeHomeDropPct) +
      "% pay cut</strong>, because taxes and overhead don't shrink equally.";

    // 3-Tier Fixed Project Quotes
    const baseHoursWithBuffer = state.pHrs * (1 + state.scopeBuf / 100);
    const stdRaw = baseHoursWithBuffer * res.hourlyRate * state.urgency;
    const basicPrice = roundQuote(stdRaw * 0.8);
    const stdPrice = roundQuote(stdRaw);
    const premPrice = roundQuote(stdRaw * 1.45);

    res.quotes = { basicPrice, stdPrice, premPrice };

    els.tierBasicPrice.textContent = formatMoney(basicPrice);
    els.tierBasicMeta.textContent = "Core scope · ~" + Math.round(state.pHrs * 0.8) + " hrs";
    els.tierStdPrice.textContent = formatMoney(stdPrice);
    els.tierStdMeta.textContent = "Full scope + " + state.scopeBuf + "% buffer · ~" + Math.round(baseHoursWithBuffer) + " hrs";
    els.tierPremPrice.textContent = formatMoney(premPrice);
    els.tierPremMeta.textContent = "Priority delivery + 30-day support";

    // Sensitivity table
    const levels = [45, 55, 65, 75, 85];
    els.sensitivityTbody.innerHTML = levels
      .map((pct) => {
        const row = computeForUtilization(pct);
        const isCurrent = Math.abs(pct - state.bill) <= 2;
        const style = isCurrent ? ' style="background: var(--accent-soft); font-weight: 600;"' : "";
        const label = isCurrent ? pct + "% (current)" : pct + "%";
        return (
          "<tr" + style + ">" +
          "<td>" + label + "</td>" +
          '<td class="num">' + Math.round(row.billableHours).toLocaleString() + "</td>" +
          '<td class="num">' + row.billablePerWeek.toFixed(1) + "</td>" +
          '<td class="num">' + formatMoney(row.hourlyRate) + "/hr</td>" +
          '<td class="num">' + formatMoney(row.dayRate) + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2400);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (_err) {
      showToast("Could not copy automatically");
    }
    document.body.removeChild(area);
  }

  function clearActivePreset() {
    els.presetBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
  }

  function bindNumberAndRange(key, inputEl, rangeEl, min, max) {
    inputEl.addEventListener("input", () => {
      state[key] = clamp(inputEl.value, min, max, state[key]);
      if (rangeEl) rangeEl.value = Math.min(Number(rangeEl.max), Math.max(Number(rangeEl.min), state[key]));
      clearActivePreset();
      render();
    });
    if (rangeEl) {
      rangeEl.addEventListener("input", () => {
        state[key] = clamp(rangeEl.value, min, max, state[key]);
        inputEl.value = state[key];
        clearActivePreset();
        render();
      });
    }
  }

  function buildShareUrl() {
    const params = new URLSearchParams({
      c: state.currency,
      net: String(state.net),
      tax: String(state.tax),
      exp: String(state.exp),
      vac: String(state.vac),
      hrs: String(state.hrs),
      bill: String(state.bill),
      buf: String(state.buf),
      pHrs: String(state.pHrs),
      sBuf: String(state.scopeBuf),
      urg: String(state.urgency)
    });
    return window.location.origin + window.location.pathname + "?" + params.toString();
  }

  function loadFromUrlParams() {
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const c = params.get("c");
    if (c && CURRENCIES[c]) state.currency = c;
    if (params.has("net")) state.net = clamp(params.get("net"), 10000, 500000, state.net);
    if (params.has("tax")) state.tax = clamp(params.get("tax"), 0, 65, state.tax);
    if (params.has("exp")) state.exp = clamp(params.get("exp"), 0, 15000, state.exp);
    if (params.has("vac")) state.vac = clamp(params.get("vac"), 0, 26, state.vac);
    if (params.has("hrs")) state.hrs = clamp(params.get("hrs"), 10, 70, state.hrs);
    if (params.has("bill")) state.bill = clamp(params.get("bill"), 20, 95, state.bill);
    if (params.has("buf")) state.buf = clamp(params.get("buf"), 0, 50, state.buf);
    if (params.has("pHrs")) state.pHrs = clamp(params.get("pHrs"), 1, 1000, state.pHrs);
    if (params.has("sBuf")) state.scopeBuf = clamp(params.get("sBuf"), 0, 60, state.scopeBuf);
    if (params.has("urg")) state.urgency = clamp(params.get("urg"), 1, 2, state.urgency);
    clearActivePreset();
  }

  function applyConfig() {
    const cfg = window.RATEBASE_CONFIG;
    if (!cfg) return;

    if (cfg.digitalProduct && cfg.digitalProduct.enabled) {
      const promo = document.getElementById("digital-product-promo");
      document.getElementById("promo-title").textContent = cfg.digitalProduct.title;
      document.getElementById("promo-desc").textContent = cfg.digitalProduct.description;
      const link = document.getElementById("promo-link");
      link.textContent = cfg.digitalProduct.ctaLabel;
      link.href = cfg.digitalProduct.url;
      promo.classList.remove("is-hidden");
    }

    const grid = document.getElementById("resources-grid");
    if (grid && Array.isArray(cfg.resources)) {
      grid.innerHTML = cfg.resources
        .map((r) => {
          const rel = r.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer";
          const note = r.affiliate ? " (affiliate)" : "";
          return (
            '<article class="resource-card">' +
            '<span class="resource-cat">' + r.category + "</span>" +
            "<h3>" + r.name + "</h3>" +
            "<p>" + r.summary + "</p>" +
            '<a class="resource-link" href="' + r.url + '" target="_blank" rel="' + rel + '">' +
            r.cta + note + " →</a>" +
            "</article>"
          );
        })
        .join("");
    }
  }

  function initEvents() {
    els.currency.addEventListener("change", () => {
      state.currency = els.currency.value;
      syncInputsFromState();
      render();
    });

    bindNumberAndRange("net", els.net, els.netRange, 10000, 500000);
    bindNumberAndRange("tax", els.tax, els.taxRange, 0, 65);
    bindNumberAndRange("exp", els.exp, els.expRange, 0, 15000);
    bindNumberAndRange("vac", els.vac, els.vacRange, 0, 26);
    bindNumberAndRange("hrs", els.hrs, els.hrsRange, 10, 70);
    bindNumberAndRange("bill", els.bill, els.billRange, 20, 95);
    bindNumberAndRange("buf", els.buf, els.bufRange, 0, 50);

    els.pHrs.addEventListener("input", () => {
      state.pHrs = clamp(els.pHrs.value, 1, 1000, state.pHrs);
      render();
    });

    els.scopeBuf.addEventListener("input", () => {
      state.scopeBuf = clamp(els.scopeBuf.value, 0, 60, state.scopeBuf);
      render();
    });

    els.urgency.addEventListener("change", () => {
      state.urgency = clamp(els.urgency.value, 1, 2, 1);
      render();
    });

    els.presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.preset;
        const preset = PRESETS[name];
        if (!preset) return;
        Object.assign(state, preset);
        els.presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        syncInputsFromState();
        render();
      });
    });

    els.resetBtn.addEventListener("click", () => {
      Object.assign(state, DEFAULTS);
      els.presetBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.preset === DEFAULT_PRESET_NAME))
      );
      syncInputsFromState();
      render();
      showToast("Reset to default " + DEFAULT_PRESET_NAME + " estimates");
    });

    els.copyLinkBtn.addEventListener("click", () => {
      copyText(buildShareUrl(), "Shareable link copied");
    });

    els.printBtn.addEventListener("click", () => {
      window.print();
    });

    els.copyTierBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!lastResult || !lastResult.quotes) return;
        const tier = btn.dataset.tier;
        const q = lastResult.quotes;
        let email = "";
        if (tier === "basic") {
          email =
            "Hi [Client Name],\n\n" +
            "Thanks for sharing the project details. Based on the core deliverables we discussed, here is an Essential fixed-fee option:\n\n" +
            "Option: Essential — " + formatMoney(q.basicPrice) + "\n" +
            "• Primary deliverable only\n" +
            "• 1 consolidated revision round\n" +
            "• Standard email check-ins\n" +
            "• Payment terms: 50% deposit to reserve kickoff, 50% on final delivery\n\n" +
            "If you'd like expanded coverage or faster turnaround, I can also share our Recommended (" +
            formatMoney(q.stdPrice) + ") and Comprehensive (" + formatMoney(q.premPrice) + ") tiers.\n\n" +
            "Best,\n[Your Name]";
        } else if (tier === "standard") {
          email =
            "Hi [Client Name],\n\n" +
            "Here is a straightforward 3-option proposal based on the scope we discussed:\n\n" +
            "1. Essential — " + formatMoney(q.basicPrice) + "\n" +
            "   Core deliverable, 1 revision round.\n\n" +
            "2. Recommended — " + formatMoney(q.stdPrice) + "\n" +
            "   Full agreed scope, 2 structured revision rounds, async updates, and clean handoff documentation.\n\n" +
            "3. Comprehensive — " + formatMoney(q.premPrice) + "\n" +
            "   Everything in Recommended plus priority delivery, strategy review, and 30 days of post-launch support.\n\n" +
            "Standard terms are 50% upfront to lock in your kickoff date and 50% upon delivery. Let me know which option fits best and I'll send the agreement.\n\n" +
            "Best,\n[Your Name]";
        } else {
          email =
            "Hi [Client Name],\n\n" +
            "For priority turnaround and end-to-end coverage, here is the Comprehensive fixed-fee option:\n\n" +
            "Option: Comprehensive — " + formatMoney(q.premPrice) + "\n" +
            "• Complete deliverables + 2 structured revision rounds\n" +
            "• Priority scheduling and faster turnaround\n" +
            "• Strategy call + final polish extras\n" +
            "• 30 days of post-launch support\n" +
            "• Payment terms: 50% upfront, 50% on delivery\n\n" +
            "Let me know if you'd like to move forward and I'll send over the kickoff timeline.\n\n" +
            "Best,\n[Your Name]";
        }
        copyText(email, "Proposal email copied to clipboard");
      });
    });
  }

  els.presetBtns.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.preset === DEFAULT_PRESET_NAME))
  );
  loadFromUrlParams();
  applyConfig();
  syncInputsFromState();
  initEvents();
  render();
})();
