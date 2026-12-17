/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Volume2, VolumeX, X, ZoomIn } from "lucide-react";
import {
  getOrnamentMeta,
  getTreeSlot,
  type EventSettings,
  type OrnamentRecord,
} from "@/lib/types";

interface Props {
  settings: EventSettings;
  ornaments: OrnamentRecord[];
  latestId?: string | null;
  soundOn?: boolean;
  onToggleSound?: () => void;
  onSelectOrnament: (orn: OrnamentRecord) => void;
  onOpenKiosk?: () => void;
  showKioskControls?: boolean;
}

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: (i * 19 + 5) % 95,
  dur: 6 + (i % 5) * 1.6,
  delay: -(i * 0.7),
  size: 11 + (i % 3) * 4,
}));

type ZoomLevel = 1 | 1.8 | 2.6;

export function ChristmasTreeStage({
  settings,
  ornaments,
  latestId,
  soundOn = true,
  onToggleSound,
  onSelectOrnament,
  onOpenKiosk,
  showKioskControls = false,
}: Props) {
  const [zoom, setZoom] = useState<ZoomLevel>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [galleryLimit, setGalleryLimit] = useState(24);

  const isActive = settings.status === "active";
  const count = ornaments.length;

  // 依據目前掛載數量與放大倍率，自動調整吊飾尺寸，確保 1 顆到 360+ 顆都美觀好點
  const ornamentSizeClass = useMemo(() => {
    const effectiveDensity = count / zoom;
    if (effectiveDensity <= 36) {
      return "w-10 h-10 sm:w-12 sm:h-12 text-xl sm:text-2xl border-2";
    }
    if (effectiveDensity <= 105) {
      return "w-7 h-7 sm:w-9 sm:h-9 text-sm sm:text-lg border-2";
    }
    if (effectiveDensity <= 210) {
      return "w-5 h-5 sm:w-7 sm:h-7 text-[11px] sm:text-sm border";
    }
    return "w-4 h-4 sm:w-5 sm:h-5 text-[9px] sm:text-xs border";
  }, [count, zoom]);

  const showPhotoDot = count / zoom <= 110;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedIdSet = useMemo(() => {
    if (!trimmedQuery) return null;
    const cleanNum = trimmedQuery.replace(/^#/, "");
    const set = new Set<string>();
    for (const o of ornaments) {
      if (
        o.nickname.toLowerCase().includes(trimmedQuery) ||
        o.wish_text.toLowerCase().includes(trimmedQuery) ||
        String(o.serial_number) === cleanNum
      ) {
        set.add(o.id);
      }
    }
    return set;
  }, [ornaments, trimmedQuery]);

  const galleryList = useMemo(() => {
    const reversed = ornaments.slice().reverse();
    if (!matchedIdSet) return reversed;
    return reversed.filter((o) => matchedIdSet.has(o.id));
  }, [ornaments, matchedIdSet]);

  const visibleGallery = galleryList.slice(0, galleryLimit);

  // 放大後樹體寬度放大，讓家長用手機滑動即可精準點到 300 顆中的任一顆
  const stageWidthPx =
    zoom === 1 ? undefined : zoom === 1.8 ? 920 : 1320;

  return (
    <div className="space-y-4">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-slate-950 via-emerald-950 to-slate-900 text-white shadow-xl border border-emerald-800/60">
        {/* Animated snowfall */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {SNOWFLAKES.map((f) => (
            <span
              key={f.id}
              className="snowflake"
              style={{
                left: `${f.left}%`,
                fontSize: `${f.size}px`,
                animationDuration: `${f.dur}s`,
                animationDelay: `${f.delay}s`,
              }}
            >
              ❄
            </span>
          ))}
        </div>

        {/* Stage Header */}
        <div className="relative z-10 px-4 sm:px-6 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-amber-300 font-semibold">
              {isActive
                ? "🟢 即時同步點亮中"
                : "🔒 聖誕回憶牆（活動已圓滿結束）"}
            </div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-amber-50">
              {settings.event_title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-amber-200">
              ✨ 已點亮{" "}
              <span className="text-base text-white">{count}</span> 顆祝福
            </div>
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition cursor-pointer"
                title="開關叮咚音效"
              >
                {soundOn ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>叮咚開</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-300" />
                    <span>靜音</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Search & Zoom Toolbar (Essential for 300+ ornaments!) */}
        <div className="relative z-10 px-4 sm:px-6 pb-2 flex flex-wrap items-center justify-between gap-2">
          {/* Find My Ornament Search */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setGalleryLimit(24);
              }}
              placeholder="🔎 找吊飾：輸入暱稱或 #編號..."
              className="w-full pl-8 pr-7 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs text-white placeholder:text-emerald-200/70 focus:outline-none focus:border-amber-300"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-emerald-200 hover:text-white cursor-pointer"
                aria-label="清除搜尋"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Zoom Level Buttons */}
          <div className="inline-flex items-center gap-1 bg-white/10 p-1 rounded-full border border-white/15 text-xs">
            <ZoomIn className="w-3.5 h-3.5 text-amber-300 ml-1.5 mr-0.5" />
            {(
              [
                { val: 1, label: "全景" },
                { val: 1.8, label: "放大 1.8x" },
                { val: 2.6, label: "超大 2.6x" },
              ] as const
            ).map((z) => (
              <button
                key={z.val}
                type="button"
                onClick={() => setZoom(z.val)}
                className={`px-2.5 py-1 rounded-full font-bold transition cursor-pointer ${
                  zoom === z.val
                    ? "bg-amber-400 text-slate-950 shadow-sm"
                    : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-center text-xs text-emerald-200/90 px-4">
          {matchedIdSet
            ? `✨ 找到 ${matchedIdSet.size} 顆符合的吊飾（已在樹上發光標記！）`
            : zoom > 1
              ? "👆 放大模式中：上下左右滑動畫面，輕鬆點擊每一顆吊飾！"
              : "👆 點擊樹上任一顆發光吊飾看拍立得與祝福語（可支援 300+ 顆同時點亮！）"}
        </p>

        {/* Scrollable Container when Zoomed */}
        <div
          className={`relative z-10 w-full my-2 ${
            zoom > 1
              ? "overflow-auto max-h-[70vh] px-3 cursor-grab active:cursor-grabbing"
              : "overflow-hidden"
          }`}
        >
          <div
            style={stageWidthPx ? { width: `${stageWidthPx}px` } : undefined}
            className={`relative mx-auto aspect-[10/11] select-none transition-all duration-300 ${
              zoom === 1 ? "w-full max-w-[680px]" : ""
            }`}
          >
            {/* Full Lush 3-Tier Pine Tree SVG */}
            <svg
              viewBox="0 0 400 440"
              className="w-full h-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
              aria-label="和平實小發光聖誕樹"
            >
              <defs>
                <linearGradient id="treeGradMain" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#047857" />
                  <stop offset="100%" stopColor="#064e3b" />
                </linearGradient>
                <radialGradient id="starGlowMain" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse
                cx="200"
                cy="420"
                rx="178"
                ry="20"
                fill="rgba(255,255,255,0.14)"
              />
              <rect
                x="176"
                y="372"
                width="48"
                height="48"
                rx="8"
                fill="#78350f"
              />

              {/* Expanded lush canopy matching 360+ slot geometry */}
              <polygon
                points="200,52 114,170 286,170"
                fill="url(#treeGradMain)"
              />
              <polygon
                points="200,108 82,262 318,262"
                fill="url(#treeGradMain)"
              />
              <polygon
                points="200,174 44,378 356,378"
                fill="url(#treeGradMain)"
              />

              {/* Warm Garland Arcs */}
              <path
                d="M140 154 Q200 178 260 154"
                stroke="#fde047"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="6 8"
                opacity="0.65"
              />
              <path
                d="M108 242 Q200 272 292 242"
                stroke="#fca5a5"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="6 8"
                opacity="0.65"
              />
              <path
                d="M72 338 Q200 372 328 338"
                stroke="#fde047"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="6 8"
                opacity="0.65"
              />

              {/* Fairy Lights */}
              <circle
                cx="170"
                cy="128"
                r="3.5"
                fill="#fef08a"
                className="fairy-light"
                style={{ animationDuration: "2.1s" }}
              />
              <circle
                cx="232"
                cy="136"
                r="3.5"
                fill="#fca5a5"
                className="fairy-light"
                style={{ animationDuration: "2.7s" }}
              />
              <circle
                cx="135"
                cy="218"
                r="3.5"
                fill="#93c5fd"
                className="fairy-light"
                style={{ animationDuration: "1.9s" }}
              />
              <circle
                cx="265"
                cy="222"
                r="3.5"
                fill="#fef08a"
                className="fairy-light"
                style={{ animationDuration: "2.4s" }}
              />
              <circle
                cx="102"
                cy="318"
                r="3.5"
                fill="#fca5a5"
                className="fairy-light"
                style={{ animationDuration: "2.2s" }}
              />
              <circle
                cx="298"
                cy="322"
                r="3.5"
                fill="#fef08a"
                className="fairy-light"
                style={{ animationDuration: "2.8s" }}
              />
              <circle
                cx="200"
                cy="296"
                r="3.5"
                fill="#bbf7d0"
                className="fairy-light"
                style={{ animationDuration: "2.0s" }}
              />

              {/* Glowing Star Topper */}
              <circle cx="200" cy="44" r="34" fill="url(#starGlowMain)" />
              <text x="200" y="54" textAnchor="middle" fontSize="38">
                🌟
              </text>
            </svg>

            {/* ALL Ornaments Overlay (360+ capacity!) */}
            {ornaments.map((o, idx) => {
              const slot = getTreeSlot(idx);
              const meta = getOrnamentMeta(o.ornament_type);
              const isNew = o.id === latestId;
              const isMatched = matchedIdSet ? matchedIdSet.has(o.id) : false;
              const isDimmed = matchedIdSet !== null && !isMatched;

              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onSelectOrnament(o)}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    backgroundColor: meta.bg,
                    borderColor: meta.ring,
                  }}
                  className={`ornament-btn rounded-full flex items-center justify-center cursor-pointer leading-none ${ornamentSizeClass} ${
                    isMatched
                      ? "z-40 scale-150 ring-4 ring-amber-300 shadow-[0_0_28px_rgba(253,224,71,1)] animate-pulse"
                      : isNew
                        ? "ornament-new z-30 ring-4 ring-amber-300 shadow-[0_0_24px_rgba(253,224,71,0.95)]"
                        : isDimmed
                          ? "opacity-25 scale-90"
                          : count <= 140
                            ? "ornament-swing shadow-md"
                            : "shadow-sm"
                  }`}
                  title={`#${o.serial_number} ${o.nickname}：${o.wish_text}`}
                >
                  <span>{meta.emoji}</span>
                  {showPhotoDot && o.photo_url && (
                    <span
                      className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center shadow"
                      title="內含拍立得卡片"
                    >
                      🖼️
                    </span>
                  )}
                </button>
              );
            })}

            {count === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
                <div className="bg-black/55 backdrop-blur-sm px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-100 border border-white/15 text-center">
                  🎄 聖誕樹正等著第一顆發光吊飾！
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Action Row (Kiosk Button ONLY when active!) */}
        <div className="relative z-20 px-4 sm:px-6 pb-5 pt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-emerald-200/80">
            {isActive
              ? "💡 人多時可點右上角「放大 1.8x / 2.6x」或用搜尋框快速找到自己的吊飾"
              : "✨ 活動已圓滿結束，這棵聖誕樹為大家保留今年最溫暖的回憶"}
          </div>

          {isActive && showKioskControls && (
            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition"
              >
                📸 去拍拍立得
              </Link>
              {onOpenKiosk && (
                <button
                  type="button"
                  onClick={onOpenKiosk}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-95 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg transition cursor-pointer"
                >
                  🎄 我要掛吊飾（免手機平板代操）
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full Blessings Gallery below tree (paginated for smooth 300+ performance) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-sm text-slate-800">
            ✨ {matchedIdSet ? "搜尋結果" : "所有聖誕祝福與拍立得牆"}（點卡片看大圖）
          </h2>
          <span className="text-xs text-slate-500">
            顯示 {visibleGallery.length} / 共 {galleryList.length} 則
          </span>
        </div>

        {visibleGallery.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-6">
            {matchedIdSet
              ? "找不到符合這個暱稱或編號的吊飾，試試看其他關鍵字！"
              : "目前還沒有吊飾，掃描 QR Code 成為第 1 位點亮聖誕樹的小天使吧！"}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {visibleGallery.map((o) => {
                const meta = getOrnamentMeta(o.ornament_type);
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => onSelectOrnament(o)}
                    className="text-left p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-400 border border-slate-200 transition flex items-center gap-2.5 min-w-0 cursor-pointer"
                  >
                    {o.photo_url ? (
                      <img
                        src={o.photo_url}
                        alt={o.nickname}
                        loading="lazy"
                        className="w-11 h-14 object-cover rounded-lg shrink-0 border border-slate-200 bg-white"
                      />
                    ) : (
                      <div
                        className="w-11 h-14 rounded-lg shrink-0 flex items-center justify-center text-2xl"
                        style={{ backgroundColor: meta.bg }}
                      >
                        {meta.emoji}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        #{o.serial_number} {meta.emoji} {o.nickname}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {o.wish_text}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {galleryList.length > visibleGallery.length && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setGalleryLimit((prev) => prev + 36)}
                  className="px-5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition cursor-pointer"
                >
                  載入更多祝福（還有 {galleryList.length - visibleGallery.length} 則）
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
