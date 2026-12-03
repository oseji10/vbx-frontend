"use client";

import React, { FormEvent, useState } from "react";
import { X, Loader2, UserPlus, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../lib/api";
import {
  VBX_ENDPOINTS,
  GENDERS,
  AGE_RANGES,
  OCCUPATIONS,
  PRIMARY_INTERESTS,
  HEAR_ABOUT,
  PHOTO_CONSENT,
  VbxRegistration,
  ApiSuccess,
  apiErrorMessage,
} from "../../lib/vbx";

const field =
  "w-full h-11 px-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:border-[#0A4DA2]";

function Label({ children, optional, hint }: { children: React.ReactNode; optional?: boolean; hint?: string }) {
  return (
    <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
      {children}{" "}
      {optional ? (
        <span className="font-normal text-gray-500">(optional{hint ? ` — ${hint}` : ""})</span>
      ) : (
        <span className="text-red-500">*</span>
      )}
    </label>
  );
}

function Pills({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(value === o ? "" : o)}
          className={`px-3 py-1.5 rounded-lg border-2 text-sm font-semibold ${
            value === o
              ? "border-[#0A4DA2] bg-[#0A4DA2]/10 text-[#0A4DA2]"
              : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/**
 * Register someone at the venue on the programme day.
 * Same questions as the online form; only email is optional. Ignores the deadline and seat limit.
 */
export default function WalkInModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (r: VbxRegistration) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [occupation, setOccupation] = useState("");
  const [primaryInterest, setPrimaryInterest] = useState("");
  const [hearAbout, setHearAbout] = useState("");
  const [expectations, setExpectations] = useState("");
  const [photoConsent, setPhotoConsent] = useState("");
  const [checkInNow, setCheckInNow] = useState(true);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<VbxRegistration | null>(null);

  if (!open) return null;

  function reset() {
    setFullName("");
    setPhoneNumber("");
    setEmail("");
    setGender("");
    setAgeRange("");
    setOccupation("");
    setPrimaryInterest("");
    setHearAbout("");
    setExpectations("");
    setPhotoConsent("");
    setCheckInNow(true);
    setCreated(null);
  }

  function close() {
    reset();
    onClose();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const missing = [
      !fullName.trim() && "full name",
      phoneNumber.replace(/\D/g, "").length < 8 && "a valid phone number",
      email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && "a valid email (or leave it blank)",
      !gender && "gender",
      !ageRange && "age range",
      !occupation && "what best describes them",
      !primaryInterest && "session most looking forward to",
      !hearAbout && "how they heard about VBX",
      !photoConsent && "photo/video consent",
    ].filter(Boolean);
    if (missing.length) {
      toast.error(`Please fill in: ${missing.join(", ")}.`);
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post<ApiSuccess<VbxRegistration>>(VBX_ENDPOINTS.walkIns, {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim() || null,
        gender,
        ageRange,
        occupation,
        primaryInterest,
        hearAbout,
        expectations: expectations.trim() || null,
        photoConsent,
        checkInNow,
      });
      toast.success(data.message);
      setCreated(data.data);
      onCreated?.(data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not register this person."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={close}>
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0A4DA2] text-white px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-white/70">VBX 2027 · At the venue</p>
            <h3 className="text-xl font-bold mt-1">Register a walk-in</h3>
          </div>
          <button onClick={close} className="p-1 rounded-lg hover:bg-white/10" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {created ? (
          <div className="p-7 text-center">
            <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
            <p className="mt-3 text-xl font-bold text-gray-900 dark:text-white">{created.fullName}</p>
            <p className="font-mono text-lg font-bold text-[#0A4DA2] mt-1">{created.referenceNumber}</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {created.checkedInAt ? "Registered and checked in." : "Registered (not checked in yet)."}
              {created.email ? " Their ticket and My VBX link are on the way to their email." : ""}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={close}
                className="flex-1 h-12 rounded-2xl border-2 border-gray-200 dark:border-gray-600 font-semibold text-gray-700 dark:text-gray-200"
              >
                Done
              </button>
              <button onClick={reset} className="flex-1 h-12 rounded-2xl bg-[#0A4DA2] text-white font-bold">
                Register another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 space-y-4">
            <div>
              <Label>Full name</Label>
              <input className={field} value={fullName} onChange={(e) => setFullName(e.target.value)} autoFocus />
            </div>
            <div>
              <Label>Phone / WhatsApp</Label>
              <input type="tel" className={field} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
            </div>
            <div>
              <Label optional hint="needed for the ticket & My VBX">Email</Label>
              <input type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label>Gender</Label>
              <Pills options={GENDERS} value={gender} onChange={setGender} />
            </div>
            <div>
              <Label>Age range</Label>
              <Pills options={AGE_RANGES} value={ageRange} onChange={setAgeRange} />
            </div>
            <div>
              <Label>What best describes them?</Label>
              <Pills options={OCCUPATIONS} value={occupation} onChange={setOccupation} />
            </div>
            <div>
              <Label>Which session are they most looking forward to?</Label>
              <Pills options={PRIMARY_INTERESTS} value={primaryInterest} onChange={setPrimaryInterest} />
            </div>
            <div>
              <Label optional>What do they hope to walk away with?</Label>
              <textarea
                rows={2}
                maxLength={1000}
                className={`${field} h-auto py-2.5 resize-none`}
                value={expectations}
                onChange={(e) => setExpectations(e.target.value)}
              />
            </div>
            <div>
              <Label>How did they hear about VBX 2027?</Label>
              <Pills options={HEAR_ABOUT} value={hearAbout} onChange={setHearAbout} />
            </div>
            <div>
              <Label>Do they consent to photos/videos being taken during the event?</Label>
              <Pills options={PHOTO_CONSENT} value={photoConsent} onChange={setPhotoConsent} />
            </div>
            <label className="flex items-center gap-3 rounded-xl bg-[#eef2f9] dark:bg-gray-700 px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkInNow}
                onChange={(e) => setCheckInNow(e.target.checked)}
                className="w-5 h-5 rounded text-[#0A4DA2]"
              />
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Check them in now</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-2xl bg-[#0A4DA2] text-white font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
              {saving ? "Registering..." : "Register walk-in"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
