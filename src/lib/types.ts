export type EventStatus = "active" | "ended";

export type OrnamentType =
  | "star"
  | "gingerbread"
  | "reindeer"
  | "gift"
  | "snowman";

export type CardType = "photo" | "character" | "doodle" | "blessing";

export type FrameStyle = "classic" | "red" | "starry";

export type SourceType = "mobile" | "kiosk";

export interface EventSettings {
  id: number;
  status: EventStatus;
  event_title: string;
  ended_message: string;
  updated_at: string;
}

export interface OrnamentRecord {
  id: string;
  serial_number: number;
  ornament_type: OrnamentType;
  nickname: string;
  wish_text: string;
  card_type: CardType;
  photo_url: string | null;
  photo_path?: string | null;
  source: SourceType;
  is_visible: boolean;
  is_redeemed: boolean;
  redeemed_at: string | null;
  created_at: string;
}

export interface StickerItem {
  id: string;
  text: string;
  x: number;
  y: number;
  size: number;
  isBadge?: boolean;
}

export interface DoodleStroke {
  color: string;
  points: { x: number; y: number }[];
}

export const DEFAULT_EVENT_SETTINGS: EventSettings = {
  id: 1,
  status: "active",
  event_title: "和平實小聖誕快閃2026",
  ended_message:
    "感謝和平實小的大小朋友！今年我們一起點亮了每一份溫暖的聖誕祝福 ✨",
  updated_at: new Date().toISOString(),
};

export const ORNAMENT_TYPES: {
  id: OrnamentType;
  emoji: string;
  label: string;
  bg: string;
  ring: string;
}[] = [
  { id: "star", emoji: "⭐", label: "星星", bg: "#fef08a", ring: "#eab308" },
  {
    id: "gingerbread",
    emoji: "🍪",
    label: "薑餅人",
    bg: "#fed7aa",
    ring: "#ea580c",
  },
  { id: "reindeer", emoji: "🦌", label: "麋鹿", bg: "#fecaca", ring: "#dc2626" },
  { id: "gift", emoji: "🎁", label: "禮物盒", bg: "#bbf7d0", ring: "#16a34a" },
  { id: "snowman", emoji: "⛄", label: "雪人", bg: "#bae6fd", ring: "#0284c7" },
];

export const CHARACTERS: {
  id: string;
  emoji: string;
  name: string;
  bg1: string;
  bg2: string;
  accent: string;
}[] = [
  {
    id: "santa",
    emoji: "🎅",
    name: "聖誕老人",
    bg1: "#991b1b",
    bg2: "#dc2626",
    accent: "#fde047",
  },
  {
    id: "reindeer",
    emoji: "🦌",
    name: "微笑麋鹿",
    bg1: "#065f46",
    bg2: "#059669",
    accent: "#fcd34d",
  },
  {
    id: "snowman",
    emoji: "⛄",
    name: "圍巾雪人",
    bg1: "#1e3a8a",
    bg2: "#0284c7",
    accent: "#e0f2fe",
  },
  {
    id: "ginger",
    emoji: "🍪",
    name: "薑餅人",
    bg1: "#78350f",
    bg2: "#b45309",
    accent: "#fef3c7",
  },
  {
    id: "penguin",
    emoji: "🐧",
    name: "聖誕企鵝",
    bg1: "#312e81",
    bg2: "#4f46e5",
    accent: "#c7d2fe",
  },
  {
    id: "bear",
    emoji: "🐻‍❄️",
    name: "北極熊",
    bg1: "#115e59",
    bg2: "#0d9488",
    accent: "#ccfbf1",
  },
];

export const STICKER_PRESETS: {
  id: string;
  text: string;
  label: string;
  isBadge?: boolean;
}[] = [
  { id: "hat", text: "🎅", label: "聖誕老人" },
  { id: "snow", text: "⛄", label: "雪人" },
  { id: "tree", text: "🎄", label: "聖誕樹" },
  { id: "deer", text: "🦌", label: "麋鹿" },
  { id: "gift", text: "🎁", label: "禮物" },
  { id: "wish", text: "✨Make a Wish✨", label: "Make a Wish", isBadge: true },
  { id: "mask", text: "🕶️", label: "遮臉墨鏡" },
  { id: "flake", text: "❄️", label: "雪花" },
];

export const PRESET_WISHES: string[] = [
  "祝大家聖誕快樂！🎄",
  "希望每天都開開心心！😊",
  "Make a Wish：家人平安健康 ✨",
  "謝謝爸爸媽媽的照顧 ❤️",
  "祝和平實小每個人都幸福 🎁",
];

export const POLAROID_CAPTIONS: string[] = [
  "Merry Christmas 🎄",
  "Make a Wish ✨",
  "平安喜樂 聖誕快樂 ❤️",
];

// Graceful ornament anchor points (% x, % y) across the SVG pine tree
export const TREE_SLOTS: { x: number; y: number }[] = [
  { x: 50, y: 23 },
  { x: 43, y: 32 },
  { x: 57, y: 32 },
  { x: 37, y: 41 },
  { x: 50, y: 40 },
  { x: 63, y: 41 },
  { x: 32, y: 49 },
  { x: 44, y: 48 },
  { x: 56, y: 49 },
  { x: 68, y: 49 },
  { x: 27, y: 58 },
  { x: 39, y: 57 },
  { x: 50, y: 59 },
  { x: 61, y: 57 },
  { x: 73, y: 58 },
  { x: 23, y: 67 },
  { x: 34, y: 66 },
  { x: 45, y: 68 },
  { x: 56, y: 67 },
  { x: 67, y: 66 },
  { x: 77, y: 67 },
  { x: 20, y: 76 },
  { x: 31, y: 76 },
  { x: 42, y: 77 },
  { x: 53, y: 76 },
  { x: 64, y: 77 },
  { x: 75, y: 76 },
  { x: 27, y: 83 },
  { x: 39, y: 84 },
  { x: 51, y: 83 },
  { x: 63, y: 84 },
  { x: 73, y: 83 },
];

export function getOrnamentMeta(type: string) {
  return ORNAMENT_TYPES.find((o) => o.id === type) ?? ORNAMENT_TYPES[0];
}
