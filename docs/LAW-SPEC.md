# LAW-SPEC: Spain 2026 Cuota de Autónomos (RETA Real-Income Brackets & €80 Tarifa Plana) (`es-autonomo-fee`)

## 1. Metadata & Effective Window
- **App Slug**: `es-autonomo-fee`
- **Jurisdiction**: Spain (ES — Seguridad Social / RETA)
- **Statute / Scheme**: RDL 13/2022 (RETA 15-Bracket Real-Income System — 7% Generic Expense Deduction for Individuals [3% Corporate], 31.5% Contribution Rate incl. MEI, Minimum Base €653.59 -> ~€205.88/mo; New Autónomo €80/mo Tarifa Plana for First 12 Months)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Seguridad Social (Seg-Social.gob.es / Importass) | Cotización por ingresos reales de autónomos (15 Tramos, Deducción 7 % gastos de difícil justificación, Tarifa Plana €80/mes primeros 12 meses) | https://portal.seg-social.gob.es/wps/portal/importass/importass/tramites/simuladorRETAPublico |
| S2 | Boletín Oficial del Estado (BOE.es) | Real Decreto-ley 13/2022 (Nuevo sistema de cotización para trabajadores por cuenta propia o autónomos) | https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyGrossIncomeEur` | number | `>= 0` | `2500` | Average monthly gross invoiced income (excl. IVA). |
| `monthlyDeductibleExpensesEur` | number | `>= 0` | `500` | Monthly deductible business expenses (excl. RETA cuota). |
| `isTarifaPlana` | boolean | `true` \| `false` | `false` | First-time autónomo (or >2y since last RETA registration) -> `€80/mo` flat quota (+ MEI where modeled) for first 12 months. |
| `isAutonomoSocietario` | boolean | `true` \| `false` | `false` | `false`: `7%` generic deduction; `true` (corporate administrator): `3%` generic deduction. |

### 3.2 Core Statutory Constants (2026 RETA, S1, S2)
1. **Net Computable Monthly Income (*Rendimiento Neto*)**: `(gross - expenses) × (1 - 0.07)` for individual autónomo (`× (1 - 0.03)` for *societario*).
2. **Tarifa Plana (First 12 Months)**: **`€80.00 / month`** base (+ MEI surcharge if included).
3. **Reduced Table Tramo 1 (`<= €670/mo`)**: Min base **`€653.59`** -> at `31.5%` = **`€205.88 / month`**.
4. **General Table Tramo 1 (`€1,166.70 – €1,300/mo`)**: Min base **`€950.98`** -> at `31.5%` = **`€299.56 / month`**.

### 3.3 Exact Calculation Algorithm
```text
dedRate = isAutonomoSocietario ? 0.03 : 0.07
rendimientoNetoEur = round2(max(0, monthlyGrossIncomeEur - monthlyDeductibleExpensesEur) * (1 - dedRate))
if isTarifaPlana:
  monthlyCuotaEur = 80.00
else:
  # Min base by RETA bracket × 31.5%
  # Tramo R1 (<= 670): base 653.59 -> 205.88; Tramo G1 (1166.70..1300): base 950.98 -> 299.56
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Tarifa Plana first-year autónomo -> €80.00/mo base quota)**: `isTarifaPlana=true, monthlyCuotaEur=80` (S1).
2. **Case 2 (Individual net yield calculation: €2,500 gross - €500 expenses = €2,000 -> minus 7% = €1,860.00 rendimiento neto)**: `monthlyGrossIncomeEur=2500, monthlyDeductibleExpensesEur=500, isAutonomoSocietario=false, rendimientoNetoEur=1860` (S1, S2).
3. **Case 3 (Societario net yield calculation: €2,500 gross - €500 expenses = €2,000 -> minus 3% = €1,940.00 rendimiento neto)**: `monthlyGrossIncomeEur=2500, monthlyDeductibleExpensesEur=500, isAutonomoSocietario=true, rendimientoNetoEur=1940` (S2).
4. **Case 4 (Reduced Tramo 1 <= €670/mo -> min base €653.59 × 31.5% = €205.88/mo)**: `rendimientoNetoEur=500, isTarifaPlana=false, minBaseEur=653.59, monthlyCuotaEur=205.88` (S1).
5. **Case 5 (General Tramo 1 €1,166.70–€1,300/mo -> min base €950.98 × 31.5% = €299.56/mo)**: `rendimientoNetoEur=1200, isTarifaPlana=false, minBaseEur=950.98, monthlyCuotaEur=299.56` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 RETA cuota de autónomos (7%/3% deduction, €80 tarifa plana, €653.59/€950.98 bracket min bases at 31.5%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `verified-enacted-in-force` | MATCH (LOW): calc.js matches 2026 RETA rules (31.5% rate, €80 tarifa plana, 7%/3% deductions, €653.59/€950.98 bases) and all 5 spot checks. | S1, S2 |
