# us-ship-box 交接紀錄

## 目標與使用情境

- 產品定位：**DIM Weight Checker**（USPS/UPS/FedEx DIM Weight & USPS Priority Mail Flat Rate Box Fit Checker）。
- 地區分類：**（A）類硬地區限定 App**，地區代碼：`US`（`data-region="US"`）。
- 介面語系：`en`（en-US 美式英文，Beta 期免硬翻 18 語 UI）；`tools/directory-names.json` 已填齊 18 語系簡短名稱並附註適用地區。
- 目前版本：`v001 · Beta`（`version.js` 維持 `'v001'`）。

## 檔案分工、資料保存與離線機制

- `calc.js`：純計算引擎（進位規則、`139`/`166` 除數、USPS `1,728 in³` 免計門檻、5 款 USPS Flat Rate 3D 旋轉適配）。
- `app.js` / `index.html` / `style.css`：無印極簡風 UI、即時試算、Top-Layer `popover="manual"` Toast + 4.2 秒 Clear Undo、R053 主頁分享摘要＋深度連結 `#l=&w=&h=&wt=&div=`、`localStorage`（`us-ship-box.state.v1`，含 `schemaVersion: 1` 與 `try/catch` 防護）。
- `offline.html`：由 `node tools/offline.mjs` / `prepare-preview.mjs` 產生，零外部依賴且保留「？」意見連結與 MIT 全文授權。

## 規則依據與免責聲明

- 依據 2026 USPS DMM（滿整吋無條件進位、`1,728 in³` 門檻）、USPS Notice 123（Oct 2026–Jan 2027 國內 Flat Rate 內徑與 70 lb 上限參考）與 UPS/FedEx 公告之 `139`/`166` 除數。
- 主頁與「？」說明頁均明確標示僅供本機試算參考，非正式承運商帳單或法律／稅務意見。

## 測試、預覽與發布指令

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs us-ship-box
node ../webapp-kit/tools/stability-smoke.mjs us-ship-box
```

## GitHub 儲存庫與公開清單狀態

- 遠端儲存庫：`https://github.com/peterkuo/us-ship-box`（Public）
- 正式 Pages 網址：`https://peterkuo.github.io/us-ship-box/`（GitHub API 確認 `d69d8a7` 部署 `state: success`, `status: built`；註：本機執行環境直連 `peterkuo.github.io` 逾時，尚未從本機外部 HTTP 實抓驗證）
- `webApps` 公開清單投遞：已透過 `publish-app.mjs us-ship-box --publish --queue` 投遞佇列（待公關批次 `flush` 補登 `data-region="US"` 與 `Beta` 標籤）
- `catalog.local`：已登記 `us-ship-box`（`DIM Weight Checker`）
- 備註：本機 `gh` OAuth token 權限範圍為 `gist, read:org, repo`（不含 `workflow` scope），故未推 `.github/workflows/verify.yml`。

## 已測項目與結果

- `node tools/prepare-preview.mjs`：PASS（`v001`，`offline.html` 同步重建）
- `node --test tools/verify.mjs`：PASS（19/19 tests，含 DIM 進位/139/166/1,728 in³ 與 5 款 Flat Rate 3D 旋轉單元測試）
- `node ../webapp-kit/tools/stability-lint.mjs us-ship-box --strict`：PASS（0 error, 0 warn）
- `node ../webapp-kit/tools/stability-smoke.mjs us-ship-box`：PASS（5/5 gates）
- 手機 `390×844` Hit-Test 與 `file://` `offline.html` 實開互動：PASS（0 overflow、0 遮擋、所有按鈕 ≥ 44×44px）

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
