"use client";

import React, { useState } from "react";
import { RotateCcw, Hand } from "lucide-react";

import { CONNECTION_CARDS, ConnectionCard } from "../../lib/vbx";

// Replaceable: overwrite public/assets/img/vbx-logo.png to change the mark on the cards.
const LOGO_SRC = "/assets/img/vbx-logo.png";
const CREAM = "#F7F4EE";

function Rings({ centre }: { centre: "middle" | "corner" }) {
  const cx = centre === "middle" ? 50 : 100;
  const cy = centre === "middle" ? 50 : 0;
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio={centre === "middle" ? "xMidYMid slice" : "none"}
      aria-hidden
    >
      {[22, 32, 44, 58].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="white" strokeOpacity={0.14} strokeWidth={0.35} />
      ))}
    </svg>
  );
}

function Mark({ size = 22 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center bg-white rounded-[4px] shrink-0"
      style={{ width: size, height: size, padding: 2 }}
    >
      <img src={LOGO_SRC} alt="" className="w-full h-full object-contain" />
    </span>
  );
}

function Prompt({ n, text, color }: { n: number; text: string; color: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: color }}
      >
        {n}
      </span>
      <span className="text-[15px] leading-snug font-medium text-gray-900">{text}</span>
    </li>
  );
}

function CardBack({ card }: { card: ConnectionCard }) {
  return (
    <div className="relative h-full min-h-[480px] overflow-hidden rounded-2xl text-white flex flex-col items-center" style={{ backgroundColor: card.color }}>
      <Rings centre="middle" />
      <div className="relative mt-7 flex flex-col items-center gap-3">
        <Mark size={30} />
        <span className="text-[10px] font-bold tracking-[0.25em] uppercase">The Connection Exchange</span>
      </div>
      <div className="relative flex-1 flex items-center justify-center px-6 text-center">
        <h3 className="text-3xl sm:text-[34px] font-extrabold leading-[1.1]">
          {card.title.map((line) => (
            <span key={line} className="block">{line}</span>
          ))}
        </h3>
      </div>
      <div className="relative mb-6 text-[10px] font-bold tracking-[0.25em] uppercase text-white/90">
        VBX 2027 · #VBX2027
      </div>
      <div className="absolute bottom-14 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
        <Hand className="w-3.5 h-3.5" /> Tap to flip
      </div>
    </div>
  );
}

function CardFront({ card }: { card: ConnectionCard }) {
  return (
    <div className="relative h-full min-h-[480px] overflow-hidden rounded-2xl flex flex-col" style={{ backgroundColor: CREAM }}>
      <div className="relative shrink-0 overflow-hidden px-5 pt-4 pb-5 text-white" style={{ backgroundColor: card.color }}>
        <Rings centre="corner" />
        <div className="relative flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-[9px] font-bold tracking-[0.18em] uppercase">
            <Mark size={18} /> The Connection Exchange
          </span>
          <span className="text-[9px] font-bold tracking-[0.18em] whitespace-nowrap">VBX 2027</span>
        </div>
        <h3 className="relative mt-4 text-[26px] font-extrabold leading-[1.1]">
          {card.title.map((line) => (
            <span key={line} className="block">{line}</span>
          ))}
        </h3>
      </div>

      <div className="flex-1 flex flex-col px-5 py-4">
        <p className="text-sm text-gray-600">Say hello and share your name. Then ask:</p>

        <p className="mt-4 text-[9px] font-bold tracking-[0.18em] uppercase" style={{ color: card.color }}>
          With someone holding this card
        </p>
        <ol className="mt-2.5 space-y-3">
          {card.withSameCard.map((q, i) => (
            <Prompt key={q} n={i + 1} text={q} color={card.color} />
          ))}
        </ol>

        <hr className="my-4 border-gray-300" />

        <p className="text-[9px] font-bold tracking-[0.18em] uppercase" style={{ color: card.color }}>
          With someone holding a different card
        </p>
        <ol className="mt-2.5 space-y-3">
          {card.withDifferentCard.map((q, i) => (
            <Prompt key={q} n={i + 1} text={q} color={card.color} />
          ))}
        </ol>

        <div className="mt-auto pt-4">
          <p className="text-sm font-semibold text-gray-900">Before you go, swap contacts.</p>
          <div className="mt-2 flex justify-between text-[9px] font-bold tracking-[0.18em] uppercase" style={{ color: card.color }}>
            <span>See it. Create it. Together.</span>
            <span>#VBX2027</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function FlipCard({ card, flipped, onToggle }: { card: ConnectionCard; flipped: boolean; onToggle: () => void }) {
  const face: React.CSSProperties = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={flipped}
      aria-label={`${card.title.join(" ")} card — ${flipped ? "showing questions, tap to turn over" : "tap to see the questions"}`}
      className="block w-full max-w-[360px] mx-auto text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0A4DA2]/30 rounded-2xl"
      style={{ perspective: "1400px" }}
    >
      <div
        className="grid w-full h-full shadow-xl rounded-2xl transition-transform duration-700"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)",
        }}
      >
        {/* Both faces share one grid cell, so the card is as tall as its taller face. */}
        <div style={{ ...face, gridArea: "1 / 1" }}>
          <CardBack card={card} />
        </div>
        <div style={{ ...face, gridArea: "1 / 1", transform: "rotateY(180deg)" }}>
          <CardFront card={card} />
        </div>
      </div>
    </button>
  );
}

export default function ConnectionCards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const anyFlipped = Object.values(flipped).some(Boolean);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#0A4DA2]">The Connection Exchange</p>
          <h2 className="text-2xl font-bold text-[#0B1F44] mt-1">Meet someone new</h2>
          <p className="text-sm text-gray-600 mt-1 max-w-xl">
            Not sure how to start a conversation? Tap a card to turn it over and use the questions as prompts. Find
            someone holding the same card, or a different one.
          </p>
        </div>
        {anyFlipped && (
          <button
            type="button"
            onClick={() => setFlipped({})}
            className="self-start sm:self-auto inline-flex items-center gap-2 h-10 px-4 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RotateCcw className="w-4 h-4" /> Turn all over
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CONNECTION_CARDS.map((card) => (
          <FlipCard
            key={card.key}
            card={card}
            flipped={!!flipped[card.key]}
            onToggle={() => setFlipped((f) => ({ ...f, [card.key]: !f[card.key] }))}
          />
        ))}
      </div>
    </div>
  );
}
