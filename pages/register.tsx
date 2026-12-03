"use client";

import React, { FormEvent, useEffect, useState } from "react";
import Head from "next/head";
import {
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Phone,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/api";
import {
  VBX_EVENT,
  VBX_SESSIONS,
  VBX_ENDPOINTS,
  GENDERS,
  AGE_RANGES,
  OCCUPATIONS,
  PRIMARY_INTERESTS,
  HEAR_ABOUT,
  PHOTO_CONSENT,
  VbxRegistration,
  VbxStatus,
  ApiSuccess,
  apiErrorMessage,
} from "../lib/vbx";

// Replaceable images — overwrite these files to swap artwork:
//   public/assets/img/vbx-logo.png    (VBX mark)
//   public/assets/img/powered-by.png  (Elohim's Arrow Ministries logo)
const LOGO_SRC = "/assets/img/vbx-logo.png";
const POWERED_BY_SRC = "/assets/img/powered-by.png";
//   public/assets/img/resilience-logo.png (developer credit)
const DEVELOPER_LOGO_SRC = "/assets/img/resilience-logo.png";

// ─── Types ──────────────────────────────────────────────────────────────────

type FormData = {
  fullName: string;
  email: string;
  phoneNumber: string;
  gender: string;
  ageRange: string;
  occupation: string;
  primaryInterest: string;
  hearAbout: string;
  expectations: string;
  photoConsent: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const EMPTY_FORM: FormData = {
  fullName: "",
  email: "",
  phoneNumber: "",
  gender: "",
  ageRange: "",
  occupation: "",
  primaryInterest: "",
  hearAbout: "",
  expectations: "",
  photoConsent: "",
};

// ─── Small components ───────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
      <AlertCircle className="w-3 h-3 shrink-0" />
      {message}
    </p>
  );
}

