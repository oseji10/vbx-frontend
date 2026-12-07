"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, X, Loader2, RefreshCw, Download, Target, CheckCircle2, Clock3, ShieldCheck, StickyNote } from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

import Layout from "../containers/Layout";
import PageTitle from "../components/Typography/PageTitle";
import api from "../../lib/api";
import {
  VBX_ENDPOINTS,
  QUARTERS,
  AdminGoalCard,
  GoalCardsResponse,
  ApiSuccess,
  apiErrorMessage,
} from "../../lib/vbx";

const BLUE = "#0A4DA2";

type View = "submitted" | "pending";

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function Stat({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-[#0A4DA2]/10 text-[#0A4DA2] flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        {sub && <p className="text-xs text-gray-500 dark:text-gray-400">{sub}</p>}
      </div>
    </div>
  );
}

function QuarterChips({ card }: { card: AdminGoalCard }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {QUARTERS.map((q) => {
        const c = card.quarterlyCheckins[q.key];
        const active = c.onTrack.length > 0 || !!c.note;
        return (
          <span
            key={q.key}
            title={c.note ? `${q.key} note: ${c.note}` : undefined}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
              active ? "bg-[#0A4DA2]/10 text-[#0A4DA2]" : "bg-gray-100 dark:bg-gray-700 text-gray-400"
            }`}
          >
            {q.key}
            <span className="font-semibold">{active ? `${c.onTrack.length}/${card.goalsCount || 3}` : "—"}</span>
            {c.note && <StickyNote className="w-3 h-3" />}
          </span>
        );
      })}
    </div>
  );
}

export default function VbxGoalCardsPage() {
  const [data, setData] = useState<GoalCardsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>("submitted");
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<AdminGoalCard | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<ApiSuccess<GoalCardsResponse>>(VBX_ENDPOINTS.goalCards);
      setData(res.data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not load goal cards."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const q = search.trim().toLowerCase();

  const cards = useMemo(() => {
    const list = data?.goalCards ?? [];
    if (!q) return list;
    return list.filter((c) =>
      [c.fullName, c.referenceNumber, c.email, c.phoneNumber, c.wordForYear, ...c.goals]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [data, q]);

  const pending = useMemo(() => {
    const list = data?.pending ?? [];
    if (!q) return list;
    return list.filter((p) =>
      [p.fullName, p.referenceNumber, p.email, p.phoneNumber].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }, [data, q]);

  function exportExcel() {
    if (!data) return;
    const book = XLSX.utils.book_new();

    const submitted = data.goalCards.map((c, i) => {
      const row: Record<string, string | number> = {
        "#": i + 1,
        Reference: c.referenceNumber,
        "Full Name": c.fullName,
        Phone: c.phoneNumber,
        Email: c.email || "",
        "Word for 2027": c.wordForYear || "",
        "Goal 1": c.goals[0] || "",
        "Goal 2": c.goals[1] || "",
        "Goal 3": c.goals[2] || "",
      };
      QUARTERS.forEach((qr) => {
        const ch = c.quarterlyCheckins[qr.key];
        row[`${qr.key} Goals On Track`] = ch.onTrack.join(", ");
        row[`${qr.key} Note`] = ch.note || "";
      });
      row["Consent"] = c.consent ? "Yes" : "No";
      row["Signature"] = c.signature || "";
      row["Signed On"] = c.signedOn || "";
      row["Checked In At Event"] = c.checkedIn ? "Yes" : "No";
      row["Last Updated"] = fmtDate(c.updatedAt);
      return row;
    });
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(submitted), "Goal Cards");

    const notYet = data.pending.map((p, i) => ({
      "#": i + 1,
      Reference: p.referenceNumber,
      "Full Name": p.fullName,
      Phone: p.phoneNumber,
      Email: p.email || "",
      "Checked In At Event": p.checkedIn ? "Yes" : "No",
      Source: p.source === "walk_in" ? "Walk-in" : "Online",
    }));
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(notYet), "Not Yet Submitted");

    XLSX.writeFile(book, `VBX2027-goal-cards-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const stats = data?.stats;
  const tabBtn = (key: View, label: string, count: number) => (
    <button
      type="button"
      onClick={() => setView(key)}
      className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-colors ${
        view === key
          ? "border-[#0A4DA2] bg-[#0A4DA2]/10 text-[#0A4DA2]"
          : "border-transparent text-gray-600 dark:text-gray-400 hover:border-gray-300"
      }`}
    >
      {label} <span className="opacity-70">({count})</span>
    </button>
  );

  return (
    <Layout>
      <div className="mb-2 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <PageTitle>VBX 2027 — Goal Cards</PageTitle>
          <p className="-mt-3 text-sm text-gray-600 dark:text-gray-400">
            Every attendee&apos;s 2027 goals and quarterly check-ins, plus who still needs a nudge.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={exportExcel}
            disabled={!data}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-[#0A4DA2] text-white text-sm font-semibold hover:bg-[#083e84] disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="py-20 text-center text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading goal cards...
        </div>
      ) : data && stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 my-6">
            <Stat
              icon={Target}
              label="Submitted"
              value={stats.submitted}
              sub={`of ${stats.registrations} registered${stats.registrations ? ` · ${Math.round((stats.submitted / stats.registrations) * 100)}%` : ""}`}
            />
            <Stat icon={ShieldCheck} label="Signed & consented" value={stats.withConsent} />
            <Stat icon={Clock3} label="Not yet submitted" value={stats.pending} />
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-5">
              <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">Quarterly check-ins</p>
              <div className="mt-2 grid grid-cols-4 gap-2 text-center">
                {QUARTERS.map((qr) => (
                  <div key={qr.key}>
                    <p className="text-xs font-black" style={{ color: BLUE }}>{qr.key}</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.quarters[qr.key]?.updated ?? 0}</p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">people who updated each quarter</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-5 mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                className="w-full h-12 pl-12 pr-10 rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 outline-none focus:border-[#0A4DA2]"
                placeholder="Search names, references, words or goals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {tabBtn("submitted", "Submitted", cards.length)}
              {tabBtn("pending", "Not yet submitted", pending.length)}
            </div>
          </div>

          {view === "submitted" ? (
            cards.length === 0 ? (
              <p className="py-16 text-center text-gray-500">{q ? "No goal cards match your search." : "No goal cards submitted yet."}</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 mb-20">
                {cards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setViewing(c)}
                    className="text-left rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-[#0A4DA2]/30 transition overflow-hidden flex flex-col"
                  >
                    <div className="px-5 py-4 text-white flex items-start justify-between gap-3" style={{ backgroundColor: BLUE }}>
                      <div className="min-w-0">
                        <p className="font-bold truncate">{c.fullName}</p>
                        <p className="font-mono text-xs text-white/75">{c.referenceNumber}</p>
                      </div>
                      {c.wordForYear && (
                        <span className="shrink-0 rounded-full bg-white text-[#0A4DA2] px-3 py-1 text-xs font-black uppercase tracking-wide">
                          {c.wordForYear}
                        </span>
                      )}
                    </div>
                    <ol className="px-5 py-4 space-y-2.5 flex-1">
                      {c.goals.map((g, i) => (
                        <li key={i} className="flex gap-2.5 text-sm">
                          <span
                            className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                            style={{ backgroundColor: g ? BLUE : "#cbd5e1" }}
                          >
                            {i + 1}
                          </span>
                          <span className={`line-clamp-2 ${g ? "text-gray-800 dark:text-gray-200" : "text-gray-400 italic"}`}>
                            {g || "Not set"}
                          </span>
                        </li>
                      ))}
                    </ol>
                    <div className="px-5 pb-4 space-y-3">
                      <QuarterChips card={c} />
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          {c.consent ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Signed
                            </>
                          ) : (
                            "Not signed"
                          )}
                        </span>
                        <span>Updated {fmtDate(c.updatedAt)}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mb-20">
              <p className="px-5 pt-5 text-sm text-gray-600 dark:text-gray-400">
                These attendees haven&apos;t filled in their goal card yet. They can do it from the <strong>Open My VBX</strong> link
                in their ticket email; use <strong>Resend</strong>{" "}on the Registrations page if they can&apos;t find it.
              </p>
              <div className="overflow-x-auto mt-4">
                <table className="w-full min-w-[700px] text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-y border-gray-100 dark:border-gray-700">
                      <th className="py-3 px-5">Reference</th>
                      <th className="py-3 px-5">Name</th>
                      <th className="py-3 px-5">Phone</th>
                      <th className="py-3 px-5">Email</th>
                      <th className="py-3 px-5">At event</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-gray-500">
                          {q ? "No one matches your search." : "Everyone has submitted a goal card. 🎉"}
                        </td>
                      </tr>
                    ) : (
                      pending.map((p) => (
                        <tr key={p.registrationId} className="border-b border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                          <td className="py-3 px-5 font-mono font-semibold text-[#0A4DA2]">{p.referenceNumber}</td>
                          <td className="py-3 px-5 font-semibold text-gray-900 dark:text-white">
                            {p.fullName}
                            {p.source === "walk_in" && (
                              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-700">Walk-in</span>
                            )}
                          </td>
                          <td className="py-3 px-5">{p.phoneNumber}</td>
                          <td className="py-3 px-5">{p.email || <span className="text-gray-400">No email — can&apos;t open My VBX</span>}</td>
                          <td className="py-3 px-5">{p.checkedIn ? "Yes" : "No"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : null}

      {/* Detail modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setViewing(null)}>
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 text-white flex items-start justify-between" style={{ backgroundColor: BLUE }}>
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-white/70">My 2027 Goal Card</p>
                <h3 className="text-xl font-bold mt-1">{viewing.fullName}</h3>
                <p className="font-mono text-sm text-white/80">
                  {viewing.referenceNumber} · {viewing.phoneNumber}
                  {viewing.email ? ` · ${viewing.email}` : ""}
                </p>
              </div>
              <button onClick={() => setViewing(null)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: BLUE }}>Word for 2027</p>
                <p className="mt-1 text-2xl font-black text-gray-900 dark:text-white">{viewing.wordForYear || "—"}</p>
              </div>

              <div>
                <p className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: BLUE }}>Top 3 goals</p>
                <ol className="mt-3 space-y-3">
                  {viewing.goals.map((g, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="w-8 h-8 rounded-full text-white font-black flex items-center justify-center shrink-0" style={{ backgroundColor: BLUE }}>
                        {i + 1}
                      </span>
                      <p className={`pt-1 whitespace-pre-line ${g ? "text-gray-800 dark:text-gray-200" : "text-gray-400 italic"}`}>{g || "Not set"}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <p className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: BLUE }}>Quarterly check-in</p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {QUARTERS.map((qr) => {
                    const ch = viewing.quarterlyCheckins[qr.key];
                    return (
                      <div key={qr.key} className="rounded-xl border-2 border-gray-200 dark:border-gray-600 p-3">
                        <div className="flex items-baseline justify-between">
                          <span className="font-black" style={{ color: BLUE }}>{qr.key}</span>
                          <span className="text-xs text-gray-500">{qr.months}</span>
                        </div>
                        <p className="mt-1 text-sm text-gray-800 dark:text-gray-200">
                          {ch.onTrack.length ? `Goals on track: ${ch.onTrack.join(", ")}` : <span className="text-gray-400">No goals ticked</span>}
                        </p>
                        {ch.note && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 italic">“{ch.note}”</p>}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[#eef2f9] dark:bg-gray-700 p-4 text-sm text-gray-800 dark:text-gray-200">
                <p className="text-xs font-black tracking-[0.2em] uppercase mb-1" style={{ color: BLUE }}>Consent</p>
                {viewing.consent ? (
                  <p>
                    Consented and committed · signed <strong className="italic">{viewing.signature || "—"}</strong>
                    {viewing.signedOn ? ` on ${new Date(viewing.signedOn).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}
                  </p>
                ) : (
                  <p className="text-gray-500">Not signed yet.</p>
                )}
                <p className="mt-2 text-xs text-gray-500">First saved {fmtDate(viewing.createdAt)} · last updated {fmtDate(viewing.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
