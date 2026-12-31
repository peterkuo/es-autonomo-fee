'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-autonomo-fee",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Seguridad Social (RETA) / AEAT",
    "officialUrl": "https://portal.seg-social.gob.es/wps/portal/importass/importass/tramites/simuladorRETAPublico",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Real Decreto-ley 13/2022 (BOE-A-2022-12482): 15-tier RETA real net income contribution system",
      "Seguridad Social Importass: 2026 rate 31.5% incl. 0.9% MEI (2025: 31.4% incl. 0.8% MEI), Tarifa Plana EUR 80/mo",
      "AEAT: 7% individual / 3% societario generic expense deduction, Modelo 130 (20%, 5% simplified cap EUR 2,000/yr), invoice IRPF 15% / 7%"
    ],
    "exclusions": [
      "Excludes regional Cuota Cero subsidies (Comunidades Autónomas) and progressive annual Renta personal allowances"
    ],
    "assumptions": [
      "Uses statutory minimum base per RETA bracket; monthly amounts rounded half-up to 2 decimal places (EUR cents)"
    ]
  },
  "ruleSets": [
    {
      "id": "es-reta-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "esRetaShared"
    },
    {
      "id": "es-reta-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "esRetaShared"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossMonthly",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "2500.00",
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "expensesMonthly",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "400.00",
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "plan",
      "type": "enum",
      "options": [
        "standard",
        "tarifa_plana"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "irpfMode",
      "type": "enum",
      "options": [
        "m130",
        "ret15",
        "ret7"
      ],
      "default": "m130",
      "privacy": "public",
      "required": true
    },
    {
      "id": "autonomoType",
      "type": "enum",
      "options": [
        "individual",
        "societario"
      ],
      "default": "individual",
      "privacy": "public",
      "required": true
    },
    {
      "id": "yearRule",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-individual-2026",
      "kind": "synthetic",
      "values": {
        "grossMonthly": "2500.00",
        "expensesMonthly": "400.00",
        "plan": "standard",
        "irpfMode": "m130",
        "autonomoType": "individual",
        "yearRule": "2026"
      }
    },
    {
      "id": "tarifa-plana-new-autonomo",
      "kind": "synthetic",
      "values": {
        "grossMonthly": "2500.00",
        "expensesMonthly": "500.00",
        "plan": "tarifa_plana",
        "irpfMode": "ret7",
        "autonomoType": "individual",
        "yearRule": "2026"
      }
    }
  ],
  "params": {
    "esRetaShared": {
      "rates": {
        "2025": {
          "permille": "314"
        },
        "2026": {
          "permille": "315"
        }
      },
      "genericDedPct": {
        "individual": {
          "pct": "7"
        },
        "societario": {
          "pct": "3"
        }
      },
      "tarifaPlanaMinor": "8000",
      "irpfSimplifiedAnnualCapMinor": "200000",
      "tiers": [
        {
          "min": "0",
          "max": "67000",
          "tier": "1",
          "table": "reduced",
          "baseMin": "65359",
          "baseMax": "71894"
        },
        {
          "min": "67001",
          "max": "90000",
          "tier": "2",
          "table": "reduced",
          "baseMin": "71895",
          "baseMax": "90000"
        },
        {
          "min": "90001",
          "max": "116670",
          "tier": "3",
          "table": "reduced",
          "baseMin": "84967",
          "baseMax": "116670"
        },
        {
          "min": "116671",
          "max": "130000",
          "tier": "4",
          "table": "general",
          "baseMin": "95098",
          "baseMax": "130000"
        },
        {
          "min": "130001",
          "max": "150000",
          "tier": "5",
          "table": "general",
          "baseMin": "96078",
          "baseMax": "150000"
        },
        {
          "min": "150001",
          "max": "170000",
          "tier": "6",
          "table": "general",
          "baseMin": "96078",
          "baseMax": "170000"
        },
        {
          "min": "170001",
          "max": "185000",
          "tier": "7",
          "table": "general",
          "baseMin": "114379",
          "baseMax": "185000"
        },
        {
          "min": "185001",
          "max": "203000",
          "tier": "8",
          "table": "general",
          "baseMin": "120915",
          "baseMax": "203000"
        },
        {
          "min": "203001",
          "max": "233000",
          "tier": "9",
          "table": "general",
          "baseMin": "127451",
          "baseMax": "233000"
        },
        {
          "min": "233001",
          "max": "276000",
          "tier": "10",
          "table": "general",
          "baseMin": "135621",
          "baseMax": "276000"
        },
        {
          "min": "276001",
          "max": "319000",
          "tier": "11",
          "table": "general",
          "baseMin": "143791",
          "baseMax": "319000"
        },
        {
          "min": "319001",
          "max": "362000",
          "tier": "12",
          "table": "general",
          "baseMin": "151961",
          "baseMax": "362000"
        },
        {
          "min": "362001",
          "max": "405000",
          "tier": "13",
          "table": "general",
          "baseMin": "160131",
          "baseMax": "405000"
        },
        {
          "min": "405001",
          "max": "600000",
          "tier": "14",
          "table": "general",
          "baseMin": "173203",
          "baseMax": "510120"
        },
        {
          "min": "600001",
          "max": null,
          "tier": "15",
          "table": "general",
          "baseMin": "192810",
          "baseMax": "510120"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "ratePermilleRaw",
      "op": "lookup.exact",
      "args": [
        "$p.rates",
        "$in.yearRule"
      ],
      "field": "permille"
    },
    {
      "id": "ratePermille",
      "op": "math.add",
      "args": [
        "$n.ratePermilleRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "genericDedPctRaw",
      "op": "lookup.exact",
      "args": [
        "$p.genericDedPct",
        "$in.autonomoType"
      ],
      "field": "pct"
    },
    {
      "id": "genericDedPct",
      "op": "math.add",
      "args": [
        "$n.genericDedPctRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawMargin",
      "op": "math.sub",
      "args": [
        "$in.grossMonthly",
        "$in.expensesMonthly"
      ]
    },
    {
      "id": "preNetMonthly",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawMargin"
      ]
    },
    {
      "id": "genericDedMonthly",
      "op": "math.mulDivRound",
      "args": [
        "$n.preNetMonthly",
        "$n.genericDedPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "computableNetMonthly",
      "op": "math.sub",
      "args": [
        "$n.preNetMonthly",
        "$n.genericDedMonthly"
      ]
    },
    {
      "id": "tierNumberRaw",
      "op": "lookup.range",
      "args": [
        "$p.tiers",
        "$n.computableNetMonthly"
      ],
      "field": "tier"
    },
    {
      "id": "tierNumber",
      "op": "math.add",
      "args": [
        "$n.tierNumberRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tierTable",
      "op": "lookup.range",
      "args": [
        "$p.tiers",
        "$n.computableNetMonthly"
      ],
      "field": "table"
    },
    {
      "id": "minBaseRaw",
      "op": "lookup.range",
      "args": [
        "$p.tiers",
        "$n.computableNetMonthly"
      ],
      "field": "baseMin"
    },
    {
      "id": "minBaseEur",
      "op": "math.add",
      "args": [
        "$n.minBaseRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maxBaseRaw",
      "op": "lookup.range",
      "args": [
        "$p.tiers",
        "$n.computableNetMonthly"
      ],
      "field": "baseMax"
    },
    {
      "id": "maxBaseEur",
      "op": "math.add",
      "args": [
        "$n.maxBaseRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "standardSsMonthly",
      "op": "math.mulDivRound",
      "args": [
        "$n.minBaseEur",
        "$n.ratePermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "standardSsMaxMonthly",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxBaseEur",
        "$n.ratePermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isTarifaPlana",
      "op": "logic.eq",
      "args": [
        "$in.plan",
        {
          "literal": "tarifa_plana"
        }
      ]
    },
    {
      "id": "tarifaPlanaMinorInt",
      "op": "math.add",
      "args": [
        "$p.tarifaPlanaMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ssQuotaMonthly",
      "op": "logic.if",
      "args": [
        "$n.isTarifaPlana",
        "$n.tarifaPlanaMinorInt",
        "$n.standardSsMonthly"
      ]
    },
    {
      "id": "tarifaDiff",
      "op": "math.sub",
      "args": [
        "$n.standardSsMonthly",
        "$n.tarifaPlanaMinorInt"
      ]
    },
    {
      "id": "tarifaDiffClamped",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.tarifaDiff"
      ]
    },
    {
      "id": "tarifaSavingsMonthly",
      "op": "logic.if",
      "args": [
        "$n.isTarifaPlana",
        "$n.tarifaDiffClamped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "irpfPreNetRaw",
      "op": "math.sub",
      "args": [
        "$n.rawMargin",
        "$n.ssQuotaMonthly"
      ]
    },
    {
      "id": "irpfPreNet",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.irpfPreNetRaw"
      ]
    },
    {
      "id": "irpfPreNetTimes12",
      "op": "math.mul",
      "args": [
        "$n.irpfPreNet",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "m130CapNumerator",
      "op": "math.sub",
      "args": [
        "$n.irpfPreNetTimes12",
        "$p.irpfSimplifiedAnnualCapMinor"
      ]
    },
    {
      "id": "m130BaseCap",
      "op": "math.divRound",
      "args": [
        "$n.m130CapNumerator",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "m130BasePct",
      "op": "math.mulDivRound",
      "args": [
        "$n.irpfPreNet",
        {
          "int": "95"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "m130BaseMax",
      "op": "math.max",
      "args": [
        "$n.m130BaseCap",
        "$n.m130BasePct"
      ]
    },
    {
      "id": "m130TaxBase",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.m130BaseMax"
      ]
    },
    {
      "id": "m130Monthly",
      "op": "math.mulDivRound",
      "args": [
        "$n.m130TaxBase",
        {
          "int": "20"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ret15Monthly",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthly",
        {
          "int": "15"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ret7Monthly",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthly",
        {
          "int": "7"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isM130",
      "op": "logic.eq",
      "args": [
        "$in.irpfMode",
        {
          "literal": "m130"
        }
      ]
    },
    {
      "id": "isRet15",
      "op": "logic.eq",
      "args": [
        "$in.irpfMode",
        {
          "literal": "ret15"
        }
      ]
    },
    {
      "id": "irpfRetBranch",
      "op": "logic.if",
      "args": [
        "$n.isRet15",
        "$n.ret15Monthly",
        "$n.ret7Monthly"
      ]
    },
    {
      "id": "irpfMonthly",
      "op": "logic.if",
      "args": [
        "$n.isM130",
        "$n.m130Monthly",
        "$n.irpfRetBranch"
      ]
    },
    {
      "id": "irpfTaxBaseMonthly",
      "op": "logic.if",
      "args": [
        "$n.isM130",
        "$n.m130TaxBase",
        "$in.grossMonthly"
      ]
    },
    {
      "id": "irpfQuarterly",
      "op": "math.mul",
      "args": [
        "$n.irpfMonthly",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "totalContribMonthly",
      "op": "math.add",
      "args": [
        "$n.ssQuotaMonthly",
        "$n.irpfMonthly"
      ]
    },
    {
      "id": "netTakeHomeMonthly",
      "op": "math.sub",
      "args": [
        "$n.rawMargin",
        "$n.totalContribMonthly"
      ]
    },
    {
      "id": "ssQuarterly",
      "op": "math.mul",
      "args": [
        "$n.ssQuotaMonthly",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "quarterlyReserve",
      "op": "math.add",
      "args": [
        "$n.ssQuarterly",
        "$n.irpfQuarterly"
      ]
    },
    {
      "id": "hasPositiveGross",
      "op": "logic.gt",
      "args": [
        "$in.grossMonthly",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$in.grossMonthly",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "burdenBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalContribMonthly",
        {
          "int": "10000"
        },
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveBurdenBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.burdenBpsRaw",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "ratePermille",
      "ref": "$n.ratePermille",
      "type": "integer",
      "unit": "permille"
    },
    {
      "id": "genericDedPct",
      "ref": "$n.genericDedPct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "preNetMonthly",
      "ref": "$n.preNetMonthly",
      "type": "money"
    },
    {
      "id": "genericDedMonthly",
      "ref": "$n.genericDedMonthly",
      "type": "money"
    },
    {
      "id": "computableNetMonthly",
      "ref": "$n.computableNetMonthly",
      "type": "money"
    },
    {
      "id": "tierNumber",
      "ref": "$n.tierNumber",
      "type": "integer"
    },
    {
      "id": "tierTable",
      "ref": "$n.tierTable",
      "type": "text"
    },
    {
      "id": "minBaseEur",
      "ref": "$n.minBaseEur",
      "type": "money"
    },
    {
      "id": "maxBaseEur",
      "ref": "$n.maxBaseEur",
      "type": "money"
    },
    {
      "id": "standardSsMonthly",
      "ref": "$n.standardSsMonthly",
      "type": "money"
    },
    {
      "id": "standardSsMaxMonthly",
      "ref": "$n.standardSsMaxMonthly",
      "type": "money"
    },
    {
      "id": "ssQuotaMonthly",
      "ref": "$n.ssQuotaMonthly",
      "type": "money"
    },
    {
      "id": "tarifaSavingsMonthly",
      "ref": "$n.tarifaSavingsMonthly",
      "type": "money"
    },
    {
      "id": "irpfTaxBaseMonthly",
      "ref": "$n.irpfTaxBaseMonthly",
      "type": "money"
    },
    {
      "id": "irpfMonthly",
      "ref": "$n.irpfMonthly",
      "type": "money"
    },
    {
      "id": "irpfQuarterly",
      "ref": "$n.irpfQuarterly",
      "type": "money"
    },
    {
      "id": "totalContribMonthly",
      "ref": "$n.totalContribMonthly",
      "type": "money"
    },
    {
      "id": "netTakeHomeMonthly",
      "ref": "$n.netTakeHomeMonthly",
      "type": "money"
    },
    {
      "id": "quarterlyReserve",
      "ref": "$n.quarterlyReserve",
      "type": "money"
    },
    {
      "id": "effectiveBurdenBps",
      "ref": "$n.effectiveBurdenBps",
      "type": "integer",
      "unit": "bps"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "ssQuotaMonthly",
          "netTakeHomeMonthly"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ES-RETA-TARIFA-PLANA-2026",
      "ES-RETA-INDIV-YIELD-2500-500",
      "ES-RETA-SOCIETARIO-YIELD-2500-500",
      "ES-RETA-REDUCED-T1-MIN",
      "ES-RETA-GENERAL-T4-MIN",
      "ES-RETA-DEFAULT-2500-400",
      "ES-RETA-2025-SOCIETARIO-T9",
      "ES-RETA-TOP-T15-RET15",
      "ES-RETA-TARIFA-RET7",
      "ES-RETA-M130-SIMPLIFIED-CAP",
      "ES-RETA-ZERO-GROSS",
      "ES-RETA-T1-T2-BOUNDARY-670-01",
      "ES-RETA-FLOAT-FIX-RET15",
      "ES-RETA-FLOAT-FIX-DED3",
      "ES-RETA-FLOAT-FIX-M130"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Interactive range sync verified directly in bespoke app.js & Playwright smoke (ES-AUTONOMO-FEE-P1-001)"
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
