# es-autonomo-fee 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `es-autonomo-fee` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在西班牙工作的自僱者（Autónomo）打開手機 1 秒算清 2025–2026 年 RETA 真實淨收入 15 級距社保費（含首年 Tarifa Plana €80）、7% 通用費用扣除與每季 IRPF 預扣／預留現金。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ES`)**：僅針對西班牙（Spain / `ES`）RETA 與 AEAT 制度設計，公開清單標記 `data-region="ES"`。
- **語系規則（Beta 期）**：產品內文 UI 支援目標國語系 `es` 與 `en`，其餘首選語系依規範回退 `en`；公開清單 `tools/directory-names.json` 填齊全 18 語系。
- **雙導流按鈕配置**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 且僅放於「？」彈窗底部（絕不放主頁）；`#share` 依 R053 純個人試算工具放置於「？」彈窗頂端。
- **100% 本機試算＋明確免責**：所有金額只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Spain 15-tier real net income Seguridad Social quota (plus Tarifa Plana €80), 7% generic deduction, and quarterly IRPF withholding」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜2025 vs 2026 RETA 費率差異（31.4% vs 31.5%）｜西班牙 Autónomo 15 級距（Tabla Reducida 1–3 與 Tabla General 4–15）基礎區間與最低基數在 2025–2026 年維持延續，但跨代際公平機制（MEI）於 2026 年從 0.8% 調升至 0.9%，使總費率由 31.4% 升至 **31.5%**（28.3% CC + 1.3% CP + 0.9% Cese + 0.1% FP + 0.9% MEI）。｜預設採用 2026 年 31.5%，並在「？」說明頁提供 2025 年（31.4%）與個人／公司型（7% vs 3%）切換，守住主畫面 80/20 極簡。
- `2026-12-27`｜SS 扣除與 IRPF 扣除的兩層算法｜Seguridad Social 先對 `(毛收入 − 可抵扣費用)` 扣除 7% 通用費用（Societario 3%）以決定 15 級距；計算 IRPF（Modelo 130）時，當月繳納的 **社保費本身是可抵扣費用**，再減去簡化直接估計 5%（年上限 €2,000）後乘以 20%。若為 B2B 開票代扣（15% 或新創前 2–3 年 7%），則以開票毛額直接計算預扣額。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2027-01-01`｜A 軌同位取代改採 `calculator-kit` BigInt 精確引擎＋保留客製暖紙墨綠 15 級距 SVG 殼｜`calc-kit.js` + `calc-descriptor.js` 取代浮點運算並以 `calc.js` 薄轉接層相容原介面；三方對拍 2,086 組捕獲並修正 10 處 IEEE-754 半分誤差（如 `34288.70×15%=5143.31`、`595.50×3%=17.87`、`2103.90×95%=1998.71`）。
- `2027-01-01`｜修正 `normalizeConfig` 將 `inspectTier: 0` 夾成 `1` 的舊 Bug｜`clampNumber(0, 1, 15, 0)` 會誤把「跟隨當前級距」的哨兵值 `0` 轉成 `1`，改以明確範圍判斷後首屏圖說正確對齊當前 Tramo 並顯示 `+Δ` 距下一級差額。
- `2027-01-01`｜`descriptor.json` 數值解析採小數點 `.`（搭配 UI `toLocaleString('es-ES'|'en-IE')` 在地顯示）｜HTML `<input type="number">` 與 JS 數值一律回傳 `.` 小數字串，因此描述檔採 `.` 確保解析零錯，呈現層維持西文逗號、英文小數點。
- `2027-01-01`｜`syncAmountRange` 同時守護 `grossRange` 與 `expRange`｜避免使用者手填高於滑桿上限（10,000 / 5,000）後按方向鍵微調時被硬截斷跳回上限。
- `2027-01-01`｜桌機 `≥960px` 雙欄一屏 Bento 版面｜`1280×800` 零捲動（左欄 Hero+輸入、右欄 15 級距 SVG+明細+動作），手機維持原單欄 44px 標頭與 ≥44px 觸控熱區。
- `2026-12-27`｜純內聯 SVG 15 級距階梯圖｜不引入外部圖表套件，單檔離線 `offline.html` 與 `file://` 直接可用；點擊任一級距長條即可查看該級距淨收入範圍與最低～最高社保費。
- `2026-12-27`｜`localStorage` 僅用 `getItem`/`setItem` 包 `try/catch`｜配合 `tools/history.mjs` `fixedHTML` 嚴格正則檢查，避免未來封存歷史版本被攔截。

### 🚫 故意不做／已否決方案
- 不納入西班牙各自治區（Comunidades Autónomas）差異化 Cuota Cero 補貼或年度 Renta 累進階梯清償試算，改以全國統一國家級標準（RETA 15 級距＋Tarifa Plana €80＋Modelo 130 / 15% / 7% 預扣）確保直覺與準確度並附明確免責。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
