import { useCallback, useEffect, useMemo, useState } from "react";
import AppShell from "./components/AppShell";
import HomeDashboardPage from "./components/HomeDashboardPage";
import EmergencyReportForm from "./components/EmergencyReportForm";
import AIAssistant, { type AIPrefillRequest } from "./components/AIAssistant";
import LiveAlertsPage from "./components/LiveAlertsPage";
import EmergencyDashboard from "./components/EmergencyDashboard";
import EmergencyContactsPage from "./components/EmergencyContactsPage";
import LanguageSettingsPage from "./components/LanguageSettingsPage";
import AboutSafeResQPage from "./components/AboutSafeResQPage";
import {
  INITIAL_DEMO_REPORTS,
  LOCATION_STORAGE_KEY,
  PRESET_LOCATIONS,
  STORAGE_KEY,
} from "./data/sampleData";
import {
  getLanguageByCode,
  suggestLanguageForLocation,
  type LanguageCode,
} from "./data/languages";
import { isValidPageId, type PageId } from "./types/navigation";
import type {
  EmergencyReport,
  KnowledgeBaseEntry,
  ReportStatus,
} from "./types/emergency";

const LANGUAGE_STORAGE_KEY = "saferesq_preferred_language_v1";

function loadStoredReports(): EmergencyReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_REPORTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as EmergencyReport[];
    }
    return INITIAL_DEMO_REPORTS;
  } catch {
    return INITIAL_DEMO_REPORTS;
  }
}

function loadStoredLocation(): string {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw : PRESET_LOCATIONS[0];
  } catch {
    return PRESET_LOCATIONS[0];
  }
}

function loadStoredLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return (raw as LanguageCode) || "en";
  } catch {
    return "en";
  }
}

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#/, "").trim();
  return isValidPageId(hash) ? hash : "home";
}

