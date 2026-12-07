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
  time: "9:00 a.m. – 1:00 p.m.",
  city: "Abuja",
  venue: "Pioneers Park, Gwarinpa, Abuja",
  seats: 30,
  closesLabel: "Thu 3 Dec",
  enquiries: "0806 048 5575",
  enquiriesName: "Adeleke Testimony",
  enquiriesEmail: "visionboardxperience@gmail.com",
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
  walkIns: "/events/vbx-2027/walk-ins",
  goalCards: "/events/vbx-2027/goal-cards",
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
  email: string | null; // walk-ins may not give one
  phoneNumber: string;
  gender: string | null;
  ageRange: string | null;
  occupation: string | null;
  primaryInterest: string | null;
  hearAbout: string | null;
  expectations: string | null;
  photoConsent: string | null;
  source: "online" | "walk_in";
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

// ─── Today's Programme (from VBX_2027_Agenda.pdf) ───────────────────────────
// Times are 24h "HH:MM" in Lagos time; `label` is what's shown.

export type AgendaItem = {
  start: string;
  end: string;
  label: string;
  title: string;
  speaker?: string;
  speakerRole?: string;
  description: string;
  qa?: { start: string; end: string; label: string };
  note?: string;
  kind: "session" | "talk" | "activity";
};

export const AGENDA_DATE = "2026-12-05"; // used to highlight what's on now

export const AGENDA_NOTE =
  "Each speaker session is 30 minutes, followed by 10 minutes of questions. The programme runs straight through, and water and light refreshments will be at your seat.";

export const AGENDA: AgendaItem[] = [
  {
    start: "09:00",
    end: "09:10",
    label: "9:00 – 9:10 a.m.",
    title: "Welcome to VBX 2027 and Pre-Survey",
    description: "Why we are here, how today works, a short starting-point survey and a quick room warm-up.",
    kind: "session",
  },
  {
    start: "09:10",
    end: "09:40",
    label: "9:10 – 9:40 a.m.",
    title: "Reflection to Readiness",
    speaker: "Habiba Sharon Yakubu",
    description:
      "Cultivating the right mindset for the year ahead. Reflect on 2026, release what held you back, and build the mindset your 2027 goals need.",
    qa: { start: "09:40", end: "09:50", label: "9:40 – 9:50 a.m." },
    kind: "talk",
  },
  {
    start: "09:50",
    end: "10:20",
    label: "9:50 – 10:20 a.m.",
    title: "Clarity by Design",
    speaker: "Marvellous Adeyanju",
    speakerRole: "CEO, Careville Foundation",
    description:
      "A practical framework for setting and achieving your 2027 goals. Leave with your top 3 goals and the first step for each.",
    qa: { start: "10:20", end: "10:30", label: "10:20 – 10:30 a.m." },
    kind: "talk",
  },
  {
    start: "10:30",
    end: "11:00",
    label: "10:30 – 11:00 a.m.",
    title: "Building Wealth Intentionally",
    speaker: "Babatunde Olawoye",
    description:
      "Mindset, enterprise, assets and legacy. Go beyond saving to build lasting wealth through enterprise, real estate, investing, protection and planning for the next generation.",
    qa: { start: "11:00", end: "11:10", label: "11:00 – 11:10 a.m." },
    kind: "talk",
  },
  {
    start: "11:10",
    end: "11:40",
    label: "11:10 – 11:40 a.m.",
    title: "Your Brand, Your Time, Your Voice",
    speaker: "Taiwo Aromolaran",
    description:
      "Strategic personal branding and productivity for visibility and opportunity. Shape how you are seen, protect your time, and use your voice to open doors.",
    qa: { start: "11:40", end: "11:50", label: "11:40 – 11:50 a.m." },
    kind: "talk",
  },
  {
    start: "11:50",
    end: "12:10",
    label: "11:50 a.m. – 12:10 p.m.",
    title: "The Connection Exchange",
    description:
      "A guided two-track networking experience: first connect around similar goals, then meet someone whose skills, experience or opportunities may complement yours.",
    note: "Six Growth Lanes · two conversations",
    kind: "activity",
  },
  {
    start: "12:10",
    end: "12:40",
    label: "12:10 – 12:40 p.m.",
    title: "Create It: Build Your Vision Board",
    description: "Bring it all together: your mindset, goals, wealth plan and brand on one board.",
    kind: "activity",
  },
  {
    start: "12:40",
    end: "12:50",
    label: "12:40 – 12:50 p.m.",
    title: "Walk With Us: Your 2027 Accountability Plan",
    description: "Accountability groups, check-in dates and your commitment.",
    kind: "activity",
  },
  {
    start: "12:50",
    end: "13:00",
    label: "12:50 – 1:00 p.m.",
    title: "Your VBX Story, Post-Survey and Close",
    description: "One or two quick participant reflections, post-survey, group photos and closing remarks.",
    kind: "session",
  },
];

// ─── Admin: goal cards ──────────────────────────────────────────────────────

type GoalCardOwner = {
  registrationId: number;
  referenceNumber: string;
  fullName: string;
  email: string | null;
  phoneNumber: string;
  checkedIn: boolean;
  source: "online" | "walk_in";
};

export type AdminGoalCard = GoalCardOwner &
  GoalCard & {
    id: number;
    goalsCount: number;
    createdAt: string | null;
  };

export type GoalCardsResponse = {
  stats: {
    registrations: number;
    submitted: number;
    withConsent: number;
    pending: number;
    quarters: Record<QuarterKey, { updated: number; goalsOnTrack: number }>;
  };
  goalCards: AdminGoalCard[];
  pending: GoalCardOwner[];
};
