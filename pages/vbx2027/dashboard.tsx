"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Armchair,
  UserCheck,
  CalendarDays,
  Clock,
  MapPin,
  Loader2,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";

import Layout from "../containers/Layout";
import PageTitle from "../components/Typography/PageTitle";
import api from "../../lib/api";
import { VBX_ENDPOINTS, VBX_EVENT, apiErrorMessage } from "../../lib/vbx";

type BreakdownItem = { label: string; count: number };

type Dashboard = {
  totalRegistrations: number;
  capacity: number;
  seatsLeft: number;
  checkedIn: number;
  walkIns?: number;
  registrationOpen: boolean;
  closesAt: string;
  genderBreakdown: BreakdownItem[];
  ageRangeBreakdown: BreakdownItem[];
  occupationBreakdown: BreakdownItem[];
  primaryInterestBreakdown: BreakdownItem[];
  hearAboutBreakdown: BreakdownItem[];
  photoConsentBreakdown: BreakdownItem[];
  dailyRegistrations: { date: string; count: number }[];
  recentRegistrations: {
    referenceNumber: string;
    fullName: string;
    email: string;
    primaryInterest: string;
    createdAt: string;
  }[];
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: string;
}) {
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

function Breakdown({ title, items }: { title: string; items: BreakdownItem[] }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = items.reduce((s, i) => s + i.count, 0);
  return (
    <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">{title}</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {item.count}
                {total > 0 && (
                  <span className="text-gray-400 font-normal"> · {Math.round((item.count / total) * 100)}%</span>
                )}
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0A4DA2] transition-all"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VbxDashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<{ data: Dashboard }>(VBX_ENDPOINTS.dashboard);
      setData(res.data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not load dashboard."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const fillPct = data ? Math.min(100, Math.round((data.totalRegistrations / Math.max(1, data.capacity)) * 100)) : 0;

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageTitle>VBX 2027 Dashboard</PageTitle>
        <div className="flex gap-2">
          <a
            href="/register/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <ExternalLink className="w-4 h-4" /> Registration page
          </a>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#0A4DA2] text-white text-sm font-semibold hover:bg-[#083e84]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Event banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0A4DA2] to-[#0B2A5B] text-white p-6 sm:p-8 mb-6">
        <p className="text-xs tracking-[0.3em] uppercase text-white/70">{VBX_EVENT.kicker}</p>
        <h2 className="text-3xl sm:text-4xl font-black mt-1">{VBX_EVENT.title}</h2>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
          <span className="inline-flex items-center gap-2"><CalendarDays className="w-4 h-4" /> {VBX_EVENT.dateLong}</span>
          <span className="inline-flex items-center gap-2"><Clock className="w-4 h-4" /> {VBX_EVENT.time}</span>
          <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4" /> {VBX_EVENT.city}</span>
        </div>
        {data && (
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span>
                {data.totalRegistrations} of {data.capacity} seats taken
              </span>
              <span className="font-bold">{fillPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full rounded-full bg-white" style={{ width: `${fillPct}%` }} />
            </div>
          </div>
        )}
      </div>

      {loading && !data ? (
        <div className="py-20 text-center text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading...
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
            <StatCard icon={Users} label="Registered" value={data.totalRegistrations} sub={`Capacity ${data.capacity}${data.walkIns ? ` · ${data.walkIns} walk-in${data.walkIns === 1 ? "" : "s"}` : ""}`} />
            <StatCard icon={Armchair} label="Seats left" value={data.seatsLeft} />
            <StatCard
              icon={UserCheck}
              label="Checked in"
              value={data.checkedIn}
              sub={data.totalRegistrations ? `${Math.round((data.checkedIn / data.totalRegistrations) * 100)}% of registered` : undefined}
            />
            <StatCard
              icon={CalendarDays}
              label="Registration"
              value={
                <span className={data.registrationOpen ? "text-green-600" : "text-red-600"}>
                  {data.registrationOpen ? "Open" : "Closed"}
                </span>
              }
              sub={`Closes ${VBX_EVENT.closesLabel}`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2 mb-6">
            <Breakdown title="Most interested in" items={data.primaryInterestBreakdown} />
            <Breakdown title="What best describes them" items={data.occupationBreakdown} />
            <Breakdown title="Age range" items={data.ageRangeBreakdown} />
            <Breakdown title="How they heard about VBX" items={data.hearAboutBreakdown} />
            <Breakdown title="Gender" items={data.genderBreakdown} />
            <Breakdown title="Photo/video consent" items={data.photoConsentBreakdown} />
          </div>

          <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mb-20">
            <div className="p-5 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Recent registrations</h3>
              <Link href="/vbx2027/registration" className="text-sm font-semibold text-[#0A4DA2] hover:underline">
                View all
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-y border-gray-100 dark:border-gray-700">
                    <th className="py-3 px-5">Reference</th>
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-5">Email</th>
                    <th className="py-3 px-5">Most interested in</th>
                    <th className="py-3 px-5">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-gray-500">
                        No registrations yet.
                      </td>
                    </tr>
                  ) : (
                    data.recentRegistrations.map((r) => (
                      <tr key={r.referenceNumber} className="border-b border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                        <td className="py-3 px-5 font-mono font-semibold text-[#0A4DA2]">{r.referenceNumber}</td>
                        <td className="py-3 px-5 font-semibold text-gray-900 dark:text-white">{r.fullName}</td>
                        <td className="py-3 px-5">{r.email}</td>
                        <td className="py-3 px-5">{r.primaryInterest}</td>
                        <td className="py-3 px-5 whitespace-nowrap">{r.createdAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </Layout>
  );
}
