# tw-roc-date 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `tw-roc-date` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 用無印良品式極簡實體對照滑尺，讓台灣使用者一秒滑動換算民國／西元年、實歲／虛歲，以及 9 月 2 日學齡分界的 6-3-3-4 入學畢業時程，並一鍵複製摘要。

### 🏛️ 不可動憲法原則
- **類別 (A) 硬地區限定（`TW`）**：公開清單標記 `data-region="TW"`；Beta 期依 `languages.md` 豁免條款僅做 `zh-TW`＋`en`，其餘語系回退至 `en`；`tools/directory-names.json` 維持全 18 語系並註明台灣地區。
- **純本機試算與明確免責**：100% 本機離線運算零上傳，結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律／稅務／學籍意見」及《國民教育法》9月2日學齡分界來源。
- **極簡防抖動**：等寬數字（`tabular-nums`）穩定版面、無廉價 emoji、單手拇指熱區優先。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Minimalist tactile slider converting ROC year (民國) ↔ Gregorian year, actual vs nominal age, and Taiwan September-cohort school graduation timeline with one-tap copy.」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**`version.js` 不可放 `Beta` 字樣**｜`verify.mjs`、`sw.js`、`history.mjs` 與公開清單同步腳本嚴格要求 `version.js` 為 `v001` 格式，因此 `Beta` 僅顯示於頁首 `#version`（`v001 · Beta by TaiOne`）與公開清單徽章，不寫入 `version.js`。
- `2026-12-26`｜**`localStorage` 方法限制（為歷史封存隔離）**｜`tools/history.mjs` 會把 `localStorage.getItem/setItem/removeItem` 自動加上版本前綴並拒絕其他 storage API（如 `localStorage.clear()` 或 `Object.keys(localStorage)`），因此 `app.js` 嚴格只使用上述三種方法且全數包在 `try/catch`。
- `2026-12-26`｜**實歲顯示區間設計**｜僅輸入出生年份與 9/1 分界（不含詳細月日）時，當年是否已過生日會有 1 歲差，故主畫面直接顯示 `{min}–{max} 歲` 與「未過生日／已過」小字，避免增加日期欄位破壞 80/20 極簡。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜**將純運算抽入 `calc.js`**｜把民國／西元換算、實虛歲與 6-3-3-4 學制計算抽離 DOM 至 `calc.js`，讓 `tools/verify.mjs` 可直接以 Node 驗證邊界邏輯，同時由 `tools/offline.mjs` 自動內聯進 `offline.html`。
- `2026-12-26`｜**分享按鈕歸類為主頁（R053 帶參數／成果型）**｜工具具備可重現的 `#roc=...&cohort=...` 網址參數與摘要成果，故「複製對照摘要」為主按鈕、「分享」緊鄰右側，且分享內容包含完整摘要＋連結（R102）。

### 踩坑與解法（防重踩）
- `2026-12-26`｜**`offline.html` 外部連結嚴格白名單**｜`history.mjs` 與 `verify.mjs` 僅放行 `#feedback` 指向 `https://peterkuo.github.io/webApps/feedback/?...`，在 `<dialog><footer>` 放其他外連會導致離線檢查失敗；僅保留 `#feedback` 與 `./LICENSE`。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜**主畫面不放完整月日選擇器與生辰干支表**｜維持 80/20 滑尺直覺與 `390×844` 首屏免捲動體驗，不堆砌低頻欄位。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
