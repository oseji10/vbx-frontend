"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { CalendarDays, Clock, MapPin, Ticket, Users, Target, LogOut, Loader2, CheckCircle2, ArrowRight, ListChecks } from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/api";
import {
  VBX_EVENT,
  VBX_ENDPOINTS,
  AttendeeProfile,
  GoalCard,
  ApiSuccess,
  apiErrorMessage,
} from "../lib/vbx";
import ConnectionCards from "../components/vbx/ConnectionCards";
import Agenda from "../components/vbx/Agenda";
import GoalCardForm, { GoalCardPayload } from "../components/vbx/GoalCardForm";

// Replaceable: overwrite public/assets/img/vbx-logo.png to change the logo.
const LOGO_SRC = "/assets/img/vbx-logo.png";
const TOKEN_KEY = "vbx_attendee_token";

type Tab = "ticket" | "agenda" | "connect" | "goals";

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "ticket", label: "My ticket", icon: Ticket },
  { key: "agenda", label: "Programme", icon: ListChecks },
  { key: "connect", label: "Connection", icon: Users },
  { key: "goals", label: "Goal card", icon: Target },
];

function readToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable (private mode) — token lives in memory only
  }
}

const inputClass =
  "w-full h-12 px-4 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 outline-none transition focus:border-[#0A4DA2] focus:ring-4 focus:ring-[#0A4DA2]/10";

