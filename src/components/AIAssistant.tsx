import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  AlertOctagon,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Languages,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import type {
  AIAssistantResponse,
  AssistantQueryEntry,
  EmergencyType,
} from "../types/emergency";
import { EMERGENCY_TYPE_LIST, QUICK_AI_PROMPTS } from "../data/sampleData";
import type { LanguageOption } from "../data/languages";
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
} from "../utils/speech";

export interface AIPrefillRequest {
  query: string;
  emergencyType?: EmergencyType;
  location?: string;
  categoryDetails?: Record<string, string>;
  nonce: number;
}

interface AIAssistantProps {
  activeLocation: string;
  selectedLanguage: LanguageOption;
  prefillRequest: AIPrefillRequest | null;
}

function getUrgencyDisplay(urgency: AIAssistantResponse["urgency"]) {
  switch (urgency) {
    case "Critical":
      return {
        color: "text-red-700",
        icon: <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />,
        label: "Critical Urgency",
      };
    case "High":
      return {
        color: "text-orange-700",
        icon: <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />,
        label: "High Urgency",
      };
    case "Moderate":
      return {
        color: "text-amber-700",
        icon: <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />,
        label: "Moderate Urgency",
      };
    default:
      return {
        color: "text-teal-700",
        icon: <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />,
        label: "Low Urgency",
      };
  }
}

