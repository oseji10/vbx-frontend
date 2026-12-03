"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Pagination } from "@roketid/windmill-react-ui";
import {
  Search,
  Trash2,
  Eye,
  Loader2,
  X,
  Send,
  Download,
  UserCheck,
  UserX,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

import Layout from "../containers/Layout";
import PageTitle from "../components/Typography/PageTitle";
import WalkInModal from "../../components/vbx/WalkInModal";
import api from "../../lib/api";
import {
  VBX_ENDPOINTS,
  VbxRegistration,
  ApiSuccess,
  apiErrorMessage,
} from "../../lib/vbx";

const ITEMS_PER_PAGE = 15;

type Filter = "all" | "checkedIn" | "notCheckedIn";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="py-2.5 border-b border-gray-100 dark:border-gray-700 grid grid-cols-3 gap-3 text-sm">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="col-span-2 font-semibold text-gray-800 dark:text-gray-100 break-words">{value || "—"}</span>
    </div>
  );
}

export default function VbxRegistrationsPage() {
  const [rows, setRows] = useState<VbxRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [viewing, setViewing] = useState<VbxRegistration | null>(null);
  const [deleting, setDeleting] = useState<VbxRegistration | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<ApiSuccess<VbxRegistration[]>>(VBX_ENDPOINTS.registrations);
      setRows(data.data || []);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not load registrations."));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "checkedIn" && !r.checkedInAt) return false;
      if (filter === "notCheckedIn" && r.checkedInAt) return false;
      if (!q) return true;
      return [r.fullName, r.email, r.phoneNumber, r.referenceNumber]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, search, filter]);

  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const checkedInCount = rows.filter((r) => r.checkedInAt).length;

  function replaceRow(updated: VbxRegistration) {
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setViewing((v) => (v && v.id === updated.id ? updated : v));
  }

  async function resend(row: VbxRegistration) {
    setBusyId(row.id);
    try {
      const { data } = await api.post<ApiSuccess<null>>(
        `${VBX_ENDPOINTS.registrations}/${row.id}/resend-ticket`
      );
      toast.success(data.message || "Ticket resent.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not resend ticket."));
    } finally {
      setBusyId(null);
    }
  }

  async function toggleCheckIn(row: VbxRegistration) {
    setBusyId(row.id);
    try {
      const { data } = await api.post<ApiSuccess<VbxRegistration>>(
        `${VBX_ENDPOINTS.registrations}/${row.id}/check-in`
      );
      replaceRow(data.data);
      toast.success(data.message);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not update check-in."));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const id = deleting.id;
    setBusyId(id);
    try {
      await api.delete(`${VBX_ENDPOINTS.registrations}/${id}`);
      setRows((prev) => prev.filter((r) => r.id !== id));
      toast.success("Registration deleted. One seat freed.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not delete registration."));
    } finally {
      setBusyId(null);
      setDeleting(null);
    }
  }

  function exportExcel() {
    const sheet = XLSX.utils.json_to_sheet(
      filtered.map((r, i) => ({
        "#": i + 1,
        Reference: r.referenceNumber,
        "Full Name": r.fullName,
        Email: r.email || "",
        Phone: r.phoneNumber,
        Gender: r.gender,
        "Age Range": r.ageRange,
        Occupation: r.occupation,
        "Most Interested In": r.primaryInterest,
        "Heard Via": r.hearAbout,
        Expectations: r.expectations || "",
        "Photo Consent": r.photoConsent,
        "Ticket Emailed": r.confirmationSentAt ? "Yes" : "No",
        "Word for 2027": r.goalCard?.wordForYear || "",
        "Goal 1": r.goalCard?.goals?.[0] || "",
        "Goal 2": r.goalCard?.goals?.[1] || "",
        "Goal 3": r.goalCard?.goals?.[2] || "",
        "Goal Card Consent": r.goalCard ? (r.goalCard.consent ? "Yes" : "No") : "",
        "Checked In": r.checkedInAt ? formatDate(r.checkedInAt) : "",
        Source: r.source === "walk_in" ? "Walk-in" : "Online",
        Registered: formatDate(r.createdAt),
      }))
    );
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "VBX 2027");
    XLSX.writeFile(book, `VBX2027-registrations-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const filterBtn = (key: Filter, label: string, count: number) => (
    <button
      type="button"
      onClick={() => {
        setFilter(key);
        setPage(1);
      }}
      className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-colors ${
        filter === key
          ? "border-[#0A4DA2] bg-[#0A4DA2]/10 text-[#0A4DA2]"
          : "border-transparent text-gray-600 dark:text-gray-400 hover:border-gray-300"
      }`}
    >
      {label} <span className="opacity-70">({count})</span>
    </button>
  );

  return (
    <Layout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <PageTitle>VBX 2027 — Registrations</PageTitle>
          <p className="-mt-3 text-sm text-gray-600 dark:text-gray-400">
            View attendees, resend tickets, check people in on the day, or free up a seat.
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
            onClick={() => setWalkInOpen(true)}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border-2 border-[#0A4DA2] text-[#0A4DA2] text-sm font-semibold hover:bg-[#0A4DA2]/5"
          >
            <UserPlus className="w-4 h-4" /> Add walk-in
          </button>
          <button
            type="button"
            onClick={exportExcel}
            disabled={!filtered.length}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-[#0A4DA2] text-white text-sm font-semibold hover:bg-[#083e84] disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-lg p-5 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            className="w-full h-12 pl-12 pr-10 rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 outline-none focus:border-[#0A4DA2]"
            placeholder="Search by name, email, phone or reference..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {filterBtn("all", "All", rows.length)}
          {filterBtn("checkedIn", "Checked in", checkedInCount)}
          {filterBtn("notCheckedIn", "Not checked in", rows.length - checkedInCount)}
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-lg overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide font-bold text-gray-600 dark:text-gray-400 border-b-2 border-gray-200 dark:border-gray-700">
                <th className="py-4 px-4">#</th>
                <th className="py-4 px-4">Reference</th>
                <th className="py-4 px-4">Full name</th>
                <th className="py-4 px-4">Email</th>
                <th className="py-4 px-4">Phone</th>
                <th className="py-4 px-4">Most interested in</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Registered</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading registrations...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-gray-500">
                    No registrations found.
                  </td>
                </tr>
              ) : (
                paginated.map((r, i) => (
                  <tr
                    key={r.id}
                    className="border-b border-gray-100 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/40"
                  >
                    <td className="py-3 px-4">{(page - 1) * ITEMS_PER_PAGE + i + 1}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#0A4DA2]">{r.referenceNumber}</td>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                      {r.fullName}
                      {r.source === "walk_in" && (
                        <span className="ml-2 align-middle px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-purple-100 text-purple-700">
                          Walk-in
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">{r.email || "—"}</td>
                    <td className="py-3 px-4">{r.phoneNumber}</td>
                    <td className="py-3 px-4">{r.primaryInterest || "—"}</td>
                    <td className="py-3 px-4">
                      {r.checkedInAt ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                          Checked in
                        </span>
                      ) : r.confirmationSentAt ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                          Ticket sent
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                          Email pending
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1">
                        <button
                          title="View"
                          onClick={() => setViewing(r)}
                          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          title={r.checkedInAt ? "Undo check-in" : "Check in"}
                          disabled={busyId === r.id}
                          onClick={() => toggleCheckIn(r)}
                          className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 disabled:opacity-40"
                        >
                          {r.checkedInAt ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button
                          title="Resend ticket"
                          disabled={busyId === r.id}
                          onClick={() => resend(r)}
                          className="p-2 rounded-lg text-[#0A4DA2] hover:bg-blue-50 dark:hover:bg-gray-700 disabled:opacity-40"
                        >
                          {busyId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                        <button
                          title="Delete"
                          onClick={() => setDeleting(r)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-gray-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > ITEMS_PER_PAGE && (
          <div className="p-4 border-t border-gray-100 dark:border-gray-700">
            <Pagination
              totalResults={filtered.length}
              resultsPerPage={ITEMS_PER_PAGE}
              onChange={setPage}
              label="Registrations navigation"
            />
          </div>
        )}
      </div>

      {/* View modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setViewing(null)}>
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0A4DA2] text-white p-6 flex items-start justify-between">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-white/70">VBX 2027 attendee</p>
                <h3 className="text-xl font-bold mt-1">{viewing.fullName}</h3>
                <p className="font-mono text-sm text-white/80">{viewing.referenceNumber}</p>
              </div>
              <button onClick={() => setViewing(null)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <DetailRow label="Email" value={viewing.email} />
              <DetailRow label="Phone" value={viewing.phoneNumber} />
              <DetailRow label="Gender" value={viewing.gender} />
              <DetailRow label="Age range" value={viewing.ageRange} />
              <DetailRow label="Describes them" value={viewing.occupation} />
              <DetailRow label="Most interested in" value={viewing.primaryInterest} />
              <DetailRow label="Hopes to gain" value={viewing.expectations} />
              <DetailRow label="Heard via" value={viewing.hearAbout} />
              <DetailRow label="Photo consent" value={viewing.photoConsent} />
              <DetailRow label="Ticket emailed" value={formatDate(viewing.confirmationSentAt)} />
              <DetailRow label="Checked in" value={formatDate(viewing.checkedInAt)} />
              <DetailRow label="Registered" value={formatDate(viewing.createdAt)} />

              <h4 className="mt-6 mb-1 text-xs font-black tracking-[0.2em] uppercase text-[#0A4DA2]">2027 Goal Card</h4>
              {viewing.goalCard ? (
                <>
                  <DetailRow label="Word for 2027" value={viewing.goalCard.wordForYear} />
                  {viewing.goalCard.goals.map((g, i) => (
                    <DetailRow key={i} label={`Goal ${i + 1}`} value={g} />
                  ))}
                  <DetailRow
                    label="Check-ins"
                    value={Object.entries(viewing.goalCard.quarterlyCheckins)
                      .filter(([, c]) => c.onTrack.length || c.note)
                      .map(([q, c]) => `${q}: ${c.onTrack.length ? "goals " + c.onTrack.join(", ") : "none"} on track${c.note ? " — " + c.note : ""}`)
                      .join(" · ") || "—"}
                  />
                  <DetailRow
                    label="Consent"
                    value={viewing.goalCard.consent ? `Yes — signed "${viewing.goalCard.signature || ""}" ${viewing.goalCard.signedOn || ""}` : "No"}
                  />
                </>
              ) : (
                <p className="text-sm text-gray-500 py-2">Not filled yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-800 shadow-2xl p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete registration?</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              <strong>{deleting.fullName}</strong> ({deleting.referenceNumber}) will be removed and their seat
              freed for someone else. This cannot be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeleting(null)}
                className="flex-1 h-12 rounded-2xl border-2 border-gray-200 dark:border-gray-600 font-semibold text-gray-700 dark:text-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={busyId === deleting.id}
                className="flex-1 h-12 rounded-2xl bg-red-600 text-white font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === deleting.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <WalkInModal
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        onCreated={(r) => setRows((prev) => [r, ...prev])}
      />

      <div className="pb-20" />
    </Layout>
  );
}