export default function MyVbxPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<AttendeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("ticket");

  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const headers = useCallback((t: string) => ({ headers: { "X-Attendee-Token": t } }), []);

  const loadProfile = useCallback(
    async (t: string) => {
      setLoading(true);
      try {
        const { data } = await api.get<ApiSuccess<AttendeeProfile>>(VBX_ENDPOINTS.attendeeMe, headers(t));
        setProfile(data.data);
        setToken(t);
        writeToken(t);
      } catch (err) {
        writeToken(null);
        setToken(null);
        setProfile(null);
        toast.error(apiErrorMessage(err, "Please sign in again."));
      } finally {
        setLoading(false);
      }
    },
    [headers]
  );

  // Token from the email link (?t=...) wins; otherwise use the one saved on this device.
  useEffect(() => {
    if (!router.isReady) return;
    const fromLink = typeof router.query.t === "string" ? router.query.t : null;
    const fromTab = router.query.tab;
    if (fromTab === "connect" || fromTab === "goals" || fromTab === "ticket" || fromTab === "agenda") setTab(fromTab);

    const t = fromLink || readToken();
    if (fromLink) {
      // keep the private token out of the address bar / history
      router.replace({ pathname: router.pathname, query: fromTab ? { tab: fromTab } : {} }, undefined, { shallow: true });
    }
    if (t) loadProfile(t);
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    if (!reference.trim() || !email.trim()) {
      toast.error("Enter your reference number and email.");
      return;
    }
    setSigningIn(true);
    try {
      const { data } = await api.post<ApiSuccess<{ token: string }>>(VBX_ENDPOINTS.attendeeAccess, {
        reference: reference.trim(),
        email: email.trim(),
      });
      await loadProfile(data.data.token);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not sign you in."));
    } finally {
      setSigningIn(false);
    }
  }

  function signOut() {
    writeToken(null);
    setToken(null);
    setProfile(null);
    setTab("ticket");
  }

  async function saveGoalCard(payload: GoalCardPayload): Promise<GoalCard | null> {
    if (!token) return null;
    try {
      const { data } = await api.put<ApiSuccess<GoalCard>>(VBX_ENDPOINTS.attendeeGoalCard, payload, headers(token));
      toast.success(data.message || "Saved.");
      setProfile((p) => (p ? { ...p, goalCard: data.data } : p));
      return data.data;
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not save your goal card."));
      return null;
    }
  }

  const firstName = profile?.fullName.split(" ")[0];

  return (
    <>
      <Head>
        <title>My VBX — VBX 2027 | The Vision Board Experience</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
      </Head>

      <div className="min-h-screen bg-[#eef2f9]">
        {/* Header */}
        <header className="relative overflow-hidden bg-gradient-to-br from-[#0A4DA2] via-[#0B57B5] to-[#0B2A5B] text-white">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/5" />
          <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="bg-white rounded-xl p-1.5">
                  <img src={LOGO_SRC} alt="VBX logo" className="w-11 h-11 object-contain" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/75">{VBX_EVENT.kicker}</p>
                  <p className="text-2xl font-black leading-none">My VBX</p>
                </div>
              </div>
              {profile && (
                <button
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-white/80 hover:text-white"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              )}
            </div>

            {profile && (
              <div className="mt-6">
                <h1 className="text-2xl sm:text-3xl font-bold">Hi {firstName} 👋</h1>
                <p className="text-sm text-white/80 mt-1">
                  {VBX_EVENT.dateLong} · {VBX_EVENT.time} · {VBX_EVENT.venue}
                </p>
              </div>
            )}
          </div>

          {profile && (
            <nav className="relative max-w-5xl mx-auto px-3 sm:px-8">
              <div className="flex gap-1 overflow-x-auto">
                {TABS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-t-xl text-sm font-bold whitespace-nowrap transition-colors ${
                      tab === key ? "bg-[#eef2f9] text-[#0A4DA2]" : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 pb-16">
          {loading ? (
            <div className="py-24 text-center text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading...
            </div>
          ) : !profile ? (
            // ── Sign in ──
            <div className="max-w-md mx-auto rounded-3xl bg-white shadow-xl p-7 sm:p-9">
              <h2 className="text-2xl font-bold text-[#0B1F44]">Open My VBX</h2>
              <p className="text-sm text-gray-500 mt-1">
                Use the reference number on your ticket email (e.g. VBX27-0012) and the email you registered with.
              </p>
              <form onSubmit={signIn} className="mt-6 space-y-4">
                <input
                  className={`${inputClass} uppercase`}
                  placeholder="Reference number"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  autoCapitalize="characters"
                />
                <input
                  type="email"
                  className={inputClass}
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full h-12 rounded-xl bg-[#0A4DA2] text-white font-bold hover:bg-[#083e84] disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                  {signingIn ? "Opening..." : "Continue"}
                </button>
              </form>
              <p className="text-sm text-gray-500 mt-6 text-center">
                Not registered yet?{" "}
                <a href="/register/" className="font-semibold text-[#0A4DA2] hover:underline">
                  Get your free ticket <ArrowRight className="w-3.5 h-3.5 inline" />
                </a>
              </p>
            </div>
          ) : tab === "ticket" ? (
            // ── Ticket ──
            <div className="max-w-md mx-auto rounded-3xl bg-white shadow-xl overflow-hidden">
              <div className="bg-[#0A4DA2] text-white px-7 py-5">
                <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/75">{VBX_EVENT.title} ticket</p>
                <p className="text-xl font-bold mt-1">{profile.fullName}</p>
                <p className="font-mono text-sm text-white/80">{profile.referenceNumber}</p>
              </div>
              <div className="p-7 text-center">
                {profile.checkedInAt ? (
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-green-100 text-green-700 px-4 py-1.5 text-sm font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Checked in
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 mb-4">Show this QR code at the entrance to check in.</p>
                )}
                <img src={profile.qrDataUri} alt="Your check-in QR code" className="w-60 h-60 mx-auto" />
                <div className="mt-6 space-y-2 text-sm text-gray-700 text-left">
                  <p className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-[#0A4DA2]" /> {VBX_EVENT.dateLong}</p>
                  <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#0A4DA2]" /> {VBX_EVENT.time}</p>
                  <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#0A4DA2]" /> {VBX_EVENT.venue}</p>
                </div>
              </div>
            </div>
          ) : tab === "agenda" ? (
            <Agenda onOpenConnection={() => setTab("connect")} />
          ) : tab === "connect" ? (
            <ConnectionCards />
          ) : (
            <GoalCardForm fullName={profile.fullName} initial={profile.goalCard} onSave={saveGoalCard} />
          )}
        </main>
      </div>
    </>
  );
}
