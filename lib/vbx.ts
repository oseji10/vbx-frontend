// VBX 2027 — shared event details & form options.
// Keep the option lists in sync with app/Models/VbxRegistration.php on the backend.

export const VBX_BRAND = "#0A4DA2"; // primary blue (flyer)
export const VBX_NAVY = "#0B2A5B"; // footer navy
export const VBX_GREY = "#707070"; // logo grey

export const VBX_EVENT = {
  kicker: "The Vision Board Experience",
  title: "VBX 2027",
  tagline: "See it. Create it. Together.",
  headline: "Your 2027 deserves more than a New Year’s resolution.",
  dateShort: "Sat 5 Dec 2026",
  dateLong: "Saturday, 5th December 2026",
  time: "10:00 a.m. – 2:00 p.m.",
  city: "Abuja",
  seats: 30,
  closesLabel: "Thu 3 Dec",
  enquiries: "0806 048 5575",
  organiser: "Elohim’s Arrow Ministries",
  hashtag: "#VBX2027",
};

export const VBX_SESSIONS = [
  "Guided reflection on 2026",
  "Building Wealth Intentionally",
  "Personal branding for growth",
  "Your 2027 plan & vision board",
];

export const VBX_ENDPOINTS = {
  status: "/events/vbx-2027/status",
  register: "/events/vbx-2027/register",
  registrations: "/events/vbx-2027/registrations",
  dashboard: "/dashboard/vbx",
};

export const GENDERS = ["Female", "Male"];
export const AGE_RANGES = ["18-24", "25-30", "31-40", "41-50", "Above 50"];
export const OCCUPATIONS = [
  "Student",
  "Employed",
  "Self-employed / Business owner",
  "Job seeker",
  "Other",
];
// Values must match the backend exactly.
export const PRIMARY_INTERESTS = [
  "Guided reflection on 2026",
  "Building wealth intentionally",
  "Personal branding for growth",
  "My 2027 plan & vision board",
];
export const HEAR_ABOUT = [
  "WhatsApp",
  "Instagram",
  "Facebook",
  "Friend/Family",
  "Church/Ministry",
  "Flyer/QR code",
  "Other",
];
export const PHOTO_CONSENT = ["Yes", "No"];

export type VbxRegistration = {
  id: number;
  referenceNumber: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gender: string;
  ageRange: string;
  occupation: string;
  primaryInterest: string;
  hearAbout: string;
  expectations: string | null;
  photoConsent: string;
  confirmationSentAt: string | null;
  checkedInAt: string | null;
  createdAt: string;
};

export type VbxStatus = {
  isOpen: boolean;
  seatsLeft: number;
  capacity: number;
  deadlinePassed: boolean;
  closesAt: string;
};

export type ApiSuccess<T> = { success: boolean; message: string; data: T };

export function apiErrorMessage(err: any, fallback: string): string {
  const errors = err?.response?.data?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.keys(errors)[0];
    if (first && errors[first]?.[0]) return errors[first][0];
  }
  return err?.response?.data?.message || fallback;
}
