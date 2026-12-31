# es-autonomo-fee 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ES Autónomo Quota & IRPF（西班牙 Autónomo 自僱社保費）
- **Slug / Repo**：`es-autonomo-fee` / `peterkuo/es-autonomo-fee`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain），公開清單 `webApps` 標記 `data-region="ES"`。
- **語系政策**：產品內文 UI 支援 `es` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附西班牙地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 雙導流按鈕配置
- **作品主頁連結（`id="moreApps"`）**：固定指向 `https://peterkuo.github.io/webApps/`，加 `target="_blank" rel="noopener noreferrer"`，僅放置於「？」彈窗底部（`#feedback` 旁），主頁零露出。
- **分享按鈕（`id="share"`）**：依 R053 純個人試算工具分類放置於「？」彈窗頂端，守住主頁極簡。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-autonomo-fee --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-autonomo-fee
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **GitHub 建倉與推送狀態**：依 GH 單線發布解耦規範，本機已完成開發、驗收與乾淨 `main` 提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（預期倉名 `peterkuo/es-autonomo-fee`，預期 Pages 網址 `https://peterkuo.github.io/es-autonomo-fee/`，公開清單須標記 `data-region="ES"` 與 `Beta` 標籤）。
- **Local 測試清單**：已透過 `catalog.mjs --add es-autonomo-fee "ES Autónomo Quota & IRPF"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 RETA 15 級距、`7%`/`3%` 通用扣除、Tarifa Plana €80、Modelo 130 / 15% / 7% 單元測試、`[es, en]` 語系回退、18 語 `directory-names.json`、離線單檔 `#moreApps` + `#feedback` 白名單、R053 `#share` 位置與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-autonomo-fee --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-autonomo-fee`（含 `concurrency-gate` 槽位保護）：PASS（`5/5 gates`）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`es`/`en`、`file://offline.html`、Tarifa Plana 切換、`?` 彈窗 `#share`/`#moreApps` 檢查、Reset + Undo）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：西班牙 2025–2026 RETA 15 級距真實淨收入最低／最高基數（2026 年總費率 31.5% 含 0.9% MEI；2025 年 31.4% 含 0.8% MEI）、Tarifa Plana €80/月、7% 個人通用費用扣除（Societario 3%）、AEAT Modelo 130（20% 季預繳）與發票代扣（15%／7%）。

## 已知限制與下一步
- 未包含特定自治區額外補助（如 Cuota Cero）與年度 Renta 個人家庭減免累進稅率精算。
- 下一步：由「GH 發布員」統一執行 `gh repo create`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`（帶 `data-region="ES"`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:32:17.793Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-autonomo-fee（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-autonomo-fee/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-autonomo-fee --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 ES-AUTONOMO-FEE-P1-001 gross 與 grossRange 以合法欄位值對齊，維持原步距 50，原例 20000 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## v003 A 軌 `calculator-kit` 同位取代交付（2027-01-01）

- **架構換代**：核心運算切換至鎖定版 `calculator-kit` BigInt 精確有向無環圖（`calc-kit.js` + `calc-descriptor.js` + `tools/calculator-kit/descriptor.json` + `tools/calculator-kit/calculator-kit.lock.json`），`calc.js` 保留完整相容介面（`LAW_META`、`AUTONOMO_TIERS`、`calculateAutonomo` 等）。
- **Parity Matrix**：100% 承接既有身分、語系（`es`+`en` 回退 `en`）、`es-autonomo-fee.state.v1` / `.language` 儲存鍵、R110/R053 雙導流、15 級距 SVG 階梯圖、`syncAmountRange`（並延伸至 `expRange` 避免支出 >5000 跳號）、離線單檔與歷史封存（`sw.js` 同步快取 `calc-kit.js`／`calc-descriptor.js`）。
- **修正舊版隱藏缺陷（`corrected`）**：
  1. 三方對拍 2,086 組抓出並修正 **10 處** 舊版 `Math.round` IEEE-754 半分進位浮點誤差（如 `34288.70×15% = 5143.31`、`595.50×3% = 17.87`、`2103.90×95% = 1998.71`），其中 3 筆永久入帳 `tools/oracles/index.json`。
  2. 修正 `normalizeConfig` 將 `inspectTier: 0` 誤夾成 `1` 的舊 Bug（首屏改預設高亮並顯示當前 Tramo 與 `+Δ` 距下一級差額；另點他級顯示 `Inspecting T{n} (yours: T{cur})`）。
  3. 補齊 `LAW_META` 必要欄位與 `reviewDue: 2027-01-15` 低調黃條警示（`#reviewBanner`，維持開放試算，消除 `stability-lint` 2 警告）。
  4. `tarifa_plana` 狀態膠囊改為 `Std T{tier}: {std}/mo`，消除方案名重複並即時呈現對比基數。
  5. 桌機（`≥960px`）調整為 `1280×800` 零捲動雙欄 Bento 版面；手機（`390×844`）維持單欄 `<header>` 44px、觸控按鈕全數 ≥44px。
- **全套驗證結果**：
  - `check-law-spec.mjs es-autonomo-fee --require-r0-verified`：PASS（`R0-VERIFIED`，2 來源、5 獨立手算）
  - 三方對拍（舊 `calc.js` × 新 `calculator-kit` × 獨立 Oracle 15 筆）：**2,086 組**、`0` 退步、`0` 雙錯、`0` 未決差異（10 處舊浮點誤差全數經精確有理數驗明修正）
  - 突變測試：**14/14** 攔截；雙向無損回退演練（`state.v1`）：PASS；`history.mjs` `fixedHTML`（`v003`）：PASS
  - `node --test tools/verify.mjs`：**20/20 PASS**
  - `verify-calc-app.mjs es-autonomo-fee --require-law-spec --smoke`：PASS（`oracleCount: 15`、`r230Checks: 4`、`stability-lint --strict`: **0 error / 0 warn**、`stability-smoke`: **8/8 gates**）
  - 無頭 Chrome 雙端實看截圖自評（評審團 2.1 標準）：**95 / 100**（`0 P0 / 0 P1`；`1280×800` 零捲動 `scrollW=1280, scrollH=800`，`390×844` `headerH=44px, overflow=false, tinyBtns=[]`，`p1001Gross: 20000→19950→20000`，`expenses: 8000→7975→8000`，`file://offline.html` 一致）。
- **待共用庫協調更新**：`webapp-kit/tools/regional-inventory.json` 仍標記本案為 `legacy`（本對話依禁區不代改 `webapp-kit`），請總控／共用庫窗口後續同步更新狀態為 `calculator-kit`。
