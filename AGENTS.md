# us-ship-box 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes us-ship-box`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。

## 本專案特有規格與例外

- **地區限定類別**：**(A) 類硬地區限定 App**，地區代碼（ISO 3166-1 alpha-2）：`US`（公開清單 `webApps` 標記 `data-region="US"`）。
- **版本狀態**：目前為 **`v001 · Beta`**（`version.js` 維持嚴格三位數 `const RELEASE = 'v001';`，頁首與公開清單顯示 `Beta` 標記）。
- **介面語系例外（Beta 期）**：依使用情境與授權，UI 僅提供美式英文（`en`，en-US 拼字與術語，免硬翻 18 語 UI）；轉正式版前再評估補齊全 18 語 UI（保留 `US` 地區標註）。`tools/directory-names.json` 仍維持完整 18 語系簡短名稱並附註適用地區（`US`／美國）。
- **法規與費率免責**：結果區與「？」說明頁須保留「Local estimate only — not official carrier billing or legal/tax advice」及常數來源（2026 USPS DMM / Notice 123 Oct 2026–Jan 2027, UPS/FedEx ÷139 & ÷166）。
