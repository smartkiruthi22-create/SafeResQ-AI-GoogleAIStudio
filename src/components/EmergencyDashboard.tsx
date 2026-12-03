import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  AlertTriangle,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Flame,
  HeartPulse,
  History,
  Languages,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  SearchCheck,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
} from "lucide-react";
import type {
  EmergencyReport,
  EmergencyType,
  ReportStatus,
} from "../types/emergency";
import { EMERGENCY_TYPE_LIST } from "../data/sampleData";
import { getLanguageByCode } from "../data/languages";
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from "../utils/speech";
import InteractiveLocationMap from "./InteractiveLocationMap";

interface EmergencyDashboardProps {
  reports: EmergencyReport[];
  highlightedReportId?: string | null;
  onClearHighlight?: () => void;
  onUpdateStatus: (id: string, status: ReportStatus) => void;
  onUpdateTranslation: (
    id: string,
    englishTranslation: string,
    translationStatus: "machine" | "corrected"
  ) => void;
  onDeleteReport: (id: string) => void;
  onResetDemoData: () => void;
  onAskAIForReport: (report: EmergencyReport) => void;
  onGoToReport: () => void;
}

const STATUS_OPTIONS: ("All" | ReportStatus)[] = [
  "All",
  "Logged Locally",
  "Under Review",
  "Resolved",
];

function getTypeIcon(type: EmergencyType) {
  switch (type) {
    case "Flood":
      return <Waves className="w-4 h-4 text-blue-600 shrink-0" />;
    case "Fire":
      return <Flame className="w-4 h-4 text-orange-600 shrink-0" />;
    case "Road Accident":
      return <Car className="w-4 h-4 text-amber-600 shrink-0" />;
    case "Medical Emergency":
      return <HeartPulse className="w-4 h-4 text-rose-600 shrink-0" />;
    case "Earthquake":
      return <Activity className="w-4 h-4 text-indigo-600 shrink-0" />;
    case "Cyclone":
      return <Wind className="w-4 h-4 text-sky-600 shrink-0" />;
    case "Other Emergencies":
      return <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />;
  }
}

