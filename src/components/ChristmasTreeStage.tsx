/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { Volume2, VolumeX } from "lucide-react";
import {
  TREE_SLOTS,
  getOrnamentMeta,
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
  const isActive = settings.status === "active";

  // Show the newest 32 ornaments directly on the tree branches so the tree stays crisp and clickable;
  // all ornaments remain browsable in the full gallery strip right below!
  const treeOrnaments = ornaments.slice(-TREE_SLOTS.length);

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

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-amber-200">
              ✨ 已點亮{" "}
              <span className="text-base text-white">{ornaments.length}</span>{" "}
              顆祝福
            </div>
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition"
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

        <p className="relative z-10 text-center text-xs text-emerald-200/90 px-4">
          👆 點擊樹上任一顆發光吊飾，就能打開小朋友的「拍立得賀卡與祝福語」！
        </p>

        {/* Pine Tree Interactive Canvas */}
        <div className="relative z-10 w-full max-w-[490px] mx-auto aspect-[10/11] my-2 select-none">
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
              cy="415"
              rx="170"
              ry="22"
              fill="rgba(255,255,255,0.14)"
            />
            <rect x="176" y="362" width="48" height="52" rx="8" fill="#78350f" />

            <polygon points="200,56 128,158 272,158" fill="url(#treeGradMain)" />
            <polygon
              points="200,115 100,248 300,248"
              fill="url(#treeGradMain)"
            />
            <polygon
              points="200,185 68,368 332,368"
              fill="url(#treeGradMain)"
            />

            {/* Garland arcs */}
            <path
              d="M148 145 Q200 168 252 145"
              stroke="#fde047"
              strokeWidth="2.5"
              fill="none"
              strokeDasharray="6 8"
              opacity="0.7"
            />
            <path
              d="M118 228 Q200 258 282 228"
              stroke="#fca5a5"
              strokeWidth="2.5"
              fill="none"
              strokeDasharray="6 8"
              opacity="0.7"
            />
            <path
              d="M90 322 Q200 356 310 322"
              stroke="#fde047"
              strokeWidth="2.5"
              fill="none"
              strokeDasharray="6 8"
              opacity="0.7"
            />

            {/* Fairy Lights */}
            <circle
              cx="170"
              cy="128"
              r="4"
              fill="#fef08a"
              className="fairy-light"
              style={{ animationDuration: "2.1s" }}
            />
            <circle
              cx="232"
              cy="136"
              r="4"
              fill="#fca5a5"
              className="fairy-light"
              style={{ animationDuration: "2.7s" }}
            />
            <circle
              cx="145"
              cy="212"
              r="4"
              fill="#93c5fd"
              className="fairy-light"
              style={{ animationDuration: "1.9s" }}
            />
            <circle
              cx="255"
              cy="218"
              r="4"
              fill="#fef08a"
              className="fairy-light"
              style={{ animationDuration: "2.4s" }}
            />
            <circle
              cx="115"
              cy="306"
              r="4"
              fill="#fca5a5"
              className="fairy-light"
              style={{ animationDuration: "2.2s" }}
            />
            <circle
              cx="285"
              cy="312"
              r="4"
              fill="#fef08a"
              className="fairy-light"
              style={{ animationDuration: "2.8s" }}
            />
            <circle
              cx="200"
              cy="288"
              r="4"
              fill="#bbf7d0"
              className="fairy-light"
              style={{ animationDuration: "2.0s" }}
            />

            {/* Glowing Star Topper */}
            <circle cx="200" cy="46" r="34" fill="url(#starGlowMain)" />
            <text x="200" y="56" textAnchor="middle" fontSize="38">
              🌟
            </text>
          </svg>

          {/* Hanging Ornaments */}
          {treeOrnaments.map((o, idx) => {
            const slot = TREE_SLOTS[idx % TREE_SLOTS.length];
            const meta = getOrnamentMeta(o.ornament_type);
            const isNew = o.id === latestId;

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
                className={`ornament-btn ${
                  isNew
                    ? "ornament-new ring-4 ring-amber-300 shadow-[0_0_24px_rgba(253,224,71,0.95)]"
                    : "ornament-swing shadow-lg"
                } w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center text-xl sm:text-2xl cursor-pointer`}
                title={`${o.nickname}：${o.wish_text}`}
              >
                <span>{meta.emoji}</span>
                {o.photo_url && (
                  <span
                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center shadow"
                    title="內含拍立得卡片"
                  >
                    🖼️
                  </span>
                )}
              </button>
            );
          })}

          {ornaments.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
              <div className="bg-black/55 backdrop-blur-sm px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-100 border border-white/15 text-center">
                🎄 聖誕樹正等著第一顆發光吊飾！
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Row (Kiosk Button ONLY when active!) */}
        <div className="relative z-20 px-4 sm:px-6 pb-5 pt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-emerald-200/80">
            {isActive
              ? "💡 有 🖼️ 圖示代表內含拍立得／角色／塗鴉卡片"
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

      {/* Full Blessings Gallery below tree */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-800">
            ✨ 所有聖誕祝福與拍立得牆（點卡片看大圖）
          </h2>
          <span className="text-xs text-slate-500">共 {ornaments.length} 則</span>
        </div>

        {ornaments.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-6">
            目前還沒有吊飾，掃描 QR Code 成為第 1 位點亮聖誕樹的小天使吧！
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {ornaments
              .slice()
              .reverse()
              .map((o) => {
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
                        {meta.emoji} {o.nickname}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {o.wish_text}
                      </div>
                    </div>
                  </button>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
