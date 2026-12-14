# 免費部署

1. 在 Supabase 免費組織建立全新專案。自行設定並保管資料庫密碼。在 SQL Editor 一次執行 supabase/001.sql。舊套件 setup.sql 不需要執行。只將 public 用於 Data API，勿公開 cafe schema。若停用 Data API，請開啟並確認 public RPC 可用。
2. 在 Authentication → Users 建立管理員並確認電子郵件，使用本人選定的密碼。無須開放公開註冊。把該使用者的 UUID 代入以下 SQL，在 SQL Editor 執行。每位值班人員使用自己的帳號。
   
       insert into cafe.admins(id) values ('替換為 Auth 使用者 UUID');

3. 正式庫已設定完成，切勿對它重跑 001.sql。若要複製到新專案，修改 docs/config.js 的網址與 sb_publishable_ 開頭的公開金鑰。勿上傳私密金鑰。將專案推送到 GitHub 公開儲存庫的 main，Settings → Pages 選 GitHub Actions。網頁上傳版採用根目錄的網頁、JS、CSS、JSON、WebP，工作流程自動整理圖片路徑。完整開發目錄請解壓 603-cafe.zip。編輯根目錄檔案後須另外更新 ZIP 才能同步保存。
4. Actions → Publish 603 Cafe → Run workflow，等待 Pages 顯示成功。只有 docs 會進入部署成品。開啟部署輸出的 HTTPS 網址，管理頁位於同一目錄的 admin.html。若需本地預覽，使用 python -m http.server 3000 --directory docs。
5. 預購期間、尚未開店時，可在 SQL Editor 執行 supabase/smoke.sql。交易自動回滾，序號可能跳號。確認 14 品、115 單位、9610 元及零訂單。以獨立測試專案跑多人訂購，勿將測試資料混入正式庫。正式站驗證管理登入、公告、庫存、接單開關、取餐時段和手機導覽。確認資料後才開放接單。
6. 在已安裝 /usr/bin/chromium、Noto Serif CJK TC、Liberation Serif 與 requirements.txt 的 Linux 環境下，於專案根目錄執行 python scripts/flyer.py '已驗證的正式 HTTPS 網址'。程式會讀取網站、驗證品牌、產生 34 mm QR（含四模組留白），解碼 PNG 及兩份 PDF 所有 QR。請以實際尺寸列印，A4 橫向雙拼從中央裁切，先用手機試掃。
