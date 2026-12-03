"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, MessageCircleQuestion, Users, Coffee, ArrowRight } from "lucide-react";

import { AGENDA, AGENDA_DATE, AGENDA_NOTE, AgendaItem, VBX_EVENT } from "../../lib/vbx";

const BLUE = "#0A4DA2";

/** Current date ("YYYY-MM-DD") and time ("HH:MM") in Lagos, whatever the device's time zone. */
function lagosNow(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

function useLagosClock() {
  const [now, setNow] = useState<{ date: string; time: string } | null>(null);
  useEffect(() => {
    setNow(lagosNow());
    const id = window.setInterval(() => setNow(lagosNow()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const within = (t: string, start: string, end: string) => t >= start && t < end;

function KindIcon({ kind }: { kind: AgendaItem["kind"] }) {
  const Icon = kind === "talk" ? MessageCircleQuestion : kind === "activity" ? Users : Coffee;
  return <Icon className="w-4 h-4" />;
}

function NowBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Now
    </span>
  );
}

export default function Agenda({ onOpenConnection }: { onOpenConnection?: () => void }) {
  const now = useLagosClock();
  const isEventDay = now?.date === AGENDA_DATE;
  const isOver = !!now && (now.date > AGENDA_DATE || (isEventDay && now.time >= AGENDA[AGENDA.length - 1].end));

  return (
    <div>
      <div className="mb-6">
        <p className="text-[11px] font-bold tracking-[0.25em] uppercase" style={{ color: BLUE }}>
          Your morning at VBX
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F44] mt-1">Today&apos;s Programme</h2>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-600">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-4 h-4" style={{ color: BLUE }} /> {VBX_EVENT.dateLong}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" style={{ color: BLUE }} /> {VBX_EVENT.venue}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" style={{ color: BLUE }} /> {VBX_EVENT.time}</span>
        </div>
        <p className="mt-4 rounded-xl bg-white border border-[#0A4DA2]/15 px-4 py-3 text-sm text-gray-700">
          <strong className="text-[#0B1F44]">Good to know:</strong> {AGENDA_NOTE.replace(/^Each/, "each")}
        </p>
        {isOver && <p className="mt-3 text-sm font-semibold text-gray-500">VBX 2027 has ended. Thank you for coming!</p>}
      </div>

      <ol className="relative">
        {AGENDA.map((item, i) => {
          const live = isEventDay && now ? within(now.time, item.start, item.end) : false;
          const qaLive = isEventDay && now && item.qa ? within(now.time, item.qa.start, item.qa.end) : false;
          const done = isEventDay && now ? now.time >= (item.qa?.end ?? item.end) : !!isOver;
          const last = i === AGENDA.length - 1;

          return (
            <li key={item.start} className="relative flex gap-3 sm:gap-5 pb-4">
              {/* time + rail */}
              <div className="w-[72px] sm:w-[96px] shrink-0 text-right pt-4">
                <p className={`text-sm sm:text-base font-black ${done ? "text-gray-400" : "text-[#0B1F44]"}`}>
                  {item.label.split(" – ")[0].replace(/ (a|p)\.m\.$/, "")}
                </p>
                <p className="text-[11px] text-gray-500">to {item.label.split(" – ")[1]}</p>
              </div>
              <div className="relative flex flex-col items-center shrink-0">
                <span
                  className={`mt-5 w-3.5 h-3.5 rounded-full border-[3px] z-10 ${
                    live || qaLive ? "border-green-600 bg-green-100" : done ? "border-gray-300 bg-gray-100" : "border-[#0A4DA2] bg-white"
                  }`}
                />
                {!last && <span className="absolute top-8 bottom-[-16px] w-0.5 bg-[#0A4DA2]/15" />}
              </div>

              {/* card */}
              <div
                className={`flex-1 rounded-2xl bg-white p-4 sm:p-5 border-2 transition-colors ${
                  live ? "border-green-600 shadow-lg" : "border-transparent shadow-sm"
                } ${done && !live ? "opacity-60" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.15em] uppercase"
                    style={{ color: BLUE }}
                  >
                    <KindIcon kind={item.kind} />
                    {item.kind === "talk" ? "Speaker session" : item.kind === "activity" ? "Activity" : "Programme"}
                  </span>
                  {live && <NowBadge />}
                </div>
                <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[#0B1F44] leading-snug">{item.title}</h3>
                {item.speaker && (
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {item.speaker}
                    {item.speakerRole && <span className="font-normal text-gray-500"> · {item.speakerRole}</span>}
                  </p>
                )}
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{item.description}</p>
                {item.note && <p className="mt-2 text-xs font-bold tracking-wide text-gray-500">{item.note}</p>}

                {item.title === "The Connection Exchange" && onOpenConnection && (
                  <button
                    type="button"
                    onClick={onOpenConnection}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                    style={{ color: BLUE }}
                  >
                    Open the connection cards <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {item.qa && (
                  <div
                    className={`mt-4 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                      qaLive ? "bg-green-50 text-green-800" : "bg-[#eef2f9] text-gray-700"
                    }`}
                  >
                    <MessageCircleQuestion className="w-4 h-4" />
                    Questions and answers · {item.qa.label}
                    {qaLive && <NowBadge />}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-xs text-gray-500 text-center">
        Enquiries: {VBX_EVENT.enquiriesName} · {VBX_EVENT.enquiries} ·{" "}
        <a href={`mailto:${VBX_EVENT.enquiriesEmail}`} className="underline">
          {VBX_EVENT.enquiriesEmail}
        </a>
      </p>
    </div>
  );
}
