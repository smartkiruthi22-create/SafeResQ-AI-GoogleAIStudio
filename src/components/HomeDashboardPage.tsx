import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  MapPin,
  MessageSquareHeart,
  PhoneCall,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { EmergencyReport, EmergencyType } from "../types/emergency";
import type { PageId } from "../types/navigation";
import type { LanguageCode, LanguageOption } from "../data/languages";
import { EMERGENCY_TYPE_LIST, SAMPLE_DISASTER_ALERTS } from "../data/sampleData";

interface HomeDashboardPageProps {
  reports: EmergencyReport[];
  activeLocation: string;
  selectedLanguage: LanguageOption;
  suggestion: {
    language: LanguageOption;
    regionLabel: string;
  } | null;
  onUpdateLocation: (loc: string) => void;
  onAcceptSuggestion: (code: LanguageCode) => void;
  onDismissSuggestion: () => void;
  onNavigate: (page: PageId) => void;
  onInspectReport: (reportId: string) => void;
  onAskAIForReport: (report: EmergencyReport) => void;
}

export default function HomeDashboardPage({
  reports,
  activeLocation,
  selectedLanguage,
  suggestion,
  onUpdateLocation,
  onAcceptSuggestion,
  onDismissSuggestion,
  onNavigate,
  onInspectReport,
  onAskAIForReport,
}: HomeDashboardPageProps) {
  const [imgError, setImgError] = useState(false);
  const [editingLocation, setEditingLocation] = useState(false);
  const [locationDraft, setLocationDraft] = useState(activeLocation);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  const stats = useMemo(() => {
    const active = reports.filter((r) => r.status !== "Resolved");
    const resolved = reports.filter((r) => r.status === "Resolved");
    const byCategory = EMERGENCY_TYPE_LIST.map((cat) => ({
      category: cat,
      count: reports.filter((r) => r.emergencyType === cat).length,
    }));
    return {
      total: reports.length,
      activeList: active,
      activeCount: active.length,
      resolvedCount: resolved.length,
      recentList: reports.slice(0, 5),
      byCategory,
      maxCatCount: Math.max(1, ...byCategory.map((b) => b.count)),
    };
  }, [reports]);

  const handleSaveLocation = () => {
    const trimmed = locationDraft.trim();
    if (trimmed.length >= 2) {
      onUpdateLocation(trimmed);
      setEditingLocation(false);
      setGeoNotice(null);
    }
  };

  const handleDetectCoordinates = () => {
    if (!navigator.geolocation) {
      setGeoNotice("Geolocation is unavailable. Please type your city or street.");
      return;
    }
    setGeoLoading(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const fallbackCoords = `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`;
        try {
          const res = await fetch("/api/geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "reverse",
              lat,
              lng,
              languageCode: selectedLanguage.code,
            }),
          });
          const data = await res.json();
          if (res.status === 429 || data?.quotaExceeded) {
            window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
          }
          const resolved =
            res.ok && data?.formattedAddress
              ? `${data.formattedAddress}`
              : fallbackCoords;
          setLocationDraft(resolved);
          onUpdateLocation(resolved);
        } catch {
          setLocationDraft(fallbackCoords);
          onUpdateLocation(fallbackCoords);
        } finally {
          setGeoLoading(false);
          setEditingLocation(false);
        }
      },
      () => {
        setGeoLoading(false);
        setGeoNotice("Location permission declined. Type your city or street directly.");
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  return (
    <div className="space-y-8">
      {/* Compact Obsidian & Teal Command Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#113134] text-white shadow-lg shadow-slate-950/15 border border-slate-800">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-blueprint-grid pointer-events-none"
        />
        <div className="relative p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold text-teal-300 tracking-wide">
                Multi-Disaster · 12 Indian Languages · Local Demo Hub
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight"
                style={{ textWrap: "balance" }}
              >
                Intelligent Emergency Response &amp; Multilingual Safety
                Guidance
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Navigate to dedicated pages for category-specific reporting,
                multilingual AI safety chat, sample disaster alerts, report ID
                tracking, and verified India 112 contacts.
              </p>
            </div>

            {/* Active Location Bar */}
            <div className="bg-white/8 backdrop-blur-md border border-white/15 rounded-xl p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-teal-200">
                  <MapPin className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span>Active Location</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDetectCoordinates}
                    disabled={geoLoading}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    {geoLoading ? "Detecting..." : "Use GPS"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocationDraft(activeLocation);
                      setEditingLocation((v) => !v);
                    }}
                    className="text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                  >
                    {editingLocation ? "Cancel" : "Change"}
                  </button>
                </div>
              </div>

              {editingLocation ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={locationDraft}
                    onChange={(e) => setLocationDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveLocation();
                    }}
                    placeholder="Enter street, district, or city..."
                    className="flex-1 px-3 py-1.5 text-sm bg-white border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                  <button
                    type="button"
                    onClick={handleSaveLocation}
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              ) : (
                <p className="text-sm font-semibold text-white truncate">
                  {activeLocation}
                </p>
              )}

              {geoNotice && (
                <p className="text-xs text-amber-200">{geoNotice}</p>
              )}
            </div>

            {/* Quick Page Jump CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate("report")}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-all cursor-pointer whitespace-nowrap"
              >
                Report Emergency
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("assistant")}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageSquareHeart className="w-4 h-4" />
                Open AI Assistant
              </button>

              <button
                type="button"
                onClick={() => onNavigate("track")}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-teal-200 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <SearchCheck className="w-4 h-4" />
                Track Report ID
              </button>
            </div>
          </motion.div>

          {/* Right Architectural Visual */}
          <div className="lg:col-span-5">
            <div className="h-52 sm:h-64 lg:h-full rounded-xl p-1.5 bg-white/10 border border-white/20">
              <div className="w-full h-full rounded-lg overflow-hidden bg-white">
                {!imgError ? (
                  <img
                    src="/src/assets/images/hero_civic_resilience_1796100575277.jpg"
                    alt="Isometric architectural civic emergency coordination hub"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full lg:h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-slate-800">
                    <ShieldCheck className="w-8 h-8 text-teal-700 mb-2" />
                    <p className="font-display font-bold text-sm">
                      SafeResQ AI Hub
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Non-forced Location Language Suggestion Banner */}
      {suggestion && suggestion.language.code !== selectedLanguage.code && (
        <div className="surface-card rounded-xl px-5 py-3.5 bg-teal-50/70 border-teal-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-800">
            <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              Regional language suggestion for{" "}
              <strong className="font-semibold">{suggestion.regionLabel}</strong>
              :{" "}
              <span
                lang={suggestion.language.code}
                className="font-semibold text-teal-800"
              >
                {suggestion.language.nativeName} ({suggestion.language.name})
              </span>
              . Optional—never forced.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAcceptSuggestion(suggestion.language.code)}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
            >
              Switch to {suggestion.language.nativeName}
            </button>
            <button
              type="button"
              onClick={onDismissSuggestion}
              aria-label="Keep current language"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Keep {selectedLanguage.name}
            </button>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            Total Local Reports
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Demo records stored locally
          </p>
        </div>

        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            Active Emergencies
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-teal-700 tabular-nums">
            {stats.activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Logged or under review
          </p>
        </div>

        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            Resolved Cases
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {stats.resolvedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Closed in demo tracker
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("alerts")}
          className="surface-card rounded-xl p-5 text-left hover:border-teal-400 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">
            Sample Disaster Alerts
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {SAMPLE_DISASTER_ALERTS.length}
          </p>
          <p className="mt-1 text-xs font-semibold text-teal-700">
            View Demo Alerts &rarr;
          </p>
        </button>
      </section>

      {/* Active Emergencies & Category Statistics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent & Active Reports (8 cols) */}
        <section className="lg:col-span-8 surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Active Emergencies &amp; Recent Reports
              </h3>
              <p className="text-xs text-slate-600">
                Latest local demonstration entries across disaster categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("track")}
              className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Track All Reports &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recentList.map((report) => (
              <div
                key={report.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {report.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-teal-700">
                      {report.emergencyType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {report.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {report.location}
                    {report.city ? `, ${report.city}` : ""}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-1">
                    {report.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAskAIForReport(report)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    AI Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectReport(report.id)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    Track
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Category Statistics & Quick Helplines (4 cols) */}
        <section className="lg:col-span-4 space-y-6">
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Reports by Category
              </h3>
              <p className="text-xs text-slate-500">
                Distribution across all 7 supported disaster workflows.
              </p>
            </div>

            <div className="space-y-3">
              {stats.byCategory.map((item) => {
                const pct = Math.round(
                  (item.count / stats.maxCatCount) * 100
                );
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {item.category}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-500 transition-all duration-300"
                        style={{ width: `${item.count > 0 ? Math.max(12, pct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3 bg-slate-50/70">
            <h3 className="font-display text-base font-bold text-slate-900">
              Immediate Voice Helplines
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reports saved here are for local demo tracking. For real
              emergencies, call India&apos;s official toll-free numbers:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg tabular-nums"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                112 Emergency
              </a>
              <button
                type="button"
                onClick={() => onNavigate("contacts")}
                className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-white border border-slate-200 hover:bg-teal-50 rounded-lg cursor-pointer"
              >
                All Contacts &rarr;
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
