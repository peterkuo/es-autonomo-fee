'use strict';

// Spain Autónomo Seguridad Social (RETA 15-tier real net income system, 2025-2026)
// and quarterly IRPF withholding / Modelo 130 calculator. All amounts in EUR.

const AUTONOMO_TIERS = Object.freeze([
  { tier: 1,  table: 'reduced', minNet: 0,       maxNet: 670,     baseMin: 653.59,  baseMax: 718.94 },
  { tier: 2,  table: 'reduced', minNet: 670.01,  maxNet: 900,     baseMin: 718.95,  baseMax: 900.00 },
  { tier: 3,  table: 'reduced', minNet: 900.01,  maxNet: 1166.70, baseMin: 849.67,  baseMax: 1166.70 },
  { tier: 4,  table: 'general', minNet: 1166.71, maxNet: 1300,    baseMin: 950.98,  baseMax: 1300.00 },
  { tier: 5,  table: 'general', minNet: 1300.01, maxNet: 1500,    baseMin: 960.78,  baseMax: 1500.00 },
  { tier: 6,  table: 'general', minNet: 1500.01, maxNet: 1700,    baseMin: 960.78,  baseMax: 1700.00 },
  { tier: 7,  table: 'general', minNet: 1700.01, maxNet: 1850,    baseMin: 1143.79, baseMax: 1850.00 },
  { tier: 8,  table: 'general', minNet: 1850.01, maxNet: 2030,    baseMin: 1209.15, baseMax: 2030.00 },
  { tier: 9,  table: 'general', minNet: 2030.01, maxNet: 2330,    baseMin: 1274.51, baseMax: 2330.00 },
  { tier: 10, table: 'general', minNet: 2330.01, maxNet: 2760,    baseMin: 1356.21, baseMax: 2760.00 },
  { tier: 11, table: 'general', minNet: 2760.01, maxNet: 3190,    baseMin: 1437.91, baseMax: 3190.00 },
  { tier: 12, table: 'general', minNet: 3190.01, maxNet: 3620,    baseMin: 1519.61, baseMax: 3620.00 },
  { tier: 13, table: 'general', minNet: 3620.01, maxNet: 4050,    baseMin: 1601.31, baseMax: 4050.00 },
  { tier: 14, table: 'general', minNet: 4050.01, maxNet: 6000,    baseMin: 1732.03, baseMax: 5101.20 },
  { tier: 15, table: 'general', minNet: 6000.01, maxNet: Infinity,baseMin: 1928.10, baseMax: 5101.20 }
]);

const TARIFA_PLANA_EUR = 80;
const SS_RATE_2026 = 0.315; // 28.3% CC + 1.3% CP + 0.9% Cese + 0.1% FP + 0.9% MEI
const SS_RATE_2025 = 0.314; // 2025 rate with 0.8% MEI
const IRPF_SIMPLIFIED_DED_CAP_MONTHLY = 2000 / 12;

function roundCents(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const grossMonthly = clampNumber(input.grossMonthly, 0, 50000, 2500);
  const expensesMonthly = clampNumber(input.expensesMonthly, 0, 50000, 400);
  const plan = input.plan === 'tarifa_plana' ? 'tarifa_plana' : 'standard';
  const irpfMode = ['m130', 'ret15', 'ret7'].includes(input.irpfMode) ? input.irpfMode : 'm130';
  const autonomoType = input.autonomoType === 'societario' ? 'societario' : 'individual';
  const yearRule = input.yearRule === '2025' ? '2025' : '2026';
  const inspectTier = clampNumber(Math.round(Number(input.inspectTier)), 1, 15, 0);
  return { grossMonthly, expensesMonthly, plan, irpfMode, autonomoType, yearRule, inspectTier };
}

function findTier(computableNetMonthly) {
  const net = Math.max(0, Number(computableNetMonthly) || 0);
  for (const t of AUTONOMO_TIERS) {
    if (net <= t.maxNet) return t;
  }
  return AUTONOMO_TIERS[AUTONOMO_TIERS.length - 1];
}