function Label({ children, required = true }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block mb-2 text-sm font-semibold text-[#0B1F44]">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );
}

const inputClass =
  "w-full h-12 px-4 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder-gray-400 outline-none transition focus:border-[#0A4DA2] focus:ring-4 focus:ring-[#0A4DA2]/10";

function Choice({
  options,
  value,
  onChange,
  columns = false,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  columns?: boolean;
}) {
  return (
    <div className={columns ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5" : "flex flex-wrap gap-2.5"}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={selected}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold text-left transition-colors ${
              selected
                ? "border-[#0A4DA2] bg-[#0A4DA2]/10 text-[#0A4DA2]"
                : "border-gray-200 text-gray-600 hover:border-gray-400"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                selected ? "border-[#0A4DA2] bg-[#0A4DA2]" : "border-gray-300"
              }`}
            >
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
            </span>
            {option}
          </button>
        );
      })}
    </div>
  );
}

function Detail({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function VbxRegisterPage() {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<VbxRegistration | null>(null);
  const [status, setStatus] = useState<VbxStatus | null>(null);

  useEffect(() => {
    api
      .get<ApiSuccess<VbxStatus>>(VBX_ENDPOINTS.status)
      .then(({ data }) => setStatus(data.data))
      .catch(() => setStatus(null)); // form still works if this fails
  }, [registered]);

  const isClosed = status ? !status.isOpen : false;

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "Please enter a valid email address.";
    if (form.phoneNumber.replace(/\D/g, "").length < 8)
      e.phoneNumber = "Please enter a valid phone/WhatsApp number.";
    if (!form.gender) e.gender = "Please select your gender.";
    if (!form.ageRange) e.ageRange = "Please select your age range.";
    if (!form.occupation) e.occupation = "Please select the option that best describes you.";
    if (!form.primaryInterest) e.primaryInterest = "Please pick the session you're most looking forward to.";
    if (!form.hearAbout) e.hearAbout = "Please tell us how you heard about VBX 2027.";
    if (!form.photoConsent) e.photoConsent = "Please indicate your consent.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!validate()) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post<ApiSuccess<VbxRegistration>>(VBX_ENDPOINTS.register, {
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        expectations: form.expectations.trim() || null,
      });
      toast.success(data.message || "You're registered!");
      setRegistered(data.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error(apiErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  function registerAnother() {
    setForm(EMPTY_FORM);
    setErrors({});
    setRegistered(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <Head>
        <title>Register — VBX 2027 | The Vision Board Experience</title>
        <meta
          name="description"
          content="Register free for VBX 2027 — The Vision Board Experience. Sat 5 Dec 2026, 10am–2pm, Abuja. Only 30 seats."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-[#eef2f9]">
        {/* ── Hero ───────────────────────────────────────────── */}
        <header className="relative overflow-hidden bg-gradient-to-br from-[#0A4DA2] via-[#0B57B5] to-[#0B2A5B] text-white">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/5" />
          <div className="absolute right-10 bottom-[-120px] w-72 h-72 rounded-full bg-white/5" />

          <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-28">
            <div className="flex items-center justify-between gap-4">
              <div className="bg-white rounded-xl p-1.5 shadow-lg">
                <img src={LOGO_SRC} alt="VBX logo" className="w-14 h-14 sm:w-16 sm:h-16 object-contain" />
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <span className="px-4 py-1.5 rounded-full bg-white text-[#0A4DA2] text-xs font-bold tracking-[0.15em] uppercase">
                  Free entry
                </span>
                <span className="px-4 py-1.5 rounded-full border-2 border-white/80 text-xs font-bold tracking-[0.15em] uppercase">
                  {isClosed ? "Registration closed" : "Registration open"}
                </span>
              </div>
            </div>

            <p className="mt-10 text-xs sm:text-sm font-bold tracking-[0.35em] uppercase text-white/75">
              {VBX_EVENT.kicker}
            </p>
            <h1 className="mt-2 text-6xl sm:text-8xl font-black tracking-tight leading-none">
              {VBX_EVENT.title}
            </h1>
            <p className="mt-4 text-xs sm:text-sm font-bold tracking-[0.35em] uppercase text-white/75">
              {VBX_EVENT.tagline}
            </p>
            <p className="mt-6 text-xl sm:text-2xl font-semibold max-w-2xl">{VBX_EVENT.headline}</p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl">
              {VBX_SESSIONS.map((s, i) => (
                <div
                  key={s}
                  className="flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm px-4 py-3"
                >
                  <span className="w-7 h-7 rounded-full bg-white text-[#0A4DA2] text-sm font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="font-semibold">{s}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-5">
              <Detail icon={CalendarDays} label="Date" value={VBX_EVENT.dateShort} />
              <Detail icon={Clock} label="Time" value={VBX_EVENT.time} />
              <Detail icon={MapPin} label="Location" value={VBX_EVENT.venue} />
              <Detail
                icon={Users}
                label="Seats left"
                value={status ? `${status.seatsLeft} of ${status.capacity}` : `Only ${VBX_EVENT.seats}`}
              />
            </div>
          </div>
        </header>

        {/* ── Card ───────────────────────────────────────────── */}
        <main className="relative max-w-3xl mx-auto px-4 sm:px-6 -mt-20 pb-12">
          <div className="rounded-3xl bg-white shadow-2xl overflow-hidden">
            <div className="h-1.5 bg-[#0A4DA2]" />

            {registered ? (
              // ── Success ──
              <div className="p-8 sm:p-12 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-[#0A4DA2]/10 flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-10 h-10 text-[#0A4DA2]" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F44]">You&apos;re in!</h2>
                <p className="mt-3 text-gray-600 max-w-md mx-auto leading-relaxed">
                  Thank you, {registered.fullName.split(" ")[0]}. Your seat for VBX 2027 is reserved and
                  your ticket is on its way to <strong>{registered.email}</strong>. Check your spam folder
                  if you don&apos;t see it within a few minutes.
                </p>

                <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#0A4DA2]/40 bg-[#eef2f9] px-6 py-4">
                  <Ticket className="w-6 h-6 text-[#0A4DA2]" />
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Your reference</p>
                    <p className="text-xl font-black tracking-wider text-[#0A4DA2]">
                      {registered.referenceNumber}
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-sm text-gray-500">
                  {VBX_EVENT.dateLong} · {VBX_EVENT.time} · {VBX_EVENT.venue}
                </p>

                <button
                  type="button"
                  onClick={registerAnother}
                  className="mt-8 inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#0A4DA2] text-white font-semibold hover:bg-[#083e84] transition"
                >
                  Register someone else <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : isClosed ? (
              // ── Closed ──
              <div className="p-8 sm:p-12 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-5">
                  <Users className="w-10 h-10 text-gray-500" />
                </div>
                <h2 className="text-2xl font-bold text-[#0B1F44]">Registration is closed</h2>
                <p className="mt-3 text-gray-600 max-w-md mx-auto">
                  {status?.deadlinePassed
                    ? "The registration deadline has passed."
                    : `All ${status?.capacity ?? VBX_EVENT.seats} seats have been taken.`}{" "}
                  Thank you for your interest in VBX 2027. For enquiries, call {VBX_EVENT.enquiries}.
                </p>
              </div>
            ) : (
              // ── Form ──
              <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-10 space-y-7">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B1F44]">Reserve your seat</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Free · Only {VBX_EVENT.seats} seats · Registration closes {VBX_EVENT.closesLabel}. Your
                    ticket will be emailed to you.
                  </p>
                </div>

                <div>
                  <Label>Full name</Label>
                  <input
                    className={inputClass}
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={(e) => update("fullName", e.target.value)}
                    autoComplete="name"
                  />
                  <FieldError message={errors.fullName} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <Label>Email address</Label>
                    <input
                      type="email"
                      className={inputClass}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      autoComplete="email"
                    />
                    <FieldError message={errors.email} />
                  </div>
                  <div>
                    <Label>Phone / WhatsApp number</Label>
                    <input
                      type="tel"
                      className={inputClass}
                      placeholder="e.g. 08031234567"
                      value={form.phoneNumber}
                      onChange={(e) => update("phoneNumber", e.target.value)}
                      autoComplete="tel"
                    />
                    <FieldError message={errors.phoneNumber} />
                  </div>
                </div>

                <div>
                  <Label>Gender</Label>
                  <Choice options={GENDERS} value={form.gender} onChange={(v) => update("gender", v)} />
                  <FieldError message={errors.gender} />
                </div>

                <div>
                  <Label>Age range</Label>
                  <Choice options={AGE_RANGES} value={form.ageRange} onChange={(v) => update("ageRange", v)} />
                  <FieldError message={errors.ageRange} />
                </div>

                <div>
                  <Label>What best describes you?</Label>
                  <Choice
                    options={OCCUPATIONS}
                    value={form.occupation}
                    onChange={(v) => update("occupation", v)}
                    columns
                  />
                  <FieldError message={errors.occupation} />
                </div>

                <div>
                  <Label>Which session are you most looking forward to?</Label>
                  <Choice
                    options={PRIMARY_INTERESTS}
                    value={form.primaryInterest}
                    onChange={(v) => update("primaryInterest", v)}
                    columns
                  />
                  <FieldError message={errors.primaryInterest} />
                </div>

                <div>
                  <Label required={false}>What do you hope to walk away with? (optional)</Label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    className={`${inputClass} h-auto py-3 resize-none`}
                    placeholder="e.g. A clear financial plan and a finished vision board for 2027"
                    value={form.expectations}
                    onChange={(e) => update("expectations", e.target.value)}
                  />
                </div>

                <div>
                  <Label>How did you hear about VBX 2027?</Label>
                  <Choice
                    options={HEAR_ABOUT}
                    value={form.hearAbout}
                    onChange={(v) => update("hearAbout", v)}
                  />
                  <FieldError message={errors.hearAbout} />
                </div>

                <div>
                  <Label>Do you consent to photos/videos being taken during the event?</Label>
                  <Choice
                    options={PHOTO_CONSENT}
                    value={form.photoConsent}
                    onChange={(v) => update("photoConsent", v)}
                  />
                  <FieldError message={errors.photoConsent} />
                </div>

                <div className="pt-6 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p className="text-xs text-gray-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Enquiries: {VBX_EVENT.enquiries}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-[#0A4DA2] text-white font-bold uppercase tracking-wide hover:bg-[#083e84] disabled:opacity-60 transition"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ticket className="w-4 h-4" />}
                    {submitting ? "Registering..." : "Get my free ticket"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer className="bg-[#0B2A5B] text-white">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-white/80">
              <span>Powered by</span>
              <span className="bg-white rounded-lg px-2 py-1">
                <img src={POWERED_BY_SRC} alt={VBX_EVENT.organiser} className="h-8 w-auto object-contain" />
              </span>
            </div>
            <span className="font-bold">{VBX_EVENT.hashtag}</span>
          </div>
          <div className="border-t border-white/10">
            <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-xs text-white/70">
              <span>Developed by</span>
              <span className="bg-white rounded-md px-2 py-1 inline-flex" title="Resilience Nigeria">
                <img src={DEVELOPER_LOGO_SRC} alt="Resilience Nigeria" className="h-6 w-auto object-contain" />
              </span>
              <span className="hidden sm:inline">·</span>
              <span>&copy; {new Date().getFullYear()} Resilience Nigeria. All rights reserved.</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
