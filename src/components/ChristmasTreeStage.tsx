/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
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
  paused?: boolean;
  soundOn?: boolean;
  onToggleSound?: () => void;
  onSelectOrnament: (orn: OrnamentRecord) => void;
  onOpenKiosk?: () => void;
  showKioskControls?: boolean;
}

const CAROUSEL_INTERVAL_MS = 5000;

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
  paused = false,
  soundOn = true,
  onToggleSound,
  onSelectOrnament,
  onOpenKiosk,
  showKioskControls = false,
}: Props) {
  const [zoom, setZoom] = useState<ZoomLevel>(1);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [galleryLimit, setGalleryLimit] = useState(24);
  const [autoPlay, setAutoPlay] = useState(true);
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [seenLatestId, setSeenLatestId] = useState<string | null>(null);
  const [timerEpoch, setTimerEpoch] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  // 新吊飾剛掛上時，輪播立即插播展示這位小朋友的卡片並給足完整 5 秒！
  if (latestId && latestId !== seenLatestId) {
    setSeenLatestId(latestId);
    setCursorId(latestId);
    setTimerEpoch((n) => n + 1);
  }

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && stageContainerRef.current) {
        await stageContainerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // 忽略部分行動瀏覽器不支援 Fullscreen API
    }
  }

  function cycleZoom() {
    setZoom((prev) => (prev === 1 ? 1.8 : prev === 1.8 ? 2.6 : 1));
  }

  const isActive = settings.status === "active";
  const count = ornaments.length;

  const newestFirst = useMemo(() => ornaments.slice().reverse(), [ornaments]);
  const newestFirstRef = useRef<OrnamentRecord[]>(newestFirst);
  useEffect(() => {
    newestFirstRef.current = newestFirst;
  }, [newestFirst]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const hasQuery = Boolean(trimmedQuery);
  const hasMultiple = newestFirst.length > 1;
  const isActivelyPlaying = autoPlay && !paused && !hasQuery && hasMultiple;

  // 自動輪播排程（精準 5 秒換下一張；手動切換或插播時依 timerEpoch 重新給足 5 秒）
  useEffect(() => {
    if (!isActivelyPlaying) return;
    const timer = setInterval(() => {
      const list = newestFirstRef.current;
      if (list.length <= 1) return;
      setCursorId((prevId) => {
        const curIdx = list.findIndex((o) => o.id === prevId);
        const nextIdx =
          curIdx < 0 ? 1 % list.length : (curIdx + 1) % list.length;
        return list[nextIdx]?.id ?? null;
      });
    }, CAROUSEL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isActivelyPlaying, timerEpoch]);

  // 依據目前掛載數量與放大倍率，自動調整吊飾尺寸
  const ornamentSizeClass = useMemo(() => {
    const effectiveDensity = count / zoom;
    if (effectiveDensity <= 36) {
      return "w-9 h-9 sm:w-11 sm:h-11 text-lg sm:text-xl border-2";
    }
    if (effectiveDensity <= 105) {
      return "w-6 h-6 sm:w-8 sm:h-8 text-xs sm:text-base border-2";
    }
    if (effectiveDensity <= 210) {
      return "w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-xs border";
    }
    return "w-3.5 h-3.5 sm:w-4 sm:h-4 text-[8px] sm:text-[10px] border";
  }, [count, zoom]);

  const showPhotoDot = count / zoom <= 100;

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

  // 目前輪播主卡片與後續預覽卡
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
    const previewCount = Math.min(2, carouselPool.length - 1);
    const items: OrnamentRecord[] = [];
    for (let i = 1; i <= previewCount; i++) {
      items.push(carouselPool[(activeCarouselIndex + i) % carouselPool.length]);
    }
    return items;
  }, [carouselPool, activeCarouselIndex]);

  // 背景預載接下來 3 張拍立得圖片，切換時零延遲、不閃白也不會圖文不同步！
  useEffect(() => {
    if (carouselPool.length <= 1 || activeCarouselIndex < 0) return;
    const preloadCount = Math.min(3, carouselPool.length - 1);
    for (let i = 1; i <= preloadCount; i++) {
      const target =
        carouselPool[(activeCarouselIndex + i) % carouselPool.length];
      if (target?.photo_url) {
        const img = new window.Image();
        img.src = target.photo_url;
      }
    }
  }, [carouselPool, activeCarouselIndex]);

  function jumpToCard(id: string) {
    setCursorId(id);
    setTimerEpoch((n) => n + 1);
  }

  function stepCarousel(delta: number) {
    if (carouselPool.length <= 1 || activeCarouselIndex < 0) return;
    const nextIdx =
      (activeCarouselIndex + delta + carouselPool.length) % carouselPool.length;
    jumpToCard(carouselPool[nextIdx].id);
  }

  const stageWidthPx = zoom === 1 ? undefined : zoom === 1.8 ? 820 : 1200;

  return (
    <div className="space-y-4">
      {/* ==================== SINGLE-SCREEN 100dvh SHOWCASE (NO SCROLL NEEDED!) ==================== */}
      <div
        ref={stageContainerRef}
        className={`relative flex flex-col overflow-hidden bg-gradient-to-b from-slate-950 via-emerald-950 to-slate-900 text-white shadow-xl border border-emerald-800/60 ${
          isFullscreen
            ? "h-screen w-screen rounded-none"
            : "h-[calc(100dvh-1.25rem)] min-h-[580px] rounded-2xl sm:rounded-3xl"
        }`}
      >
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

        {/* 1. Ultra-Compact Top Bar (Single Row, saves vertical space!) */}
        <header className="relative z-20 shrink-0 px-3 sm:px-5 pt-2.5 pb-1.5 flex items-center justify-between gap-2 border-b border-white/10 bg-slate-950/35 backdrop-blur-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg sm:text-xl shrink-0">🎄</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-lg font-extrabold text-amber-50 truncate">
                  {settings.event_title}
                </h1>
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/35 text-[11px] sm:text-xs font-extrabold text-amber-200">
                  ✨ {count} 顆
                </span>
              </div>
              {!isActive && (
                <div className="text-[11px] text-emerald-200/90 truncate">
                  🔒 活動已圓滿結束 · {settings.ended_message}
                </div>
              )}
            </div>
          </div>

          {/* Compact Utility Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                searchOpen || trimmedQuery
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 hover:bg-white/20 text-white border-white/15"
              }`}
              title="搜尋暱稱或編號"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">找吊飾</span>
            </button>

            <button
              type="button"
              onClick={cycleZoom}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                zoom > 1
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 hover:bg-white/20 text-white border-white/15"
              }`}
              title="切換聖誕樹縮放倍率"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold">
                {zoom === 1 ? "1x" : `${zoom}x`}
              </span>
            </button>

            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                title="開關叮咚音效"
              >
                {soundOn ? (
                  <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-300" />
                )}
                <span className="hidden md:inline">
                  {soundOn ? "叮咚" : "靜音"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition cursor-pointer"
              title={isFullscreen ? "離開全螢幕" : "全螢幕展示"}
              aria-label={isFullscreen ? "離開全螢幕" : "全螢幕展示"}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            {isActive && showKioskControls && onOpenKiosk && (
              <button
                type="button"
                onClick={onOpenKiosk}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-95 text-slate-950 text-xs font-extrabold shadow cursor-pointer whitespace-nowrap"
              >
                🎄 掛吊飾
              </button>
            )}
          </div>
        </header>

        {/* Expandable Floating Search Bar (Doesn't occupy height unless clicked!) */}
        {searchOpen && (
          <div className="relative z-20 shrink-0 px-3 sm:px-5 py-2 bg-slate-900/85 border-b border-white/10 flex items-center gap-2">
            <Search className="w-4 h-4 text-amber-300 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setGalleryLimit(24);
              }}
              placeholder="輸入小朋友暱稱、祝福關鍵字或 #編號（樹上會立刻發光標記）..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-emerald-200/70 focus:outline-none"
              autoFocus
            />
            {matchedIdSet && (
              <span className="text-xs font-bold text-amber-300 shrink-0">
                找到 {matchedIdSet.size} 顆
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchOpen(false);
              }}
              className="p-1 rounded-full hover:bg-white/10 text-emerald-200 cursor-pointer"
              aria-label="關閉搜尋"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 2. Main Responsive Body: Portrait = Tree TOP + Carousel BOTTOM | Landscape (lg:) = Tree LEFT + Carousel RIGHT */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col lg:flex-row gap-2 sm:gap-3 p-2 sm:p-3.5">
          {/* TREE PANEL: Uses CSS container-type:size so 10:11 tree ALWAYS fits perfectly without pushing carousel off-screen! */}
          <div
            style={zoom === 1 ? { containerType: "size" } : undefined}
            className={`relative flex-1 min-h-0 flex items-center justify-center ${
              zoom > 1
                ? "overflow-auto cursor-grab active:cursor-grabbing"
                : "overflow-hidden"
            }`}
          >
            <div
              style={
                zoom === 1
                  ? {
                      width: "min(100cqw, calc(100cqh * 10 / 11))",
                      height: "min(100cqh, calc(100cqw * 11 / 10))",
                    }
                  : {
                      width: `${stageWidthPx}px`,
                      aspectRatio: "10 / 11",
                    }
              }
              className="relative select-none shrink-0"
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
                      jumpToCard(o.id);
                      onSelectOrnament(o);
                    }}
                    style={{
                      left: `${slot.x}%`,
                      top: `${slot.y}%`,
                      backgroundColor: meta.bg,
                      borderColor: meta.ring,
                    }}
                    className={`ornament-btn rounded-full flex items-center justify-center cursor-pointer leading-none transition-all duration-300 ${ornamentSizeClass} ${
                      isMatched
                        ? "z-40 scale-150 ring-4 ring-amber-300 shadow-[0_0_28px_rgba(253,224,71,1)] animate-pulse"
                        : isCarouselSpotlight
                          ? "z-30 scale-125 ring-4 ring-amber-300 shadow-[0_0_26px_rgba(253,224,71,0.95)]"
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

          {/* 3. IN-VIEWPORT SPOTLIGHT CAROUSEL DOCK (Always visible on Portrait BOTTOM & Landscape RIGHT!) */}
          <aside
            aria-label="現場拍立得與祝福卡片輪播"
            className="shrink-0 lg:w-[370px] xl:w-[410px] lg:h-full flex flex-col justify-center"
          >
            <div className="bg-white/95 text-slate-900 rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-2xl border-2 border-amber-300/80 flex flex-col gap-2.5 lg:h-full lg:max-h-[680px]">
              {/* Dock Top Controls */}
              <div className="space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold shrink-0">
                      <Sparkles className="w-3 h-3" />
                      {isActivelyPlaying ? "5 秒自動輪播" : "精選卡片"}
                    </span>
                    {carouselPool.length > 0 && (
                      <span className="text-[11px] font-bold text-slate-500">
                        {activeCarouselIndex + 1} / {carouselPool.length}
                      </span>
                    )}
                  </div>

                  {carouselPool.length > 1 && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => stepCarousel(-1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        aria-label="上一張"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlay((p) => !p);
                          setTimerEpoch((n) => n + 1);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold cursor-pointer"
                      >
                        {autoPlay ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>暫停</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>播放</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => stepCarousel(1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        aria-label="下一張"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Smooth 5-Second Visual Countdown Progress Bar */}
                <div className="h-1 w-full rounded-full bg-slate-200/90 overflow-hidden">
                  {isActivelyPlaying && activeCarouselItem ? (
                    <div
                      key={`${activeCarouselItem.id}-${timerEpoch}`}
                      className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 carousel-progress-bar"
                    />
                  ) : (
                    <div className="h-full w-full rounded-full bg-slate-300/60" />
                  )}
                </div>
              </div>

              {/* Active Spotlight Card with Smooth Enter Animation */}
              {activeCarouselItem ? (
                (() => {
                  const meta = getOrnamentMeta(activeCarouselItem.ornament_type);
                  return (
                    <div
                      key={activeCarouselItem.id}
                      onClick={() => onSelectOrnament(activeCarouselItem)}
                      className="carousel-enter flex-1 min-h-0 flex flex-row lg:flex-col items-center gap-3 cursor-pointer group"
                    >
                      {/* Fixed-Aspect Polaroid Frame (Zero layout shift between cards!) */}
                      <div className="shrink-0 h-[136px] sm:h-[168px] lg:h-auto lg:w-52 xl:w-56 aspect-[42/52]">
                        {activeCarouselItem.photo_url ? (
                          <img
                            key={activeCarouselItem.photo_url}
                            src={activeCarouselItem.photo_url}
                            alt={`${activeCarouselItem.nickname} 的聖誕拍立得`}
                            className="w-full h-full rounded-xl shadow-md border border-slate-200 bg-slate-100 object-cover group-hover:scale-[1.02] transition"
                          />
                        ) : (
                          <div className="w-full h-full rounded-2xl p-3 flex flex-col items-center justify-center text-center bg-gradient-to-br from-emerald-800 to-red-800 text-white shadow-md border-4 border-amber-200/80 space-y-1.5">
                            <div className="text-4xl lg:text-5xl">
                              {meta.emoji}
                            </div>
                            <div className="text-[11px] lg:text-xs font-bold text-amber-200 leading-tight">
                              {settings.event_title}
                            </div>
                            <div className="text-[10px] text-white/85">
                              ✨ 聖誕祝福小卡 ✨
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Name + Big Readable Blessing */}
                      <div className="flex-1 min-w-0 w-full space-y-1.5 sm:space-y-2 lg:text-center">
                        <div className="flex items-center lg:justify-center gap-2">
                          <span
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-base sm:text-lg border-2 shrink-0"
                            style={{
                              backgroundColor: meta.bg,
                              borderColor: meta.ring,
                            }}
                          >
                            {meta.emoji}
                          </span>
                          <div className="min-w-0 text-left">
                            <div className="text-sm sm:text-base lg:text-lg font-extrabold text-slate-900 truncate">
                              {activeCarouselItem.nickname}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              #{activeCarouselItem.serial_number} ·{" "}
                              {getCardTypeLabel(activeCarouselItem.card_type)}
                            </div>
                          </div>
                        </div>

                        <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-left">
                          <div className="text-[11px] font-bold text-emerald-700 mb-0.5">
                            💌 聖誕祝福 / Make a Wish
                          </div>
                          <p className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 leading-snug line-clamp-3 break-words">
                            「{activeCarouselItem.wish_text}」
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="py-6 text-center space-y-1.5">
                  <div className="text-3xl">🎁</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-700">
                    等待第一位聖誕小天使登場！
                  </div>
                  <div className="text-xs text-slate-500">
                    掃描立牌 QR Code，你的拍立得與祝福就會在這裡輪播展示 ✨
                  </div>
                </div>
              )}

              {/* Up-Next Mini Previews (Shown on Landscape large displays where vertical height is abundant) */}
              {upcomingItems.length > 0 && (
                <div className="hidden lg:block pt-2 border-t border-slate-200/80 space-y-1.5 shrink-0">
                  <div className="text-[11px] font-bold text-slate-400">
                    即將輪播
                  </div>
                  {upcomingItems.map((item) => {
                    const m = getOrnamentMeta(item.ornament_type);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToCard(item.id)}
                        className="w-full text-left p-1.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 transition flex items-center gap-2 cursor-pointer"
                      >
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.nickname}
                            className="w-8 h-10 object-cover rounded-md border border-slate-200 shrink-0 bg-white"
                          />
                        ) : (
                          <div
                            className="w-8 h-10 rounded-md flex items-center justify-center text-base shrink-0"
                            style={{ backgroundColor: m.bg }}
                          >
                            {m.emoji}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-800 truncate">
                            #{item.serial_number} {m.emoji} {item.nickname}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {item.wish_text}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Quick Link to Photo Booth when Active (Only on wide/non-fullscreen when controls shown) */}
              {isActive && showKioskControls && !isFullscreen && (
                <div className="hidden lg:flex gap-2 pt-1 shrink-0">
                  <Link
                    href="/"
                    className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold text-center transition"
                  >
                    📸 去拍拍立得
                  </Link>
                  {onOpenKiosk && (
                    <button
                      type="button"
                      onClick={onOpenKiosk}
                      className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold shadow cursor-pointer"
                    >
                      🎄 免手機代操
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* ==================== SCROLLABLE FULL GALLERY BELOW THE FOLD (FOR SELF-BROWSING) ==================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-sm text-slate-800">
            ✨ {matchedIdSet ? "搜尋結果" : "所有聖誕祝福與拍立得牆"}（往下翻看全部・點卡片看大圖）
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
