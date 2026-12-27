# tw-roc-date 接手紀錄

## 目標與使用情境

- 獨立純靜態 Web App「民國西元學制對照滑尺（Taiwan ROC Year & School Age Slider）」，slug 與倉名 `tw-roc-date`。
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`TW`**，公開清單 `webApps` 標記 `data-region="TW"`。
- **語系政策（Beta / (A) 類豁免）**：依 `webapp-kit/languages.md`，產品 UI 僅做繁體中文（`zh-TW`）＋英文（`en`），其餘語系回退至 `en`；公開清單 `tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明台灣地區。
- **核心功能**：實體刻度滑尺同步換算民國年（1–140）↔ 西元年（1912–2051）、對照當年實歲（未過／已過生日區間）與台灣民間虛歲、9 月 1 日／9 月 2 日學齡分界切換與 6-3-3-4（國小／國中／高中職／大學）入學畢業時程、一鍵複製完整對照摘要、含摘要與 `#roc=...&cohort=...` 參數的分享功能。

## 使用者已確認的偏好、專案例外及原因

- 首版依授權標記為 **`v001 · Beta`**（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。
- 結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式法律／稅務／學籍認定意見」及《國民教育法》9月2日學齡分界與 6-3-3-4 學制常數來源。
- 100% 本機零上傳、零執行期外部 CDN，支援 `offline.html` 單檔離線使用與 `Ctrl+S` / `⌘S` 下載。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`、`calc.js`（純年份與學制運算）、`app.js`（UI 與複製分享）、`locales.js`（`zh-TW`/`en`）、`site.js`（SW 更新與 GoatCounter）、`download.js`、`versions.js`、`sw.js`、`offline.html`。
- `localStorage` 僅使用 `getItem`/`setItem`/`removeItem`（包於 `try/catch`，含 `schemaVersion: 1`）儲存語言偏好 `tw-roc-date.language` 與狀態 `tw-roc-date.state`，確保 `tools/history.mjs` 歷史封存隔離。

## 本機預覽、測試、建置及發布指令

```powershell
cd C:\projects\webApp\tw-roc-date
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs

cd C:\projects\webApp\webapp-kit
node tools/stability-lint.mjs tw-roc-date --strict
node tools/stability-smoke.mjs tw-roc-date
```

## 已測項目與結果、實機待測項目

- **本機自動化驗證（`v001`）**：
  - `node tools/prepare-preview.mjs`：產生 `v001` 與 `offline.html`。
  - `node --test tools/verify.mjs`：20/20 PASS（含 `calc.js` 民國／西元、實虛歲、9/1–9/2 學齡切換、離線白名單、SW 快取與控件接線）。
  - `stability-lint.mjs tw-roc-date --strict`：PASS（0 error, 0 warn）。
  - `stability-smoke.mjs tw-roc-date`：PASS（5/5 gates：clean load、corrupt localStorage self-heal、3 viewports zero overflow、offline op、rapid clicks）。
  - 無頭 Edge CDP DOM／互動／`file://offline.html` 檢查：桌機 `1280×800` 與手機 `390×844` 零水平溢位、全可見控件 Hit-Test 通過、手機按鈕 ≥ 44×44px。
- **實機待測項目**：iPhone Safari / Android Chrome 加入主畫面實機圖示名稱與離線啟動。

## GitHub 儲存庫、分支、Pages 來源、正式網址與公開清單狀態

- GitHub 儲存庫：`https://github.com/peterkuo/tw-roc-date`（公開倉、`main` 分支根目錄 Pages，正式網址 `https://peterkuo.github.io/tw-roc-date/`）。
- 已推送提交：`119aa337822ab2fcac57506985c9ea2557abcd6d`（`feat: initialize tw-roc-date v001 Beta`），`origin/main` 與本機 `HEAD` 一致。
- Pages 部署：`gh api` 確認 build `status: built`、deployment `8855982623` `state: success`；另本機環境直連 `peterkuo.github.io:443` 逾時（`UND_ERR_CONNECT_TIMEOUT`），故 `smoke.mjs --url` 與 `catalog.mjs --refresh` 遠端抓取待於可連外環境或實機補驗。
- 公開目錄投遞：已透過 `publish-app.mjs tw-roc-date --publish --queue` 進入 `webApps` 投遞佇列（`id: 189`、`status: pending`），待公關 `webApps` 視窗執行 `flush` 收錄時標註 `data-region="TW"` 與 `Beta`。
- **已記錄限制**：因本機 `gh` CLI OAuth 權杖僅含 `gist, read:org, repo` 而無 `workflow` 權限，推送 `.github/workflows/verify.yml` 會遭 GitHub 拒絕，故首版 `main` 暫不收錄 `.github/workflows/verify.yml`；日後若需啟用 Actions CI，可由使用者執行 `gh auth refresh -s workflow` 後補入。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
