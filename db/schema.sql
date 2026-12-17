-- ============================================================
-- 和平實小聖誕快閃2026｜Neon PostgreSQL 資料庫結構（參考用）
-- 說明：網站啟動後會自動執行建表，你也可以直接貼到 Neon SQL Editor 執行！
-- ============================================================

-- 1. 活動全域設定表（固定 id = 1）
CREATE TABLE IF NOT EXISTS event_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  event_title TEXT NOT NULL DEFAULT '和平實小聖誕快閃2026',
  ended_message TEXT NOT NULL DEFAULT '感謝和平實小的大小朋友！今年我們一起點亮了每一份溫暖的聖誕祝福 ✨',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO event_settings (id, status, event_title, ended_message)
VALUES (
  1,
  'active',
  '和平實小聖誕快閃2026',
  '感謝和平實小的大小朋友！今年我們一起點亮了每一份溫暖的聖誕祝福 ✨'
)
ON CONFLICT (id) DO NOTHING;

-- 2. 聖誕吊飾與祝福紀錄表
CREATE TABLE IF NOT EXISTS ornaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_number INTEGER GENERATED ALWAYS AS IDENTITY,
  ornament_type TEXT NOT NULL DEFAULT 'star' CHECK (ornament_type IN ('star', 'gingerbread', 'reindeer', 'gift', 'snowman')),
  nickname TEXT NOT NULL DEFAULT '和平小天使',
  wish_text TEXT NOT NULL,
  card_type TEXT NOT NULL DEFAULT 'blessing' CHECK (card_type IN ('photo', 'character', 'doodle', 'blessing')),
  has_photo BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL DEFAULT 'mobile' CHECK (source IN ('mobile', 'kiosk')),
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  is_redeemed BOOLEAN NOT NULL DEFAULT FALSE,
  redeemed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ornaments_visible_created
  ON ornaments (is_visible, created_at ASC);

-- 3. 拍立得圖片獨立儲存表（分開存放讓聖誕樹清單讀取秒速載入，刪除吊飾自動連帶清圖）
CREATE TABLE IF NOT EXISTS ornament_photos (
  ornament_id UUID PRIMARY KEY REFERENCES ornaments(id) ON DELETE CASCADE,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  data_base64 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
