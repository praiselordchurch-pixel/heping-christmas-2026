/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from "lucide-react";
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

function getCardTypeLabel(cardType: OrnamentRecord["card_type"]) {
  if (cardType === "photo") return "真人拍立得";
  if (cardType === "doodle") return "手繪塗鴉拍立得";
  if (cardType === "character") return "可愛角色拍立得";
  return "溫馨純祝福卡";
}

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
  const [autoPlay, setAutoPlay] = useState(true);
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [seenLatestId, setSeenLatestId] = useState<string | null>(null);

  // 新吊飾剛掛上時，輪播立即插播展示這位小朋友的卡片！
  if (latestId && latestId !== seenLatestId) {
    setSeenLatestId(latestId);
    setCursorId(latestId);
  }

  const isActive = settings.status === "active";
  const count = ornaments.length;

  // 最新在前的輪播清單
  const newestFirst = useMemo(() => ornaments.slice().reverse(), [ornaments]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // 自動輪播排程（每 4.5 秒切換下一張）
  useEffect(() => {
    if (!autoPlay || trimmedQuery || newestFirst.length <= 1) return;
    const timer = setInterval(() => {
      setCursorId((prevId) => {
        const curIdx = newestFirst.findIndex((o) => o.id === prevId);
        const nextIdx =
          curIdx < 0 ? 1 % newestFirst.length : (curIdx + 1) % newestFirst.length;
        return newestFirst[nextIdx]?.id ?? null;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, trimmedQuery, newestFirst]);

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
    if (!matchedIdSet) return newestFirst;
    return newestFirst.filter((o) => matchedIdSet.has(o.id));
  }, [newestFirst, matchedIdSet]);

  const visibleGallery = galleryList.slice(0, galleryLimit);

  // 目前輪播主卡片與後續 3 張預覽卡
  const carouselPool = matchedIdSet ? galleryList : newestFirst;
  const activeCarouselIndex = useMemo(() => {
    if (carouselPool.length === 0) return -1;
    const found = carouselPool.findIndex((o) => o.id === cursorId);
    return found >= 0 ? found : 0;
  }, [carouselPool, cursorId]);

  const activeCarouselItem =
    activeCarouselIndex >= 0 ? carouselPool[activeCarouselIndex] : null;

  const upcomingItems = useMemo(() => {
    if (carouselPool.length <= 1 || activeCarouselIndex < 0) return [];
    const previewCount = Math.min(3, carouselPool.length - 1);
    const items: OrnamentRecord[] = [];
    for (let i = 1; i <= previewCount; i++) {
      items.push(carouselPool[(activeCarouselIndex + i) % carouselPool.length]);
    }
    return items;
  }, [carouselPool, activeCarouselIndex]);

  function stepCarousel(delta: number) {
    if (carouselPool.length <= 1 || activeCarouselIndex < 0) return;
    const nextIdx =
      (activeCarouselIndex + delta + carouselPool.length) % carouselPool.length;
    setCursorId(carouselPool[nextIdx].id);
  }

  // 放大後樹體寬度放大，讓家長用手機滑動即可精準點到 300 顆中的任一顆
  const stageWidthPx = zoom === 1 ? undefined : zoom === 1.8 ? 920 : 1320;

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
              : "✨ 樹上金色光環會與下方拍立得卡片同步輪播，也可以直接點擊吊飾看大圖！"}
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

              {/* Expanded lush canopy matching 322+ slot geometry */}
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

            {/* ALL Ornaments Overlay (322+ capacity!) */}
            {ornaments.map((o, idx) => {
              const slot = getTreeSlot(idx);
              const meta = getOrnamentMeta(o.ornament_type);
              const isNew = o.id === latestId;
              const isMatched = matchedIdSet ? matchedIdSet.has(o.id) : false;
              const isDimmed = matchedIdSet !== null && !isMatched;
              const isCarouselSpotlight =
                !matchedIdSet && activeCarouselItem?.id === o.id;

              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setCursorId(o.id);
                    onSelectOrnament(o);
                  }}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    backgroundColor: meta.bg,
                    borderColor: meta.ring,
                  }}
                  className={`ornament-btn rounded-full flex items-center justify-center cursor-pointer leading-none ${ornamentSizeClass} ${
                    isMatched
                      ? "z-40 scale-150 ring-4 ring-amber-300 shadow-[0_0_28px_rgba(253,224,71,1)] animate-pulse"
                      : isCarouselSpotlight
                        ? "z-30 scale-135 ring-4 ring-amber-300 shadow-[0_0_26px_rgba(253,224,71,0.95)]"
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
              ? "💡 大螢幕純展示模式免點擊！下方會自動輪播每一張拍立得與祝福卡"
              : "✨ 活動已圓滿結束，下方將持續自動輪播今年最溫暖的每一份祝福"}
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

      {/* ==================== AUTO-PLAYING SPOTLIGHT CAROUSEL ==================== */}
      {activeCarouselItem && (
        <section
          aria-label="現場拍立得與祝福卡片輪播"
          className="bg-white border-2 border-amber-200/90 rounded-3xl p-4 sm:p-5 shadow-md space-y-3.5"
        >
          {/* Carousel Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                {autoPlay && !trimmedQuery ? "自動輪播展示中" : "輪播展示"}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                第 {activeCarouselIndex + 1} / {carouselPool.length} 則
              </span>
            </div>

            {carouselPool.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepCarousel(-1)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                  aria-label="上一張卡片"
                  title="上一張"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition cursor-pointer"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>暫停輪播</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>繼續輪播</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stepCarousel(1)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                  aria-label="下一張卡片"
                  title="下一張"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Spotlight Card + Upcoming Strip */}
          <div className="grid md:grid-cols-12 gap-4 items-center">
            {/* Active Spotlight Card (Readable from 2-3m away on display screens!) */}
            {(() => {
              const meta = getOrnamentMeta(activeCarouselItem.ornament_type);
              return (
                <div
                  onClick={() => onSelectOrnament(activeCarouselItem)}
                  className={`${
                    upcomingItems.length > 0 ? "md:col-span-7" : "md:col-span-12"
                  } flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/70 border border-emerald-100 cursor-pointer hover:border-emerald-300 transition`}
                >
                  {/* Large Polaroid / Blessing Card */}
                  <div className="shrink-0">
                    {activeCarouselItem.photo_url ? (
                      <img
                        src={activeCarouselItem.photo_url}
                        alt={`${activeCarouselItem.nickname} 的聖誕拍立得`}
                        className="w-40 sm:w-44 rounded-xl shadow-lg border border-slate-200 bg-white"
                      />
                    ) : (
                      <div className="w-40 sm:w-44 aspect-[42/52] rounded-2xl p-4 flex flex-col items-center justify-center text-center bg-gradient-to-br from-emerald-800 to-red-800 text-white shadow-lg border-4 border-amber-200/80 space-y-2">
                        <div className="text-5xl">{meta.emoji}</div>
                        <div className="text-xs font-bold text-amber-200 leading-snug">
                          {settings.event_title}
                        </div>
                        <div className="text-[11px] text-white/85">
                          ✨ 聖誕祝福小卡 ✨
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Large Readable Info & Wish */}
                  <div className="flex-1 min-w-0 w-full space-y-2.5 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xl border-2 shrink-0"
                        style={{
                          backgroundColor: meta.bg,
                          borderColor: meta.ring,
                        }}
                      >
                        {meta.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="text-base sm:text-xl font-extrabold text-slate-900 truncate">
                          {activeCarouselItem.nickname}
                        </div>
                        <div className="text-xs text-slate-500">
                          第 {activeCarouselItem.serial_number} 位和平小天使 ·{" "}
                          {getCardTypeLabel(activeCarouselItem.card_type)}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-emerald-200/80 shadow-xs">
                      <div className="text-xs font-bold text-emerald-700 mb-1">
                        💌 聖誕祝福 / Make a Wish
                      </div>
                      <p className="text-base sm:text-lg font-bold text-slate-800 leading-relaxed break-words">
                        「{activeCarouselItem.wish_text}」
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Up-Next Mini Preview Strip */}
            {upcomingItems.length > 0 && (
              <div className="md:col-span-5 space-y-2">
                <div className="text-xs font-bold text-slate-500 px-1">
                  即將輪播（點選可直接查看）
                </div>
                <div className="space-y-2">
                  {upcomingItems.map((item) => {
                    const m = getOrnamentMeta(item.ornament_type);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCursorId(item.id)}
                        className="w-full text-left p-2 rounded-xl bg-slate-50 hover:bg-amber-50/70 border border-slate-200 hover:border-amber-300 transition flex items-center gap-2.5 cursor-pointer"
                      >
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.nickname}
                            className="w-10 h-12 object-cover rounded-lg border border-slate-200 shrink-0 bg-white"
                          />
                        ) : (
                          <div
                            className="w-10 h-12 rounded-lg flex items-center justify-center text-xl shrink-0"
                            style={{ backgroundColor: m.bg }}
                          >
                            {m.emoji}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-800 truncate">
                            #{item.serial_number} {m.emoji} {item.nickname}
                          </div>
                          <div className="text-xs text-slate-500 truncate mt-0.5">
                            {item.wish_text}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full Blessings Gallery below carousel (paginated for smooth 300+ performance) */}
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
                    onClick={() => {
                      setCursorId(o.id);
                      onSelectOrnament(o);
                    }}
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
