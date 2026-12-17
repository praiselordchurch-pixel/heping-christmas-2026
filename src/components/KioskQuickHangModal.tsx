"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { renderPolaroidDataUrl } from "@/lib/polaroid-canvas";
import {
  CHARACTERS,
  ORNAMENT_TYPES,
  PRESET_WISHES,
  type OrnamentRecord,
  type OrnamentType,
} from "@/lib/types";

interface Props {
  open: boolean;
  eventTitle: string;
  onClose: () => void;
  onCreated: (orn: OrnamentRecord) => void;
}

export function KioskQuickHangModal({
  open,
  eventTitle,
  onClose,
  onCreated,
}: Props) {
  const [ornamentType, setOrnamentType] = useState<OrnamentType>("gift");
  const [charChoice, setCharChoice] = useState<string>("reindeer"); // character id or "none"
  const [nickname, setNickname] = useState("");
  const [wishText, setWishText] = useState(PRESET_WISHES[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      let imageDataUrl: string | null = null;
      let cardType: "character" | "blessing" = "blessing";

      if (charChoice !== "none") {
        cardType = "character";
        imageDataUrl = renderPolaroidDataUrl(
          {
            mode: "character",
            charId: charChoice,
            photoImg: null,
            doodleStrokes: [],
            frameStyle: "classic",
            caption: "Merry Christmas 🎄",
            stickers: [
              {
                id: "wish",
                text: "✨Make a Wish✨",
                x: 210,
                y: 74,
                size: 50,
                isBadge: true,
              },
            ],
            eventTitle,
          },
          "image/jpeg",
          0.78
        );
      }

      const res = await fetch("/api/ornaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ornamentType,
          nickname: nickname.trim() || "和平小天使",
          wishText: wishText.trim() || PRESET_WISHES[0],
          cardType,
          source: "kiosk",
          isRedeemed: true, // 同工現場直接發放小禮物
          imageDataUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "送出失敗，請再試一次。");
        return;
      }

      setNickname("");
      setWishText(PRESET_WISHES[0]);
      onCreated(data.ornament);
      onClose();
    } catch {
      setError("網路連線不穩，請再按一次送出。");
    } finally {
      setSubmitting(false);
    }
  }

  const charOptions = [
    ...CHARACTERS.slice(0, 3),
    { id: "none", emoji: "💌", name: "純祝福" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 border border-slate-200 rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          aria-label="關閉"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <div className="text-xs font-bold text-emerald-700">
            📟 同工平板免手機快速模式
          </div>
          <h3 className="text-lg font-extrabold">幫小朋友掛一顆發光吊飾！</h3>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-slate-700">1. 挑一顆吊飾</div>
          <div className="grid grid-cols-5 gap-2">
            {ORNAMENT_TYPES.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setOrnamentType(o.id)}
                className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                  ornamentType === o.id
                    ? "border-emerald-600 bg-emerald-50 scale-105"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="text-2xl">{o.emoji}</div>
                <div className="text-[11px] font-semibold mt-0.5">
                  {o.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-slate-700">
            2. 配一張可愛聖誕角色卡（免拍照，也可選純祝福）
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {charOptions.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCharChoice(c.id)}
                className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                  charChoice === c.id
                    ? "border-red-600 bg-red-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="text-xl">{c.emoji}</div>
                <div className="text-[11px] font-semibold mt-0.5">{c.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            3. 小朋友暱稱（選填）
          </label>
          <input
            type="text"
            maxLength={14}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="例如：一年三班 小花（留空為和平小天使）"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            4. 點一句祝福語（或輸入小願望）
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_WISHES.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWishText(w)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:border-emerald-400 border border-slate-200 text-xs font-medium transition cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>
          <input
            type="text"
            maxLength={60}
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            placeholder="點上方按鈕或輸入願望..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-emerald-600 hover:opacity-95 disabled:opacity-60 text-white text-sm font-bold shadow-md transition cursor-pointer"
        >
          {submitting ? "掛上聖誕樹中..." : "✨ 叮咚！馬上掛上聖誕樹"}
        </button>
      </div>
    </div>
  );
}
