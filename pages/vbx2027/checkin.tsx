"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, CheckCircle2, AlertTriangle, XCircle, Loader2, Keyboard, Users, UserPlus } from "lucide-react";
import toast from "react-hot-toast";

import Layout from "../containers/Layout";
import PageTitle from "../components/Typography/PageTitle";
import WalkInModal from "../../components/vbx/WalkInModal";
import api from "../../lib/api";
import { VBX_ENDPOINTS, ScanCheckInResponse, apiErrorMessage } from "../../lib/vbx";

const REGION_ID = "vbx-checkin-scanner";
const SAME_CODE_COOLDOWN_MS = 15000; // ignore the same QR while it stays in front of the camera

type Result = {
  kind: "success" | "warning" | "error";
  title: string;
  message: string;
  name?: string;
  reference?: string;
  at: Date;
};

const RESULT_STYLES = {
  success: { box: "bg-green-50 border-green-500", text: "text-green-800", Icon: CheckCircle2 },
  warning: { box: "bg-amber-50 border-amber-500", text: "text-amber-800", Icon: AlertTriangle },
  error: { box: "bg-red-50 border-red-500", text: "text-red-800", Icon: XCircle },
};

export default function VbxCheckInScannerPage() {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const busyRef = useRef(false);
  const lastRef = useRef<{ code: string; time: number }>({ code: "", time: 0 });

  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<Result[]>([]);
  const [stats, setStats] = useState<{ checkedIn: number; total: number } | null>(null);
  const [manual, setManual] = useState("");
  const [walkInOpen, setWalkInOpen] = useState(false);

  useEffect(() => {
    return () => {
      void stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startCamera() {
    setStarting(true);
    try {
      if (!scannerRef.current) scannerRef.current = new Html5Qrcode(REGION_ID);
      await scannerRef.current.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => void handleCode(decoded),
        () => {}
      );
      setRunning(true);
    } catch (err) {
      toast.error("Could not open the camera. Allow camera access, and make sure the site is on https.");
    } finally {
      setStarting(false);
    }
  }

  async function stopCamera() {
    try {
      if (scannerRef.current?.isScanning) await scannerRef.current.stop();
      scannerRef.current?.clear();
    } catch {
      // ignore shutdown noise
    }
    setRunning(false);
  }

  async function handleCode(raw: string) {
    const code = raw.trim();
    if (!code || busyRef.current) return;

    const now = Date.now();
    if (code === lastRef.current.code && now - lastRef.current.time < SAME_CODE_COOLDOWN_MS) return;
    lastRef.current = { code, time: now };

    busyRef.current = true;
    setBusy(true);
    try {
      const { data } = await api.post<ScanCheckInResponse>(VBX_ENDPOINTS.scanCheckIn, { code });
      const r: Result = {
        kind: data.status === "checked_in" ? "success" : "warning",
        title: data.status === "checked_in" ? "Checked in" : "Already checked in",
        message: data.message,
        name: data.data?.fullName,
        reference: data.data?.referenceNumber,
        at: new Date(),
      };
      if (data.stats) setStats(data.stats);
      show(r);
    } catch (err: any) {
      show({
        kind: "error",
        title: err?.response?.status === 404 ? "Not found" : "Error",
        message: apiErrorMessage(err, "Could not check in this code."),
        reference: code.length <= 30 ? code : undefined,
        at: new Date(),
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function show(r: Result) {
    setResult(r);
    setHistory((h) => [r, ...h].slice(0, 15));
    try {
      navigator.vibrate?.(r.kind === "success" ? 120 : [80, 60, 80]);
    } catch {
      // vibration not supported
    }
  }

  function submitManual(e: FormEvent) {
    e.preventDefault();
    if (!manual.trim()) return;
    lastRef.current = { code: "", time: 0 }; // typed codes are never throttled
    void handleCode(manual.trim().toUpperCase());
    setManual("");
  }

  const style = result ? RESULT_STYLES[result.kind] : null;

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageTitle>VBX 2027 — Check-in Scanner</PageTitle>
        <button
          type="button"
          onClick={() => setWalkInOpen(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 h-11 px-4 rounded-xl border-2 border-[#0A4DA2] text-[#0A4DA2] text-sm font-semibold hover:bg-[#0A4DA2]/5"
        >
          <UserPlus className="w-4 h-4" /> Register walk-in
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-20">
        {/* Camera */}
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-900">
            {/* html5-qrcode owns this element's contents — React must never render children inside it. */}
            <div id={REGION_ID} className="absolute inset-0 [&_video]:!w-full [&_video]:!h-full [&_video]:object-cover" />
            {!running && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm px-6 text-center pointer-events-none">
                {starting ? "Opening camera..." : "Camera is off. Tap “Start scanning”."}
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-3">
            {running ? (
              <button
                onClick={stopCamera}
                className="flex-1 h-12 rounded-xl border-2 border-gray-200 dark:border-gray-600 font-semibold text-gray-700 dark:text-gray-200 inline-flex items-center justify-center gap-2"
              >
                <CameraOff className="w-5 h-5" /> Stop
              </button>
            ) : (
              <button
                onClick={startCamera}
                disabled={starting}
                className="flex-1 h-12 rounded-xl bg-[#0A4DA2] text-white font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
                Start scanning
              </button>
            )}
          </div>

          <form onSubmit={submitManual} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Keyboard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="w-full h-11 pl-9 pr-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 uppercase placeholder:normal-case outline-none focus:border-[#0A4DA2]"
                placeholder="Or type reference, e.g. VBX27-0012"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-11 px-5 rounded-xl bg-gray-900 dark:bg-gray-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              Check in
            </button>
          </form>
        </div>

        {/* Result + history */}
        <div className="space-y-6">
          <div
            className={`rounded-3xl border-l-8 p-6 min-h-[170px] ${
              style ? style.box : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            }`}
          >
            {busy ? (
              <p className="text-gray-500 flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Checking...
              </p>
            ) : result && style ? (
              <div className={style.text}>
                <p className="flex items-center gap-2 text-2xl font-black">
                  <style.Icon className="w-8 h-8" /> {result.title}
                </p>
                {result.name && <p className="mt-3 text-xl font-bold text-gray-900">{result.name}</p>}
                {result.reference && <p className="font-mono text-sm text-gray-600">{result.reference}</p>}
                <p className="mt-2 text-sm">{result.message}</p>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">
                Point the camera at the QR code on an attendee&apos;s ticket (email PDF or My VBX page).
              </p>
            )}
          </div>

          {stats && (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0A4DA2]/10 text-[#0A4DA2] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">Checked in</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.checkedIn} <span className="text-base font-medium text-gray-500">of {stats.total}</span>
                </p>
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">This session</h3>
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {history.map((h, i) => {
                  const s = RESULT_STYLES[h.kind];
                  return (
                    <li key={i} className="py-2.5 flex items-center gap-3 text-sm">
                      <s.Icon className={`w-4 h-4 shrink-0 ${s.text}`} />
                      <span className="flex-1 truncate text-gray-800 dark:text-gray-200">
                        {h.name || h.reference || h.title}
                      </span>
                      <span className="text-xs text-gray-500">{h.title}</span>
                      <span className="text-xs text-gray-400 w-12 text-right">
                        {h.at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
      <WalkInModal
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        onCreated={(r) =>
          show({
            kind: "success",
            title: r.checkedInAt ? "Walk-in checked in" : "Walk-in registered",
            message: "Registered at the venue.",
            name: r.fullName,
            reference: r.referenceNumber,
            at: new Date(),
          })
        }
      />
    </Layout>
  );
}