function calculateAutonomo(input = {}) {
  const cfg = normalizeConfig(input);
  const rate = cfg.yearRule === '2025' ? SS_RATE_2025 : SS_RATE_2026;
  const genericDedRate = cfg.autonomoType === 'societario' ? 0.03 : 0.07;

  // Step 1: Pre-deduction net yield (gross minus deductible expenses, excl. SS)
  const preNetMonthly = Math.max(0, roundCents(cfg.grossMonthly - cfg.expensesMonthly));
  const genericDedMonthly = roundCents(preNetMonthly * genericDedRate);
  const computableNetMonthly = roundCents(preNetMonthly - genericDedMonthly);

  // Step 2: Seguridad Social 15-tier assignment & quota
  const tierObj = findTier(computableNetMonthly);
  const standardSsMonthly = roundCents(tierObj.baseMin * rate);
  const standardSsMaxMonthly = roundCents(tierObj.baseMax * rate);
  const ssQuotaMonthly = cfg.plan === 'tarifa_plana' ? TARIFA_PLANA_EUR : standardSsMonthly;
  const tarifaSavingsMonthly = cfg.plan === 'tarifa_plana'
    ? roundCents(Math.max(0, standardSsMonthly - TARIFA_PLANA_EUR))
    : 0;

  // Step 3: IRPF (Modelo 130 20% advance vs 15% / 7% invoice withholding)
  let irpfMonthly = 0;
  let irpfTaxBaseMonthly = 0;
  if (cfg.irpfMode === 'm130') {
    const irpfPreNet = Math.max(0, cfg.grossMonthly - cfg.expensesMonthly - ssQuotaMonthly);
    const simplifiedDed = Math.min(IRPF_SIMPLIFIED_DED_CAP_MONTHLY, irpfPreNet * 0.05);
    irpfTaxBaseMonthly = Math.max(0, roundCents(irpfPreNet - simplifiedDed));
    irpfMonthly = roundCents(irpfTaxBaseMonthly * 0.20);
  } else if (cfg.irpfMode === 'ret15') {
    irpfTaxBaseMonthly = cfg.grossMonthly;
    irpfMonthly = roundCents(cfg.grossMonthly * 0.15);
  } else if (cfg.irpfMode === 'ret7') {
    irpfTaxBaseMonthly = cfg.grossMonthly;
    irpfMonthly = roundCents(cfg.grossMonthly * 0.07);
  }
  const irpfQuarterly = roundCents(irpfMonthly * 3);

  // Step 4: Net take-home & quarterly cash reserve
  const totalContribMonthly = roundCents(ssQuotaMonthly + irpfMonthly);
  const netTakeHomeMonthly = roundCents(cfg.grossMonthly - cfg.expensesMonthly - totalContribMonthly);
  const quarterlyReserve = roundCents(ssQuotaMonthly * 3 + irpfQuarterly);
  const effectiveBurdenPct = cfg.grossMonthly > 0
    ? roundCents((totalContribMonthly / cfg.grossMonthly) * 100)
    : 0;

  // All 15 tiers with calculated min/max quotas under the selected year rate
  const tiers = AUTONOMO_TIERS.map(t => ({
    ...t,
    quotaMin: roundCents(t.baseMin * rate),
    quotaMax: roundCents(t.baseMax * rate),
    active: t.tier === tierObj.tier
  }));

  return {
    config: cfg,
    rate,
    genericDedRate,
    preNetMonthly,
    genericDedMonthly,
    computableNetMonthly,
    tier: {
      ...tierObj,
      quotaMin: standardSsMonthly,
      quotaMax: standardSsMaxMonthly
    },
    ssQuotaMonthly,
    standardSsMonthly,
    tarifaSavingsMonthly,
    irpfTaxBaseMonthly,
    irpfMonthly,
    irpfQuarterly,
    totalContribMonthly,
    netTakeHomeMonthly,
    quarterlyReserve,
    effectiveBurdenPct,
    tiers
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    AUTONOMO_TIERS,
    TARIFA_PLANA_EUR,
    SS_RATE_2026,
    SS_RATE_2025,
    roundCents,
    normalizeConfig,
    findTier,
    calculateAutonomo
  };
}
