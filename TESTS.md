# 2026-12-14 本機測試

PostgreSQL 16.2，隔離資料庫。以 Python 3 和 requirements.txt 安裝測試依賴，需本機 Chromium。只在空白測試叢集指定 PGHOST、PGUSER，執行 bash tests/run.sh。腳本建立兩個 test603_ 開頭的資料庫，模擬 Supabase 角色、auth.uid 和 HTTP 轉送，實際執行 migration 和函式。不得連正式庫。以下為通過項目。

- 商品、時段邊界 9610
- 權限、數量、預購限制、整單回滾 OK
- 最後一份 1/8、重送 5 次扣 1、價格、取餐券、容量 1/4 OK
- 活動結束、去識別 OK
- 取消回補、現場與線上共用庫存、暫停 OK
- 手機、桌面、動畫、圖片、購物車、送單、私人券、跨頁同步 OK
- 模擬登入、搜尋、匯出、收款取餐、庫存設定、暫停 OK

- 14 項名稱、單價、庫存、三個時間邊界、未設定庫存、非法數量、匿名角色隔離、管理員名單、訂單價由資料庫計算。另執行 smoke.sql，結束後 0 筆訂單。
- Chromium 390 × 840 和 1280 × 840。驗證前景頁面輪詢更新、15 張圖片載入、跳過、同工作階段不重播與 reduced motion。A5、A4 雙拼草稿已檢查頁面尺寸、字體嵌入及渲染結果。
- 尚未測試真機 iOS Safari 或 Android、GitHub Actions、正式連線、Supabase Auth、正式 QR 解碼與印刷掃描。模擬登入僅覆蓋介面流程。正式驗收依 DEPLOYMENT.md 進行。
