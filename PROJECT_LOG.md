# 專案開發紀錄（PROJECT_LOG.md）

## 專案資訊
- **專案名稱**：和平實小聖誕快閃2026《魔法拍貼 × 點亮聖誕樹》
- **GitHub 倉庫**：https://github.com/praiselordchurch-pixel/heping-christmas-2026
- **技術架構**：Next.js 16（App Router, TypeScript）＋ Tailwind CSS ＋ Neon PostgreSQL（`@neondatabase/serverless`）＋ Vercel 託管

---

## 重要產品決策紀錄

1. **融合方案 A（拍立得）＋ 方案 B（點亮聖誕樹）**
   - 每個掛上聖誕樹的吊飾，點進去都能查看該小朋友的「拍立得合成照片／卡片 ＋ 祝福語」。
2. **拍照非必需的多元免露臉方案**
   - 提供 4 種零隱私壓力參與方式：`🎨 可愛聖誕角色拍立得`、`✏️ 手指塗鴉拍立得`、`📸 拍照（可貼大貼紙遮臉，或取消勾選公開真人照改以可愛角色卡上樹，真人照僅存自己手機）`、`💌 跳過拍立得 10 秒直接掛吊飾`。
3. **現場平板雙用模式（`/tree`）**
   - 平常展示即時發光聖誕樹（每 3 秒自動輪詢同步＋Web Audio 叮咚音效），右下角提供「🎄 我要掛吊飾（免手機平板代操）」讓沒手機的小朋友也能快速掛飾領禮物。
4. **活動結束鎖定回憶模式（`/admin`）**
   - 後台可一鍵切換 `active（進行中）` ↔ `ended（已結束）`，前後端雙重鎖定：前端自動隱藏拍照、掛吊飾、兌換券與平板代操按鈕，後端 `POST /api/ornaments` 同步回傳 403 拒絕新寫入；原網址直接轉為「純看樹回憶牆」。
5. **完成頁設計**
   - 不放外部活動廣告，核銷兌換券下方提供單純明確的「🎄 回到聖誕樹主頁，看看大家的祝福」按鈕。
6. **資料庫選型調整（改用 Neon PostgreSQL）**
   - 因 Supabase 免費專案額度已達上限，改用 **Neon 免費方案**（512 MB）。
   - 拍立得圖片於前端壓縮為輕量 JPEG（約 50～80 KB）後存進 Neon 獨立的 `ornament_photos` 表，由 `/api/ornaments/[id]/photo` 加上長效快取串流，免另建第三方圖片空間；且程式啟動自動執行 `CREATE TABLE IF NOT EXISTS` 建表。

---

## 已完成清單
- [x] 建立 GitHub 專案倉庫 `praiselordchurch-pixel/heping-christmas-2026`
- [x] 初始化 Next.js App Router + TypeScript + Tailwind CSS + PWA Manifest
- [x] 設計 Neon PostgreSQL 自動建表結構與 `db/schema.sql`
- [x] 實作完整後端 API（活動查詢、掛飾與圖片上傳含結束鎖定、圖片快取串流、核銷、同工 PIN 登入與管理／歸零）
- [x] 實作手機玩家頁（`/`，含 LINE 瀏覽器防雷提示、三模式拍立得＋隱私開關、弱網路純祝福降級、兌換券）
- [x] 實作現場聖誕樹大螢幕頁（`/tree`，含 3 秒輪詢叮咚發亮、吊飾詳情彈窗、平板免手機代操）
- [x] 實作同工管理後台（`/admin`，含活動進行中／已結束開關、高畫質立牌 QR Code 海報下載、審核與彩排歸零）
- [x] 撰寫繁體中文 `SETUP_GUIDE.md` 與 `.env.example`
- [x] 升級聖誕樹容量至 360+ 顆不重疊座標（支援 300 顆以上同時點亮），新增自動縮放、全景／1.8x／2.6x 放大逛樹、「找找我的吊飾」金色聚光燈搜尋與祝福牆分頁載入
- [x] 聖誕樹正下方新增「自動輪播拍立得與祝福卡片區」（每 4.5 秒自動輪播、新掛飾即時插播、並與上方聖誕樹對應吊飾金色光環同步連動，免點擊大螢幕展示也超吸睛）

---

## 下一步待辦（給使用者上線用）
- [ ] 至 Neon 建立免費專案並取得 `DATABASE_URL`
- [ ] 至 Vercel 匯入 `heping-christmas-2026`，填入 `DATABASE_URL` 與 `ADMIN_PIN` 完成部署
- [ ] 進入 `/admin` 下載高畫質立牌 QR Code 海報並進行校門口彩排測試
- [ ] 彩排結束後於 `/admin` 輸入「歸零」清空測試資料，正式開跑！