export default function AIAssistant({
  activeLocation,
  selectedLanguage,
  prefillRequest,
}: AIAssistantProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    EmergencyType | undefined
  >(undefined);
  const [loading, setLoading] = useState(false);
  const [pendingQuery, setPendingQuery] = useState<{
    text: string;
    category?: EmergencyType;
    location: string;
  } | null>(null);
  const [error, setError] = useState<{
    message: string;
    retryArgs: {
      text: string;
      hintType?: EmergencyType;
      locOverride?: string;
      detailsOverride?: Record<string, string>;
    };
  } | null>(null);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantQueryEntry[]>([]);
  const [adminExpandedIds, setAdminExpandedIds] = useState<
    Record<string, boolean>
  >({});

  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [speakingEntryId, setSpeakingEntryId] = useState<string | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const speechSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading, error]);

  const runGuidanceQuery = async (
    text: string,
    hintType?: EmergencyType,
    locOverride?: string,
    detailsOverride?: Record<string, string>
  ) => {
    const trimmed = text.trim();
    if (trimmed.length < 4) {
      setValidationError(
        "Please enter at least 4 characters describing the emergency situation."
      );
      return;
    }

    const effectiveLocation = locOverride ?? activeLocation;
    setValidationError(null);
    setError(null);
    setLoading(true);
    setPendingQuery({
      text: trimmed,
      category: hintType,
      location: effectiveLocation,
    });
    stopSpeaking();
    setSpeakingEntryId(null);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          emergencyType: hintType,
          location: effectiveLocation,
          categoryDetails: detailsOverride,
          languageCode: selectedLanguage.code,
          languageName: `${selectedLanguage.name} (${selectedLanguage.nativeName})`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error || "Unable to fetch AI emergency guidance right now."
        );
      }

      const entry: AssistantQueryEntry = {
        id: `AI-${Date.now()}`,
        query: trimmed,
        selectedCategory: hintType,
        location: effectiveLocation,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        response: data as AIAssistantResponse,
      };

      setMessages((prev) => [...prev, entry].slice(-12));
      setQuery("");
      setPendingQuery(null);
    } catch (err: unknown) {
      setError({
        message:
          err instanceof Error
            ? err.message
            : "Network error while contacting AI guidance service.",
        retryArgs: {
          text: trimmed,
          hintType,
          locOverride,
          detailsOverride,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (prefillRequest && prefillRequest.query) {
      setSelectedCategory(prefillRequest.emergencyType);
      void runGuidanceQuery(
        prefillRequest.query,
        prefillRequest.emergencyType,
        prefillRequest.location,
        prefillRequest.categoryDetails
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillRequest?.nonce]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runGuidanceQuery(query, selectedCategory);
  };

  const handleToggleVoiceQuery = () => {
    if (isListening) {
      stopVoiceRef.current?.();
      setIsListening(false);
      return;
    }
    setVoiceFeedback(null);
    setIsListening(true);
    stopVoiceRef.current = startVoiceRecognition({
      bcp47: selectedLanguage.bcp47,
      onTranscript: (text) => {
        setQuery((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
        setValidationError(null);
      },
      onError: (msg) => {
        setVoiceFeedback(msg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  };

  const handleToggleSpeakResponse = (entry: AssistantQueryEntry) => {
    if (speakingEntryId === entry.id) {
      stopSpeaking();
      setSpeakingEntryId(null);
      return;
    }
    const r = entry.response;
    const text = `${r.summary}. ${r.immediateSteps.join(". ")}. ${r.officialAdvisory}`;
    const started = speakText({
      text,
      bcp47: selectedLanguage.bcp47,
      onEnd: () => setSpeakingEntryId(null),
    });
    if (started) {
      setSpeakingEntryId(entry.id);
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    setSpeakingEntryId(null);
    setMessages([]);
    setPendingQuery(null);
    setError(null);
    setAdminExpandedIds({});
  };

  return (
    <div className="surface-card rounded-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            lang={selectedLanguage.code}
            className="font-display text-xl font-bold text-slate-900 flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-teal-700 shrink-0" />
            {selectedLanguage.ui.aiTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Active reply language:{" "}
            <strong className="font-semibold text-teal-800">
              {selectedLanguage.nativeName} ({selectedLanguage.name})
            </strong>{" "}
            · Location context: <span className="font-medium">{activeLocation}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            {selectedLanguage.ui.call112Label}
          </a>
        </div>
      </div>

      {/* Official Safety & Translation Notice */}
      <div className="px-6 py-2.5 bg-teal-50/60 border-b border-slate-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-700 leading-relaxed">
          <strong className="font-semibold text-slate-900">
            Safety &amp; Translation Notice:
          </strong>{" "}
          This assistant provides general safety steps only and never contacts
          dispatchers. Regional translations are machine-generated—call{" "}
          <span className="font-mono font-semibold text-teal-800">112</span> in
          real emergencies.
        </p>
      </div>

      {/* Scrollable Chat Thread */}
      <div className="p-5 sm:p-6 bg-slate-50/70 min-h-[360px] max-h-[600px] overflow-y-auto space-y-6">
        {/* Welcome / Empty Thread Message */}
        {messages.length === 0 && !loading && !error && (
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-teal-300 flex items-center justify-center shrink-0 shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-5 space-y-3 shadow-xs">
              <div className="space-y-1">
                <p className="font-display text-sm font-bold text-slate-900">
                  SafeResQ AI Safety Assistant
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Describe any emergency situation below—by typing or using Voice
                  Input—to receive calm, step-by-step safety instructions in{" "}
                  <strong>{selectedLanguage.nativeName}</strong>, plus an
                  optional English summary for responders.
                </p>
              </div>
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-slate-500">
                  Try a quick scenario:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_AI_PROMPTS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setSelectedCategory(preset.emergencyType);
                        void runGuidanceQuery(
                          preset.query,
                          preset.emergencyType
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium text-teal-900 bg-teal-50/80 hover:bg-teal-100 border border-teal-200/70 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Historical Conversation Turns */}
        {messages.map((entry) => {
          const r = entry.response;
          const urgencyInfo = getUrgencyDisplay(r.urgency);
          const showAdminEnglish = Boolean(adminExpandedIds[entry.id]);
          const isSpeakingThis = speakingEntryId === entry.id;

          return (
            <div key={entry.id} className="space-y-4">
              {/* User Chat Bubble */}
              <div className="flex items-start justify-end gap-2.5">
                <div className="max-w-xl bg-slate-900 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300">
                    {entry.selectedCategory && (
                      <span className="font-semibold text-teal-300">
                        {entry.selectedCategory}
                      </span>
                    )}
                    {entry.selectedCategory && <span aria-hidden="true">·</span>}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {entry.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p
                    lang={selectedLanguage.code}
                    className="text-sm leading-relaxed"
                  >
                    {entry.query}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              </div>

              {/* Assistant Structured Guidance Card */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-start gap-3 max-w-3xl"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-5 h-5" />
                </div>

                <div className="flex-1 bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-5 space-y-4 shadow-xs">
                  {/* Card Meta & Audio/Admin Controls */}
                  <div className="space-y-2.5 pb-3.5 border-b border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold">
                        <span
                          lang={r.targetLanguageCode ?? "en"}
                          className="text-teal-700"
                        >
                          {r.category}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 ${urgencyInfo.color}`}
                        >
                          {urgencyInfo.icon}
                          {urgencyInfo.label}
                        </span>
                        {r.targetLanguageName && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-slate-500 font-medium">
                              {r.targetLanguageName}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {r.isMachineTranslated && (
                          <button
                            type="button"
                            onClick={() =>
                              setAdminExpandedIds((prev) => ({
                                ...prev,
                                [entry.id]: !prev[entry.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                          >
                            <Languages className="w-3.5 h-3.5 text-teal-700" />
                            {showAdminEnglish
                              ? "Hide English"
                              : "English (Admin)"}
                          </button>
                        )}

                        {ttsSupported && (
                          <button
                            type="button"
                            onClick={() => handleToggleSpeakResponse(entry)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md cursor-pointer"
                          >
                            {isSpeakingThis ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5" />
                                Stop
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                Read Aloud
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {r.isMachineTranslated && (
                      <p className="text-[11px] font-medium text-amber-800">
                        Machine-generated regional guidance ({r.targetLanguageName}) — verify critical instructions with local responders if needed.
                      </p>
                    )}

                    <p
                      lang={r.targetLanguageCode ?? "en"}
                      className="text-sm text-slate-900 leading-relaxed font-medium"
                    >
                      {r.summary}
                    </p>
                  </div>

                  {/* Admin English Reference Panel */}
                  {showAdminEnglish && r.englishSummary && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <p className="text-xs font-semibold text-slate-500">
                        English Summary &amp; Steps for Administrators
                        (Machine-Generated)
                      </p>
                      <p className="text-xs font-medium text-slate-900">
                        {r.englishSummary}
                      </p>
                      {r.englishSteps && (
                        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
                          {r.englishSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}

                  {/* Step-by-Step Guidance */}
                  <div
                    lang={r.targetLanguageCode ?? "en"}
                    className="space-y-2"
                  >
                    <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                      Simple Step-by-Step Safety Actions
                    </h3>
                    <ol className="space-y-2">
                      {r.immediateSteps.map((step, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                        >
                          <span className="font-mono text-xs font-bold text-white bg-teal-700 w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Things to Avoid */}
                  {r.doNotDo.length > 0 && (
                    <div
                      lang={r.targetLanguageCode ?? "en"}
                      className="pt-3 border-t border-slate-100 space-y-1.5"
                    >
                      <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                        Important Precautions (Avoid)
                      </h3>
                      <ul className="space-y-1.5">
                        {r.doNotDo.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                          >
                            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Official Advisory & Helplines */}
                  <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/70 space-y-2">
                    <p
                      lang={r.targetLanguageCode ?? "en"}
                      className="text-xs font-semibold text-slate-900 leading-relaxed"
                    >
                      {r.officialAdvisory}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      {r.recommendedHelplines.map((line, i) => {
                        const digits = line.match(/\d{3,4}/)?.[0];
                        return digits ? (
                          <a
                            key={i}
                            href={`tel:${digits}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-900 hover:underline"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span className="font-mono tabular-nums">{line}</span>
                          </a>
                        ) : (
                          <span
                            key={i}
                            className="text-xs font-medium text-slate-700"
                          >
                            {line}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}

        {/* Active Pending User Bubble & Loading Skeleton */}
        {loading && pendingQuery && (
          <div className="space-y-4">
            <div className="flex items-start justify-end gap-2.5">
              <div className="max-w-xl bg-slate-900 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-slate-300">
                  {pendingQuery.category && (
                    <span className="font-semibold text-teal-300">
                      {pendingQuery.category} ·
                    </span>
                  )}
                  <span>{pendingQuery.location}</span>
                </div>
                <p className="text-sm">{pendingQuery.text}</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-start gap-3 max-w-xl">
              <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div
                aria-busy="true"
                className="flex-1 bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4 space-y-3 animate-pulse"
              >
                <div className="h-4 w-44 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-200/80 rounded" />
                <div className="h-3 w-5/6 bg-slate-200/80 rounded" />
              </div>
            </div>
          </div>
        )}

        {/* Error Message in Thread */}
        {!loading && error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start justify-between gap-4 max-w-2xl"
          >
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-red-900">
                  AI Guidance Unavailable
                </p>
                <p className="text-xs text-red-800 leading-relaxed">
                  {error.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void runGuidanceQuery(
                  error.retryArgs.text,
                  error.retryArgs.hintType,
                  error.retryArgs.locOverride,
                  error.retryArgs.detailsOverride
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-800 bg-white border border-red-200 hover:bg-red-100 rounded-lg cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Chat Composer Footer */}
      <div className="p-5 sm:p-6 bg-white border-t border-slate-200 space-y-3.5">
        {/* Category Context Pills + Quick Scenarios (when thread has messages) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1">
            Category:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory(undefined)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === undefined
                ? "bg-teal-700 border-teal-700 text-white"
                : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
            }`}
          >
            Auto-Detect
          </button>
          {EMERGENCY_TYPE_LIST.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? "bg-teal-700 border-teal-700 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {messages.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
              Demo scenarios:
            </span>
            {QUICK_AI_PROMPTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={loading}
                onClick={() => {
                  setSelectedCategory(preset.emergencyType);
                  void runGuidanceQuery(preset.query, preset.emergencyType);
                }}
                className="px-2.5 py-1 text-[11px] font-medium text-teal-900 bg-teal-50/70 hover:bg-teal-100 border border-teal-200/70 rounded-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-teal-600 focus-within:bg-white">
              <input
                id="ai-query-input"
                type="text"
                lang={selectedLanguage.code}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={selectedLanguage.ui.describePlaceholder}
                aria-label={`Ask AI emergency assistant in ${selectedLanguage.name}`}
                className="flex-1 py-1.5 text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoiceQuery}
                  title={`Voice Input (${selectedLanguage.nativeName})`}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
                    isListening
                      ? "bg-red-100 text-red-700"
                      : "bg-teal-100/80 text-teal-800 hover:bg-teal-100"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      Voice
                    </>
                  )}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 shadow-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send
                </>
              )}
            </button>
          </div>

          {validationError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {validationError}
            </p>
          )}
          {voiceFeedback && (
            <p className="text-xs text-amber-700">{voiceFeedback}</p>
          )}
        </form>
      </div>
    </div>
  );
}
