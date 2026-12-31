'use strict';

// Spain Autónomo Seguridad Social (RETA 15-tier real net income system, 2025-2026)
// and quarterly IRPF withholding / Modelo 130 calculator.
// Arithmetic is powered by the locked deterministic BigInt DAG engine (calc-kit.js + calc-descriptor.js).

const _ck = (typeof CalculatorKit !== 'undefined')
  ? CalculatorKit
  : (typeof require !== 'undefined' ? require('./calc-kit.js') : null);
const _cd = (typeof CalculatorDescriptor !== 'undefined')
  ? CalculatorDescriptor
  : (typeof require !== 'undefined' ? require('./calc-descriptor.js') : null);

if (!_ck || !_cd) {
  throw new Error('Missing calculator-kit runtime bundle (calc-kit.js / calc-descriptor.js)');
}

const _engine = _ck.createCalculatorEngine(_cd);
const _sharedParams = _cd.params.esRetaShared;

const LAW_META = Object.freeze({
  region: _cd.LAW_META.region,
  taxYear: _cd.LAW_META.taxYear,
  effectiveFrom: _cd.LAW_META.effectiveFrom,
  effectiveTo: _cd.LAW_META.effectiveTo,
  reviewDue: _cd.LAW_META.reviewDue,
  authority: _cd.LAW_META.authority,
  officialUrl: _cd.LAW_META.officialUrl,
  timeZone: _cd.LAW_META.timeZone
});

const AUTONOMO_TIERS = Object.freeze(_sharedParams.tiers.map(t => Object.freeze({
  tier: Number(t.tier),
  table: t.table,
  minNet: Number(t.min) / 100,
  maxNet: t.max === null ? Infinity : Number(t.max) / 100,
  baseMin: Number(t.baseMin) / 100,
  baseMax: Number(t.baseMax) / 100
})));

const TARIFA_PLANA_EUR = Number(_sharedParams.tarifaPlanaMinor) / 100;
const SS_RATE_2026 = Number(_sharedParams.rates['2026'].permille) / 1000;
const SS_RATE_2025 = Number(_sharedParams.rates['2025'].permille) / 1000;

function minorToEur(val) {
  return Number(_ck.toSafeIntegerOrThrow(val)) / 100;
}

function roundCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Number(_ck.roundMajorNumberToMinorBigInt(n, 2, 'HALF_UP')) / 100;
}

function clampNumber(val, min, max, fallback) {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const grossMonthly = roundCents(clampNumber(input.grossMonthly, 0, 50000, 2500));
  const expensesMonthly = roundCents(clampNumber(input.expensesMonthly, 0, 50000, 400));
  const plan = input.plan === 'tarifa_plana' ? 'tarifa_plana' : 'standard';
  const irpfMode = ['m130', 'ret15', 'ret7'].includes(input.irpfMode) ? input.irpfMode : 'm130';
  const autonomoType = input.autonomoType === 'societario' ? 'societario' : 'individual';
  const yearRule = input.yearRule === '2025' ? '2025' : '2026';
  const rawInspect = Number(input.inspectTier);
  const inspectTier = Number.isInteger(rawInspect) && rawInspect >= 1 && rawInspect <= 15 ? rawInspect : 0;
  return { grossMonthly, expensesMonthly, plan, irpfMode, autonomoType, yearRule, inspectTier };
}

function findTier(computableNetMonthly) {
  const net = Math.max(0, Number(computableNetMonthly) || 0);
  for (const t of AUTONOMO_TIERS) {
    if (net <= t.maxNet) return t;
  }
  return AUTONOMO_TIERS[AUTONOMO_TIERS.length - 1];
}

function checkLawReviewNotice(now = new Date()) {
  if (!LAW_META.reviewDue) return { due: false, localDate: null };
  return _ck.checkLawReviewDue(LAW_META, now);
}

function calculateAutonomo(input = {}, options = {}) {
  const cfg = normalizeConfig(input);
  const evalDate = options.evaluationDate || (cfg.yearRule === '2025' ? '2025-06-01' : '2026-06-01');
  const res = _engine.evaluate({
    grossMonthly: cfg.grossMonthly.toFixed(2),
    expensesMonthly: cfg.expensesMonthly.toFixed(2),
    plan: cfg.plan,
    irpfMode: cfg.irpfMode,
    autonomoType: cfg.autonomoType,
    yearRule: cfg.yearRule
  }, { evaluationDate: evalDate, now: options.now || new Date() });

  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error('Calculation blocked: ' + (res.reason || 'invalid-input'));
  }

  const out = res.snapshot.outputs;
  const ratePermille = BigInt(out.ratePermille);
  const rate = Number(ratePermille) / 1000;
  const genericDedRate = Number(out.genericDedPct) / 100;
  const tierNum = Number(out.tierNumber);
  const tierObj = AUTONOMO_TIERS[tierNum - 1];

  const standardSsMonthly = minorToEur(out.standardSsMonthly);
  const standardSsMaxMonthly = minorToEur(out.standardSsMaxMonthly);

  const tiers = _sharedParams.tiers.map(t => {
    const qMin = _ck.divRoundBigInt(BigInt(t.baseMin) * ratePermille, 1000n, 'HALF_UP');
    const qMax = _ck.divRoundBigInt(BigInt(t.baseMax) * ratePermille, 1000n, 'HALF_UP');
    const num = Number(t.tier);
    return {
      tier: num,
      table: t.table,
      minNet: Number(t.min) / 100,
      maxNet: t.max === null ? Infinity : Number(t.max) / 100,
      baseMin: Number(t.baseMin) / 100,
      baseMax: Number(t.baseMax) / 100,
      quotaMin: minorToEur(qMin),
      quotaMax: minorToEur(qMax),
      active: num === tierNum
    };
  });

  return {
    config: cfg,
    rate,
    genericDedRate,
    preNetMonthly: minorToEur(out.preNetMonthly),
    genericDedMonthly: minorToEur(out.genericDedMonthly),
    computableNetMonthly: minorToEur(out.computableNetMonthly),
    tier: {
      ...tierObj,
      quotaMin: standardSsMonthly,
      quotaMax: standardSsMaxMonthly
    },
    ssQuotaMonthly: minorToEur(out.ssQuotaMonthly),
    standardSsMonthly,
    tarifaSavingsMonthly: minorToEur(out.tarifaSavingsMonthly),
    irpfTaxBaseMonthly: minorToEur(out.irpfTaxBaseMonthly),
    irpfMonthly: minorToEur(out.irpfMonthly),
    irpfQuarterly: minorToEur(out.irpfQuarterly),
    totalContribMonthly: minorToEur(out.totalContribMonthly),
    netTakeHomeMonthly: minorToEur(out.netTakeHomeMonthly),
    quarterlyReserve: minorToEur(out.quarterlyReserve),
    effectiveBurdenPct: Number(out.effectiveBurdenBps) / 100,
    tiers,
    lawReviewNotice: res.reviewNotice
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    AUTONOMO_TIERS,
    TARIFA_PLANA_EUR,
    SS_RATE_2026,
    SS_RATE_2025,
    roundCents,
    normalizeConfig,
    findTier,
    checkLawReviewNotice,
    calculateAutonomo
  };
}
