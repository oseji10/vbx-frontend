"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2, Save } from "lucide-react";

import { GoalCard, QUARTERS, QuarterKey } from "../../lib/vbx";

// Replaceable images — overwrite the files to swap artwork.
const LOGO_SRC = "/assets/img/vbx-logo.png";
const POWERED_BY_SRC = "/assets/img/powered-by.png";

const BLUE = "#0A4DA2";

type Checkins = GoalCard["quarterlyCheckins"];

function emptyCheckins(): Checkins {
  return QUARTERS.reduce((acc, q) => ({ ...acc, [q.key]: { onTrack: [], note: "" } }), {} as Checkins);
}

export type GoalCardPayload = {
  wordForYear: string | null;
  goals: (string | null)[];
  quarterlyCheckins: Checkins;
  consent: boolean;
  signature: string | null;
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-black tracking-[0.2em] uppercase" style={{ color: BLUE }}>
      {children}
    </h3>
  );
}

function Box({ checked, onClick, label }: { checked: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      aria-label={label}
      className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
        checked ? "border-[#0A4DA2] bg-[#0A4DA2] text-white" : "border-[#0A4DA2]/60 bg-white"
      }`}
    >
      {checked && <Check className="w-4 h-4" strokeWidth={3} />}
    </button>
  );
}

const lineInput =
  "w-full bg-transparent border-0 border-b-2 border-[#c9d3e6] focus:border-[#0A4DA2] focus:ring-0 outline-none px-0 py-1.5 text-gray-900 placeholder-gray-400";

export default function GoalCardForm({
  fullName,
  initial,
  onSave,
}: {
  fullName: string;
  initial: GoalCard | null;
  onSave: (payload: GoalCardPayload) => Promise<GoalCard | null>;
}) {
  const [word, setWord] = useState("");
  const [goals, setGoals] = useState<string[]>(["", "", ""]);
  const [checkins, setCheckins] = useState<Checkins>(emptyCheckins());
  const [consent, setConsent] = useState(false);
  const [signature, setSignature] = useState("");
  const [signedOn, setSignedOn] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!initial) return;
    setWord(initial.wordForYear || "");
    setGoals([0, 1, 2].map((i) => initial.goals?.[i] || ""));
    setCheckins({ ...emptyCheckins(), ...(initial.quarterlyCheckins || {}) });
    setConsent(!!initial.consent);
    setSignature(initial.signature || "");
    setSignedOn(initial.signedOn);
    setSavedAt(initial.updatedAt || null);
    setDirty(false);
  }, [initial]);

  function touch() {
    setDirty(true);
  }

  function toggleOnTrack(q: QuarterKey, n: number) {
    setCheckins((prev) => {
      const current = prev[q].onTrack;
      const onTrack = current.includes(n) ? current.filter((x) => x !== n) : [...current, n].sort();
      return { ...prev, [q]: { ...prev[q], onTrack } };
    });
    touch();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await onSave({
        wordForYear: word.trim() || null,
        goals: goals.map((g) => g.trim() || null),
        quarterlyCheckins: checkins,
        consent,
        signature: signature.trim() || null,
      });
      if (result) {
        setSignedOn(result.signedOn);
        setSavedAt(result.updatedAt || new Date().toISOString());
        setDirty(false);
      }
    } finally {
      setSaving(false);
    }
  }

  const displayDate = signedOn
    ? new Date(signedOn).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : consent
    ? "Set when you save"
    : "";

  return (
    <form onSubmit={save} className="rounded-2xl overflow-hidden bg-white shadow-xl border border-gray-100">
      {/* Header */}
      <div className="relative px-6 sm:px-10 py-6 text-white flex items-center justify-between gap-4" style={{ backgroundColor: BLUE }}>
        <div>
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.3em] uppercase text-white/80">
            The Vision Board Experience · VBX 2027
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">My 2027 Goal Card</h2>
        </div>
        <span className="bg-white rounded-xl p-1.5 shrink-0">
          <img src={LOGO_SRC} alt="VBX" className="w-12 h-12 sm:w-14 sm:h-14 object-contain" />
        </span>
      </div>

      <div className="px-6 sm:px-10 py-7 space-y-8">
        {/* Name + word */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-5">
          <label className="sm:col-span-3 flex items-end gap-3">
            <span className="text-sm font-semibold text-gray-900 shrink-0 pb-2">Name</span>
            <input className={`${lineInput} text-gray-600`} value={fullName} readOnly />
          </label>
          <label className="sm:col-span-2 flex items-end gap-3">
            <span className="text-sm font-semibold text-gray-900 shrink-0 pb-2">My word for 2027</span>
            <input
              className={lineInput}
              maxLength={60}
              placeholder="e.g. Focus"
              value={word}
              onChange={(e) => {
                setWord(e.target.value);
                touch();
              }}
            />
          </label>
        </div>

        {/* Goals */}
        <div>
          <SectionTitle>My top 3 goals</SectionTitle>
          <div className="mt-3 border-t border-gray-200 divide-y divide-gray-200">
            {goals.map((g, i) => (
              <div key={i} className="flex gap-4 sm:gap-6 py-5">
                <span
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white text-xl font-black flex items-center justify-center shrink-0"
                  style={{ backgroundColor: BLUE }}
                >
                  {i + 1}
                </span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={g}
                  placeholder={i === 0 ? "Write a goal you want to achieve in 2027..." : ""}
                  onChange={(e) => {
                    const next = [...goals];
                    next[i] = e.target.value;
                    setGoals(next);
                    touch();
                  }}
                  className="flex-1 resize-none bg-transparent border-0 focus:ring-0 outline-none text-gray-900 placeholder-gray-400 leading-[2.25rem] pt-1"
                  style={{
                    backgroundImage: "linear-gradient(transparent calc(2.25rem - 2px), #c9d3e6 calc(2.25rem - 2px), #c9d3e6 2.25rem)",
                    backgroundSize: "100% 2.25rem",
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Quarterly check-in */}
        <div>
          <SectionTitle>Quarterly check-in</SectionTitle>
          <p className="text-xs text-gray-500 mt-1">Come back each quarter and tick the goals that are on track.</p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {QUARTERS.map((q) => (
              <div key={q.key} className="rounded-xl border-2 border-gray-200 p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-black" style={{ color: BLUE }}>
                    {q.key}
                  </span>
                  <span className="text-xs text-gray-500">{q.months}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900 mt-2">Goals on track</p>
                <div className="mt-2 flex items-center gap-3">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                      <Box
                        checked={checkins[q.key].onTrack.includes(n)}
                        onClick={() => toggleOnTrack(q.key, n)}
                        label={`${q.key}: goal ${n} on track`}
                      />
                      {n}
                    </span>
                  ))}
                </div>
                <input
                  className={`${lineInput} mt-3 text-sm`}
                  maxLength={500}
                  placeholder="Note"
                  value={checkins[q.key].note}
                  onChange={(e) => {
                    setCheckins((prev) => ({ ...prev, [q.key]: { ...prev[q.key], note: e.target.value } }));
                    touch();
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Consent */}
        <div className="rounded-xl bg-[#eef2f9] p-5 sm:p-6">
          <SectionTitle>Consent</SectionTitle>
          <label className="mt-3 flex items-start gap-3 cursor-pointer">
            <Box
              checked={consent}
              onClick={() => {
                setConsent(!consent);
                touch();
              }}
              label="I consent and commit"
            />
            <span className="text-sm font-semibold text-gray-900 leading-6">
              I consent to sharing this information with the VBX 2027 team, and I commit to working on these goals.
            </span>
          </label>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-5 gap-5">
            <label className="sm:col-span-3 flex items-end gap-3">
              <span className="text-sm font-semibold text-gray-900 shrink-0 pb-2">Signature</span>
              <input
                className={`${lineInput} italic`}
                placeholder="Type your full name"
                value={signature}
                onChange={(e) => {
                  setSignature(e.target.value);
                  touch();
                }}
              />
            </label>
            <label className="sm:col-span-2 flex items-end gap-3">
              <span className="text-sm font-semibold text-gray-900 shrink-0 pb-2">Date</span>
              <input className={`${lineInput} text-gray-600`} value={displayDate} readOnly />
            </label>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-gray-500">
            {dirty
              ? "You have unsaved changes."
              : savedAt
              ? `Last saved ${new Date(savedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`
              : "Not saved yet."}
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl text-white font-bold hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: BLUE }}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save my goal card"}
          </button>
        </div>
      </div>

      <div className="bg-[#0B1F44] px-6 sm:px-10 py-3 flex items-center justify-end gap-3 text-sm text-white/80">
        <span>Powered by</span>
        <span className="bg-white rounded-md px-2 py-1">
          <img src={POWERED_BY_SRC} alt="Elohim's Arrow Ministries" className="h-6 w-auto object-contain" />
        </span>
      </div>
    </form>
  );
}
