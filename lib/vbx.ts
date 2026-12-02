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
  scanCheckIn: "/events/vbx-2027/check-in/scan",
  attendeeAccess: "/events/vbx-2027/attendee/access",
  attendeeMe: "/events/vbx-2027/attendee/me",
  attendeeGoalCard: "/events/vbx-2027/attendee/goal-card",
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

// ─── The Connection Exchange (conversation-starter cards) ────────────────────

export type ConnectionCard = {
  key: string;
  title: string[]; // one entry per line on the card
  color: string;
  withSameCard: string[];
  withDifferentCard: string[];
};

const DIFFERENT_CARD_PROMPTS = [
  "What brought you to VBX today?",
  "How could we support each other in 2027?",
];

export const CONNECTION_CARDS: ConnectionCard[] = [
  {
    key: "wealth",
    title: ["Wealth", "Building"],
    color: "#1B7650",
    withSameCard: [
      "What does financial freedom look like for you?",
      "What\u2019s your biggest money goal for 2027?",
    ],
    withDifferentCard: DIFFERENT_CARD_PROMPTS,
  },
  {
    key: "branding",
    title: ["Personal Branding", "& Productivity"],
    color: "#0A4DA2",
    withSameCard: ["What do you want to be known for?", "What helps you stay productive?"],
    withDifferentCard: DIFFERENT_CARD_PROMPTS,
  },
  {
    key: "goals",
    title: ["Goal Setting", "& Career"],
    color: "#5A3D9A",
    withSameCard: [
      "Which goal excites you most for 2027?",
      "What would make 2027 a success for you?",
    ],
    withDifferentCard: DIFFERENT_CARD_PROMPTS,
  },
];

// ─── My 2027 Goal Card ──────────────────────────────────────────────────────

export const QUARTERS = [
  { key: "Q1", months: "Jan \u2013 Mar" },
  { key: "Q2", months: "Apr \u2013 Jun" },
  { key: "Q3", months: "Jul \u2013 Sep" },
  { key: "Q4", months: "Oct \u2013 Dec" },
] as const;

export type QuarterKey = (typeof QUARTERS)[number]["key"];

export type GoalCard = {
  wordForYear: string | null;
  goals: (string | null)[];
  quarterlyCheckins: Record<QuarterKey, { onTrack: number[]; note: string }>;
  consent: boolean;
  signature: string | null;
  signedOn: string | null;
  updatedAt?: string | null;
};

export type AttendeeProfile = {
  referenceNumber: string;
  fullName: string;
  email: string;
  checkedInAt: string | null;
  qrDataUri: string;
  goalCard: GoalCard | null;
};

export type ScanCheckInResponse = {
  success: boolean;
  status: "checked_in" | "already_checked_in" | "not_found";
  message: string;
  data?: VbxRegistration;
  stats?: { checkedIn: number; total: number };
};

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
  goalCard?: GoalCard | null;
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