export default function App() {
  const [reports, setReports] = useState<EmergencyReport[]>(loadStoredReports);
  const [activeLocation, setActiveLocation] =
    useState<string>(loadStoredLocation);
  const [languageCode, setLanguageCode] =
    useState<LanguageCode>(loadStoredLanguage);
  const [dismissedRegion, setDismissedRegion] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const [trackedReportId, setTrackedReportId] = useState<string | null>(null);
  const [aiPrefill, setAiPrefill] = useState<AIPrefillRequest | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handleQuotaExceeded);
    return () =>
      window.removeEventListener("gmp-quota-exceeded", handleQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch {
      // Fallback: strip older image thumbnails if localStorage quota is full
      try {
        const trimmed = reports.map((r, idx) =>
          idx === 0 ? r : { ...r, imageDataUrl: undefined }
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // Ignore storage quota issues safely
      }
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, activeLocation);
    } catch {
      // Ignore storage quota issues safely
    }
  }, [activeLocation]);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);
    } catch {
      // Ignore storage quota issues safely
    }
  }, [languageCode]);

  const selectedLanguage = useMemo(
    () => getLanguageByCode(languageCode),
    [languageCode]
  );

  const rawSuggestion = useMemo(
    () => suggestLanguageForLocation(activeLocation),
    [activeLocation]
  );

  const visibleSuggestion =
    rawSuggestion && rawSuggestion.regionLabel !== dismissedRegion
      ? rawSuggestion
      : null;

  const navigateTo = useCallback((page: PageId) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSubmitReport = (
    payload: Omit<
      EmergencyReport,
      "id" | "status" | "createdAt" | "statusHistory"
    >
  ): EmergencyReport => {
    const randomCode = Math.floor(4200 + Math.random() * 5700);
    const nowIso = new Date().toISOString();
    const created: EmergencyReport = {
      id: `SRQ-${randomCode}`,
      reporterName: payload.reporterName,
      emergencyType: payload.emergencyType,
      location: payload.location,
      landmark: payload.landmark,
      city: payload.city,
      coordinates: payload.coordinates,
      latitude: payload.latitude,
      longitude: payload.longitude,
      readableAddress: payload.readableAddress,
      locationSource: payload.locationSource,
      description: payload.description,
      reportLanguage: payload.reportLanguage ?? languageCode,
      translationStatus: "none",
      categoryDetails: payload.categoryDetails,
      imageDataUrl: payload.imageDataUrl,
      imageAnalysis: payload.imageAnalysis,
      status: "Logged Locally",
      createdAt: nowIso,
      statusHistory: [
        {
          status: "Logged Locally",
          timestamp: nowIso,
          note: `${payload.emergencyType} workflow report saved locally (${getLanguageByCode(payload.reportLanguage ?? languageCode).name}).`,
        },
      ],
      isSample: false,
    };
    setReports((prev) => [created, ...prev]);
    setTrackedReportId(created.id);
    return created;
  };

  const handleUpdateStatus = (id: string, status: ReportStatus) => {
    const nowIso = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.status === status) return item;
        const existingHistory = item.statusHistory ?? [
          {
            status: item.status,
            timestamp: item.createdAt,
            note: "Initial local report.",
          },
        ];
        return {
          ...item,
          status,
          statusHistory: [
            ...existingHistory,
            {
              status,
              timestamp: nowIso,
              note: `Status updated to ${status} in local dashboard.`,
            },
          ],
        };
      })
    );
  };

  const handleUpdateTranslation = (
    id: string,
    englishTranslation: string,
    translationStatus: "machine" | "corrected"
  ) => {
    setReports((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, englishTranslation, translationStatus }
          : item
      )
    );
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => prev.filter((item) => item.id !== id));
    if (trackedReportId === id) {
      setTrackedReportId(null);
    }
  };

  const handleResetDemoData = () => {
    setReports(INITIAL_DEMO_REPORTS);
  };

  const handleInspectReport = (reportId: string) => {
    setTrackedReportId(reportId);
    navigateTo("track");
  };

  const handleAskAIForReport = (report: EmergencyReport) => {
    const fullLoc = [
      report.location,
      report.landmark ? `near ${report.landmark}` : null,
      report.city,
    ]
      .filter(Boolean)
      .join(", ");

    setAiPrefill({
      query: `${report.emergencyType} incident at ${fullLoc}: ${report.description}`,
      emergencyType: report.emergencyType,
      location: fullLoc,
      categoryDetails: report.categoryDetails,
      nonce: Date.now(),
    });
    navigateTo("assistant");
  };

  const handleAskAIWithGuide = (entry: KnowledgeBaseEntry) => {
    setAiPrefill({
      query: `I need simple step-by-step safety guidance for a ${entry.category} emergency (${entry.title}).`,
      emergencyType: entry.category,
      location: activeLocation,
      nonce: Date.now(),
    });
    navigateTo("assistant");
  };

  const renderActivePage = () => {
    switch (activePage) {
      case "home":
        return (
          <HomeDashboardPage
            reports={reports}
            activeLocation={activeLocation}
            selectedLanguage={selectedLanguage}
            suggestion={visibleSuggestion}
            onUpdateLocation={(loc) => {
              setActiveLocation(loc);
              setDismissedRegion(null);
            }}
            onAcceptSuggestion={(code) => {
              setLanguageCode(code);
              setDismissedRegion(null);
            }}
            onDismissSuggestion={() => {
              if (rawSuggestion) {
                setDismissedRegion(rawSuggestion.regionLabel);
              }
            }}
            onNavigate={navigateTo}
            onInspectReport={handleInspectReport}
            onAskAIForReport={handleAskAIForReport}
          />
        );
      case "report":
        return (
          <EmergencyReportForm
            activeLocation={activeLocation}
            selectedLanguage={selectedLanguage}
            onUpdateLocation={(loc) => {
              setActiveLocation(loc);
              setDismissedRegion(null);
            }}
            onSubmitReport={handleSubmitReport}
            onGoToDashboard={() => navigateTo("track")}
            onAskAIForReport={handleAskAIForReport}
          />
        );
      case "assistant":
        return (
          <AIAssistant
            activeLocation={activeLocation}
            selectedLanguage={selectedLanguage}
            prefillRequest={aiPrefill}
          />
        );
      case "alerts":
        return <LiveAlertsPage />;
      case "track":
        return (
          <EmergencyDashboard
            reports={reports}
            highlightedReportId={trackedReportId}
            onClearHighlight={() => setTrackedReportId(null)}
            onUpdateStatus={handleUpdateStatus}
            onUpdateTranslation={handleUpdateTranslation}
            onDeleteReport={handleDeleteReport}
            onResetDemoData={handleResetDemoData}
            onAskAIForReport={handleAskAIForReport}
            onGoToReport={() => navigateTo("report")}
          />
        );
      case "contacts":
        return <EmergencyContactsPage />;
      case "language":
        return (
          <LanguageSettingsPage
            selectedLanguage={selectedLanguage}
            activeLocation={activeLocation}
            suggestion={visibleSuggestion}
            onSelectLanguage={(code) => setLanguageCode(code)}
            onAcceptSuggestion={(code) => {
              setLanguageCode(code);
              setDismissedRegion(null);
            }}
            onDismissSuggestion={() => {
              if (rawSuggestion) {
                setDismissedRegion(rawSuggestion.regionLabel);
              }
            }}
          />
        );
      case "about":
        return (
          <AboutSafeResQPage
            selectedLanguage={selectedLanguage}
            onAskAIWithGuide={handleAskAIWithGuide}
          />
        );
    }
  };

  return (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AppShell
        activePage={activePage}
        onNavigate={navigateTo}
        selectedLanguage={selectedLanguage}
      >
        {renderActivePage()}
      </AppShell>
    </>
  );
}
