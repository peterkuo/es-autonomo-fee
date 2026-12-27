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