function getStatusIndicator(status: ReportStatus) {
  switch (status) {
    case "Logged Locally":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Logged Locally
        </span>
      );
    case "Under Review":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          Under Review
        </span>
      );
    case "Resolved":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Resolved
        </span>
      );
  }
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EmergencyDashboard({
  reports,
  highlightedReportId,
  onClearHighlight,
  onUpdateStatus,
  onUpdateTranslation,
  onDeleteReport,
  onResetDemoData,
  onAskAIForReport,
  onGoToReport,
}: EmergencyDashboardProps) {
  const [lookupInput, setLookupInput] = useState(highlightedReportId ?? "");
  const [activeTrackedId, setActiveTrackedId] = useState<string | null>(
    highlightedReportId ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ReportStatus>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | EmergencyType>("All");
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (highlightedReportId) {
      setLookupInput(highlightedReportId);
      setActiveTrackedId(highlightedReportId);
    }
  }, [highlightedReportId]);

  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const [editingTranslationId, setEditingTranslationId] = useState<
    string | null
  >(null);
  const [translationDraft, setTranslationDraft] = useState("");
  const [speakingReportId, setSpeakingReportId] = useState<string | null>(null);

  const ttsSupported = isSpeechSynthesisSupported();

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusFilter !== "All" && report.status !== statusFilter) return false;
      if (typeFilter !== "All" && report.emergencyType !== typeFilter)
        return false;
      if (!q) return true;
      const detailsText = report.categoryDetails
        ? Object.values(report.categoryDetails).join(" ").toLowerCase()
        : "";
      return (
        report.id.toLowerCase().includes(q) ||
        report.reporterName.toLowerCase().includes(q) ||
        report.location.toLowerCase().includes(q) ||
        (report.landmark?.toLowerCase().includes(q) ?? false) ||
        (report.city?.toLowerCase().includes(q) ?? false) ||
        report.description.toLowerCase().includes(q) ||
        (report.englishTranslation?.toLowerCase().includes(q) ?? false) ||
        report.emergencyType.toLowerCase().includes(q) ||
        detailsText.includes(q)
      );
    });
  }, [reports, searchQuery, statusFilter, typeFilter]);

  const counts = useMemo(() => {
    return {
      total: reports.length,
      logged: reports.filter((r) => r.status === "Logged Locally").length,
      review: reports.filter((r) => r.status === "Under Review").length,
      resolved: reports.filter((r) => r.status === "Resolved").length,
    };
  }, [reports]);

  const handleTranslateForAdmin = async (report: EmergencyReport) => {
    setTranslatingId(report.id);
    setTranslationError(null);
    const langInfo = getLanguageByCode(report.reportLanguage);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: report.description,
          sourceLanguageName: `${langInfo.name} (${langInfo.nativeName})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Translation failed.");
      }
      onUpdateTranslation(report.id, data.englishTranslation, "machine");
    } catch (err: unknown) {
      setTranslationError({
        id: report.id,
        message:
          err instanceof Error
            ? err.message
            : "Unable to translate automatically.",
      });
    } finally {
      setTranslatingId(null);
    }
  };

  const handleStartEditTranslation = (report: EmergencyReport) => {
    setEditingTranslationId(report.id);
    setTranslationDraft(report.englishTranslation ?? report.description);
    setTranslationError(null);
  };

  const handleSaveTranslationCorrection = (id: string) => {
    const trimmed = translationDraft.trim();
    if (trimmed.length >= 2) {
      onUpdateTranslation(id, trimmed, "corrected");
      setEditingTranslationId(null);
    }
  };

  const handleToggleSpeakReport = (report: EmergencyReport) => {
    if (speakingReportId === report.id) {
      stopSpeaking();
      setSpeakingReportId(null);
      return;
    }
    const langInfo = getLanguageByCode(report.reportLanguage);
    setSpeakingReportId(report.id);
    const started = speakText({
      text: `${report.emergencyType}. ${report.location}. ${report.description}`,
      bcp47: langInfo.bcp47,
      onEnd: () => setSpeakingReportId(null),
    });
    if (!started) setSpeakingReportId(null);
  };

  const trackedReport = useMemo(() => {
    if (!activeTrackedId) return null;
    const normalized = activeTrackedId.trim().toLowerCase();
    return (
      reports.find((r) => r.id.toLowerCase() === normalized) ?? null
    );
  }, [activeTrackedId, reports]);

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    setActiveTrackedId(trimmed.length > 0 ? trimmed : null);
  };

  const handleClearTracked = () => {
    setLookupInput("");
    setActiveTrackedId(null);
    onClearHighlight?.();
  };

  return (
    <div className="space-y-6">
      {/* Dedicated Unique Report ID Lookup Card */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <SearchCheck className="w-5 h-5 text-teal-700 shrink-0" />
            Track Emergency Report by Unique ID
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Enter a unique report ID (such as{" "}
            <span className="font-mono font-semibold text-slate-800">
              SRQ-4115
            </span>
            ) to inspect its current status, location details, and timeline.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <form
            onSubmit={handleLookupSubmit}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Unique Report ID (e.g., SRQ-4115, SRQ-4112)..."
                aria-label="Unique Report ID"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl shadow-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              Track ID
            </button>
            {activeTrackedId && (
              <button
                type="button"
                onClick={handleClearTracked}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </form>

          {/* Quick Report IDs */}
          {reports.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">
                Quick lookup:
              </span>
              {reports.slice(0, 5).map((r) => {
                const isSelected =
                  activeTrackedId?.toLowerCase() === r.id.toLowerCase();
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setLookupInput(r.id);
                      setActiveTrackedId(r.id);
                    }}
                    className={`px-2.5 py-1 font-mono text-xs font-semibold rounded-md border transition-colors cursor-pointer tabular-nums ${
                      isSelected
                        ? "bg-teal-700 border-teal-700 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-400"
                    }`}
                  >
                    {r.id}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tracked Report Result */}
          {activeTrackedId && !trackedReport && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              No local report found matching ID{" "}
              <span className="font-mono font-bold">{activeTrackedId}</span>.
              Check the ID or select one from the log below.
            </div>
          )}

          {trackedReport && (() => {
            const reportLang = getLanguageByCode(trackedReport.reportLanguage);
            const historyEntries = trackedReport.statusHistory ?? [
              {
                status: trackedReport.status,
                timestamp: trackedReport.createdAt,
                note: "Report recorded locally.",
              },
            ];
            return (
              <div className="p-5 rounded-xl bg-teal-50/40 border border-teal-200/80 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-teal-200/60">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {trackedReport.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        {getTypeIcon(trackedReport.emergencyType)}
                        {trackedReport.emergencyType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{reportLang.nativeName}</span>
                    </div>
                    <p className="font-display text-base font-bold text-slate-900">
                      {trackedReport.reporterName} — {trackedReport.location}
                      {trackedReport.city ? `, ${trackedReport.city}` : ""}
                    </p>
                    {trackedReport.landmark && (
                      <p className="text-xs text-slate-600">
                        Landmark: {trackedReport.landmark}
                        {trackedReport.coordinates
                          ? ` · GPS: ${trackedReport.coordinates}`
                          : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusIndicator(trackedReport.status)}
                    <select
                      value={trackedReport.status}
                      onChange={(e) =>
                        onUpdateStatus(
                          trackedReport.id,
                          e.target.value as ReportStatus
                        )
                      }
                      aria-label={`Update status for ${trackedReport.id}`}
                      className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 cursor-pointer"
                    >
                      <option value="Logged Locally">Logged Locally</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onAskAIForReport(trackedReport)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-white border border-teal-200 hover:bg-teal-50 rounded-lg cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Guide
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 space-y-3">
                    {(trackedReport.imageDataUrl || trackedReport.imageAnalysis) && (
                      <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row gap-3 items-start">
                        {trackedReport.imageDataUrl && (
                          <img
                            src={trackedReport.imageDataUrl}
                            alt={`Uploaded photo for ${trackedReport.id}`}
                            className="w-full sm:w-36 h-24 object-cover rounded-md border border-slate-200 shrink-0"
                          />
                        )}
                        {trackedReport.imageAnalysis && (
                          <div className="space-y-1 text-xs">
                            <p className="font-semibold text-teal-800">
                              AI Vision: {trackedReport.imageAnalysis.detectedCategory} ({trackedReport.imageAnalysis.confidence})
                            </p>
                            <p className="text-slate-700 leading-snug">
                              {trackedReport.imageAnalysis.visualSummary}
                            </p>
                            {trackedReport.imageAnalysis.englishSummary &&
                              trackedReport.imageAnalysis.englishSummary !==
                                trackedReport.imageAnalysis.visualSummary && (
                                <p className="text-[11px] text-slate-500 leading-snug">
                                  English (Admin):{" "}
                                  {trackedReport.imageAnalysis.englishSummary}
                                </p>
                              )}
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-xs font-semibold text-slate-500">
                      Reported Description ({reportLang.name})
                    </p>
                    <p
                      lang={reportLang.code}
                      className="text-sm text-slate-800 leading-relaxed bg-white p-3.5 rounded-lg border border-slate-200"
                    >
                      {trackedReport.description}
                    </p>
                    {trackedReport.englishTranslation && (
                      <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                        <p className="text-[11px] font-semibold text-amber-800">
                          {trackedReport.translationStatus === "corrected"
                            ? "Verified English (Admin)"
                            : "Machine-generated English translation"}
                        </p>
                        <p className="text-xs text-slate-700">
                          {trackedReport.englishTranslation}
                        </p>
                      </div>
                    )}

                    {typeof trackedReport.latitude === "number" &&
                      typeof trackedReport.longitude === "number" && (
                        <InteractiveLocationMap
                          latitude={trackedReport.latitude}
                          longitude={trackedReport.longitude}
                          readableAddress={
                            trackedReport.readableAddress || trackedReport.location
                          }
                          languageCode={trackedReport.reportLanguage}
                          readOnly
                          heightClassName="h-44"
                        />
                      )}
                  </div>

                  <div className="lg:col-span-5 space-y-2">
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-teal-700" />
                      Status Timeline ({historyEntries.length})
                    </p>
                    <ol className="space-y-2 bg-white p-3.5 rounded-lg border border-slate-200">
                      {historyEntries.map((h, idx) => (
                        <li
                          key={idx}
                          className="text-xs leading-snug pb-2 last:pb-0 border-b last:border-b-0 border-slate-100"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {h.status}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                              {formatDateTime(h.timestamp)}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{h.note}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Centralized Emergency Dashboard &amp; Admin Translation Log
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Track multi-disaster reports, regional-language submissions,
            editable English admin translations, and status timelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Dataset
          </button>
          <button
            type="button"
            onClick={onGoToReport}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 shadow-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            New Report
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-200 bg-slate-50/40 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="px-6 py-3.5">
          <p className="text-xs text-slate-500">Total Reports (Local)</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="px-6 py-3.5 border-l border-slate-200 sm:border-l-0">
          <p className="text-xs text-slate-500">Logged Locally</p>
          <p className="font-mono text-lg font-semibold text-teal-700 tabular-nums">
            {counts.logged}
          </p>
        </div>
        <div className="px-6 py-3.5">
          <p className="text-xs text-slate-500">Under Review</p>
          <p className="font-mono text-lg font-semibold text-amber-700 tabular-nums">
            {counts.review}
          </p>
        </div>
        <div className="px-6 py-3.5 border-l border-slate-200 sm:border-l-0">
          <p className="text-xs text-slate-500">Resolved</p>
          <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {counts.resolved}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {STATUS_OPTIONS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, language, location..."
              aria-label="Search emergency reports"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "All" | EmergencyType)
            }
            aria-label="Filter by emergency category"
            className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
          >
            <option value="All">All 7 Categories</option>
            {EMERGENCY_TYPE_LIST.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredReports.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-slate-900">
            No emergency reports match your filters
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Try clearing your search query or switching categories, or submit a
            new demonstration report.
          </p>
          <div className="pt-2 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setTypeFilter("All");
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={onGoToReport}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              Log First Entry
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Data Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-6 pr-3">ID &amp; Time</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Incident &amp; Admin English View</th>
                  <th className="py-3 px-3">Location Details</th>
                  <th className="py-3 px-3">Local Status</th>
                  <th className="py-3 pl-3 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredReports.map((report) => {
                  const isExpanded = expandedHistoryId === report.id;
                  const reportLang = getLanguageByCode(report.reportLanguage);
                  const isRegional = reportLang.code !== "en";
                  const isEditingThis = editingTranslationId === report.id;
                  const isTranslatingThis = translatingId === report.id;
                  const historyEntries = report.statusHistory ?? [
                    {
                      status: report.status,
                      timestamp: report.createdAt,
                      note: "Report recorded locally.",
                    },
                  ];

                  return (
                    <tr
                      key={report.id}
                      className="hover:bg-slate-50/80 transition-colors align-top"
                    >
                      <td className="py-4 pl-6 pr-3 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {report.id}
                        </p>
                        <p className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                          {formatDateTime(report.createdAt)}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {report.isSample ? "Demo dataset" : "User entry"} ·{" "}
                          {reportLang.nativeName}
                        </p>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                          {getTypeIcon(report.emergencyType)}
                          {report.emergencyType}
                        </span>
                      </td>

                      <td className="py-4 px-3 max-w-md space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-slate-900 text-sm">
                            {report.reporterName}
                          </p>
                          {ttsSupported && (
                            <button
                              type="button"
                              onClick={() => handleToggleSpeakReport(report)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline cursor-pointer"
                            >
                              {speakingReportId === report.id ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5" />
                                  Stop
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  Listen
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <p
                          lang={reportLang.code}
                          className="text-xs text-slate-700 leading-relaxed"
                        >
                          {report.description}
                        </p>

                        {(report.imageDataUrl || report.imageAnalysis) && (
                          <div className="flex items-center gap-2.5 pt-1">
                            {report.imageDataUrl && (
                              <img
                                src={report.imageDataUrl}
                                alt={`Thumbnail for ${report.id}`}
                                className="w-12 h-9 object-cover rounded border border-slate-200 shrink-0"
                              />
                            )}
                            {report.imageAnalysis && (
                              <span className="text-[11px] font-medium text-teal-700">
                                AI Vision: {report.imageAnalysis.detectedCategory} ({report.imageAnalysis.confidence})
                              </span>
                            )}
                          </div>
                        )}

                        {report.categoryDetails &&
                          Object.keys(report.categoryDetails).length > 0 && (
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              {Object.entries(report.categoryDetails)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(" · ")}
                            </p>
                          )}

                        {/* Admin English Translation Box for Regional Reports */}
                        {(isRegional || report.englishTranslation) && (
                          <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                            {report.englishTranslation && !isEditingThis && (
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                  <span
                                    className={`font-semibold ${
                                      report.translationStatus === "corrected"
                                        ? "text-emerald-700"
                                        : "text-amber-800"
                                    }`}
                                  >
                                    {report.translationStatus === "corrected"
                                      ? "Verified / Corrected English (Admin)"
                                      : "Machine-generated English translation (Verify)"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStartEditTranslation(report)
                                    }
                                    className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    Correct
                                  </button>
                                </div>
                                <p className="text-xs text-slate-800 bg-teal-50/50 px-2.5 py-2 rounded-md leading-relaxed">
                                  {report.englishTranslation}
                                </p>
                              </div>
                            )}

                            {isEditingThis && (
                              <div className="space-y-2">
                                <textarea
                                  rows={2}
                                  value={translationDraft}
                                  onChange={(e) =>
                                    setTranslationDraft(e.target.value)
                                  }
                                  aria-label="Edit English translation"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-teal-400 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSaveTranslationCorrection(report.id)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" />
                                    Save Correction
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingTranslationId(null)
                                    }
                                    className="px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            {!report.englishTranslation && !isEditingThis && (
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isTranslatingThis}
                                  onClick={() =>
                                    void handleTranslateForAdmin(report)
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md cursor-pointer disabled:opacity-50"
                                >
                                  {isTranslatingThis ? (
                                    <>
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                      Translating...
                                    </>
                                  ) : (
                                    <>
                                      <Languages className="w-3 h-3" />
                                      Translate to English (Admin)
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStartEditTranslation(report)
                                  }
                                  className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  Add manual note
                                </button>
                              </div>
                            )}

                            {translationError?.id === report.id && (
                              <p className="text-[11px] text-red-600">
                                {translationError.message}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-3 max-w-[220px] space-y-1">
                        <div className="flex items-start gap-1.5 text-xs font-semibold text-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                          <span>
                            {report.location}
                            {report.city ? `, ${report.city}` : ""}
                          </span>
                        </div>
                        {report.landmark && (
                          <p className="text-[11px] text-slate-500 pl-5">
                            Landmark: {report.landmark}
                          </p>
                        )}
                        {report.coordinates && (
                          <p className="font-mono text-[11px] text-teal-700 pl-5 tabular-nums">
                            GPS: {report.coordinates}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <div className="space-y-1.5">
                          {getStatusIndicator(report.status)}
                          <div>
                            <select
                              value={report.status}
                              onChange={(e) =>
                                onUpdateStatus(
                                  report.id,
                                  e.target.value as ReportStatus
                                )
                              }
                              aria-label={`Change status for ${report.id}`}
                              className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
                            >
                              <option value="Logged Locally">
                                Logged Locally
                              </option>
                              <option value="Under Review">Under Review</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedHistoryId(isExpanded ? null : report.id)
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline cursor-pointer"
                          >
                            <History className="w-3 h-3" />
                            History ({historyEntries.length})
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="mt-2 pt-2 border-t border-slate-200 space-y-1.5 max-w-[200px] whitespace-normal">
                              {historyEntries.map((h, i) => (
                                <div key={i} className="text-[11px] leading-snug">
                                  <span className="font-semibold text-slate-800">
                                    {h.status}
                                  </span>{" "}
                                  <span className="font-mono text-slate-400 tabular-nums">
                                    · {formatDateTime(h.timestamp)}
                                  </span>
                                  <p className="text-slate-500">{h.note}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 pl-3 pr-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAskAIForReport(report)}
                            title="Get AI Safety Guidance"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            AI Guide
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteReport(report.id)}
                            aria-label={`Remove report ${report.id}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-200">
            {filteredReports.map((report) => {
              const reportLang = getLanguageByCode(report.reportLanguage);
              const isRegional = reportLang.code !== "en";
              const historyEntries = report.statusHistory ?? [
                {
                  status: report.status,
                  timestamp: report.createdAt,
                  note: "Report recorded locally.",
                },
              ];
              return (
                <div key={report.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {report.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateTime(report.createdAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{reportLang.nativeName}</span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-900 text-sm">
                        {report.reporterName}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 shrink-0">
                      {getTypeIcon(report.emergencyType)}
                      {report.emergencyType}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-start gap-1.5 text-xs font-medium text-slate-800">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                      <span>
                        {report.location}
                        {report.city ? `, ${report.city}` : ""}
                      </span>
                    </div>
                    {report.landmark && (
                      <p className="text-[11px] text-slate-500 pl-5">
                        Landmark: {report.landmark}
                      </p>
                    )}
                  </div>

                  <p
                    lang={reportLang.code}
                    className="text-xs text-slate-700 leading-relaxed"
                  >
                    {report.description}
                  </p>

                  {(report.imageDataUrl || report.imageAnalysis) && (
                    <div className="flex items-center gap-2.5">
                      {report.imageDataUrl && (
                        <img
                          src={report.imageDataUrl}
                          alt={`Thumbnail for ${report.id}`}
                          className="w-14 h-10 object-cover rounded border border-slate-200 shrink-0"
                        />
                      )}
                      {report.imageAnalysis && (
                        <span className="text-[11px] font-medium text-teal-700">
                          AI Vision: {report.imageAnalysis.detectedCategory} ({report.imageAnalysis.confidence})
                        </span>
                      )}
                    </div>
                  )}

                  {(isRegional || report.englishTranslation) && (
                    <div className="p-2.5 rounded-lg bg-teal-50/50 space-y-1.5">
                      {report.englishTranslation ? (
                        <>
                          <p className="text-[11px] font-semibold text-amber-800">
                            {report.translationStatus === "corrected"
                              ? "Verified English (Admin)"
                              : "Machine-generated English translation"}
                          </p>
                          <p className="text-xs text-slate-800">
                            {report.englishTranslation}
                          </p>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleTranslateForAdmin(report)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 cursor-pointer"
                        >
                          <Languages className="w-3.5 h-3.5" />
                          Translate to English (Admin)
                        </button>
                      )}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-500">
                    History: {historyEntries.length} update(s) · Latest:{" "}
                    {report.status}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={report.status}
                      onChange={(e) =>
                        onUpdateStatus(report.id, e.target.value as ReportStatus)
                      }
                      aria-label={`Change status for ${report.id}`}
                      className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700"
                    >
                      <option value="Logged Locally">Logged Locally</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAskAIForReport(report)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 rounded-md cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Guide
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        aria-label={`Remove report ${report.id}`}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
