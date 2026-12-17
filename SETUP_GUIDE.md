# 🎄 和平實小聖誕快閃2026｜免寫程式免費上線手冊（Neon + Vercel）

這份手冊專為非工程師設計，只要跟著以下 **3 大步驟、大約 5 分鐘**，就能把網站免費部署到網路上，並下載現場大型立牌的 QR Code！

---

## 步驟一：在 Neon 建立免費資料庫（2 分鐘）

> 我們採用 **Neon PostgreSQL 免費方案**（512 MB 空間，拍立得會自動壓縮成輕量小圖存在資料庫中，免另外申請圖片儲存服務，而且網站首次打開會**自動建好所有資料表**！）。

1. 點擊打開 **[Neon 控制台（點此直達）](https://console.neon.tech/app/projects)** 並登入（可用 GitHub 或 Google 帳號登入）。
2. 點右上角 **「New Project」**：
   * Project name 輸入：`heping-christmas-2026`
   * Region 選離台灣最近的：**AWS Asia Pacific (Singapore) `ap-southeast-1`**（速度最快！）
   * 點 **「Create project」**。
3. 建立完成後，畫面會出現連線框（或點左側 **Dashboard → Connect**）：
   * 確認選單是 **Connection string**
   * 點擊 **Copy** 複製整串網址（開頭是 `postgresql://...`，先貼在記事本備用，這就是我們的 `DATABASE_URL`）。

*(補充：資料庫結構已寫在專案內的 `db/schema.sql`，網站啟動後會自動初始化，不需要手動貼 SQL！)*

---

## 步驟二：在 Vercel 一鍵部署上線（3 分鐘）

1. 點擊這個專屬直達連結，把你的 GitHub 專案直接匯入 Vercel：
   👉 **[點此一鍵匯入 `heping-christmas-2026` 到 Vercel](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fpraiselordchurch-pixel%2Fheping-christmas-2026)**
   *(若系統提示先登入，請選擇用 GitHub 帳號登入後就會自動帶入 `praiselordchurch-pixel/heping-christmas-2026`)*
2. 在設定畫面往下滑，點開 **「Environment Variables（環境變數）」**，填入以下 **2 組**：

| Name（變數名稱） | Value（填入內容） |
| :--- | :--- |
| `DATABASE_URL` | 貼上剛才從 Neon 複製的 `postgresql://...` 整串連線網址 |
| `ADMIN_PIN` | 設定同工後台密碼（例如 `2026` 或你們好記的 4～8 碼數字） |

3. 點擊大大的 **「Deploy」** 按鈕，等待約 1 分鐘出現煙火畫面就正式上線囉！
4. 點 **「Continue to Dashboard」**，即可看到你們的專屬正式網址（例如 `https://heping-christmas-2026.vercel.app`）。

---

## 步驟三：活動前彩排與校門口實戰小抄

網站上線後，共有 **3 個網址**給不同角色使用（假設你的網址是 `https://你的網址.vercel.app`）：

| 網址路徑 | 給誰用？ | 主要用途 |
| :--- | :--- | :--- |
| `/`（首頁） | **家長手機（印成 QR Code）** | 拍拍立得／可愛角色／手指塗鴉 → 掛吊飾 → 領小禮物兌換券；活動結束後自動變成純看樹回憶牆 |
| `/tree` | **校門口現場平板／大螢幕** | 全螢幕發光聖誕樹（每 3 秒自動同步＋「叮咚」音效）；點右下角「我要掛吊飾」可幫沒手機的小朋友 10 秒上樹 |
| `/admin` | **同工手機／管理用** | 輸入 `ADMIN_PIN` 進入：下載高畫質立牌 QR Code、審核隱藏吊飾、彩排一鍵歸零、**活動結束一鍵鎖定回憶模式** |

### 🏁 活動前一天檢查清單
1. 用電腦打開 `https://你的網址.vercel.app/admin`，輸入 `ADMIN_PIN` 登入。
2. 點 **「下載立牌海報 PNG」**，直接輸出成校門口大型 QR Code 立牌！
3. 用 iPhone、Android 和 LINE 各掃一次彩排測試：
   * 試玩「可愛角色」、「拍照（含隱私不公開開關）」、「手指塗鴉」與「跳過直接掛樹」。
   * 用平板開 `/tree`，點一下右上角 **「🔊 叮咚開」** 啟用音效，確認手機送出後 3 秒內會叮咚發亮。
4. 彩排完成後，在 `/admin` 的「彩排一鍵歸零」框框輸入 **`歸零`** 並按下確認，所有測試資料就會清空，正式開跑從 **第 #1 位和平小天使** 起算！

### 🔒 活動結束後只要按一下
活動圓滿結束時，打開 `/admin` 點一下 **「🔒 活動已結束（純看樹回憶模式）」**：
* 所有家長再掃原本的 QR Code，只會看到美美的聖誕回憶樹，可以點每顆吊飾回味拍立得照片和祝福語。
* 拍照、掛吊飾、同工代操按鈕都會自動隱藏，後端也會同步鎖定不再接受新上傳！
