import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  PhoneCall,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { EMERGENCY_KNOWLEDGE_BASE } from "../data/knowledgeBaseData";
import { EMERGENCY_TYPE_LIST } from "../data/sampleData";
import type { EmergencyType, KnowledgeBaseEntry } from "../types/emergency";
import type { LanguageOption } from "../data/languages";
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from "../utils/speech";

interface EmergencyKnowledgeBaseProps {
  selectedLanguage: LanguageOption;
  onAskAIWithGuide: (entry: KnowledgeBaseEntry) => void;
}

export default function EmergencyKnowledgeBase({
  selectedLanguage,
  onAskAIWithGuide,
}: EmergencyKnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | EmergencyType
  >("All");
  const [selectedId, setSelectedId] = useState<string>(
    EMERGENCY_KNOWLEDGE_BASE[0].id
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const ttsSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EMERGENCY_KNOWLEDGE_BASE.filter((entry) => {
      if (selectedCategory !== "All" && entry.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const corpus = [
        entry.title,
        entry.category,
        entry.summary,
        entry.sourceStandard,
        ...entry.keywords,
        ...entry.beforeSteps,
        ...entry.duringSteps,
        ...entry.afterSteps,
        ...entry.doNotDo,
      ]
        .join(" ")
        .toLowerCase();
      return corpus.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  const activeEntry =
    filteredEntries.find((e) => e.id === selectedId) ??
    filteredEntries[0] ??
    null;

  const handleToggleSpeak = (entry: KnowledgeBaseEntry) => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const text = `${entry.title}. ${entry.summary}. During emergency: ${entry.duringSteps.join(". ")}. Do not: ${entry.doNotDo.join(". ")}`;
    const started = speakText({
      text,
      bcp47: "en-IN",
      onEnd: () => setIsSpeaking(false),
    });
    setIsSpeaking(started);
  };

  return (
    <div className="surface-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-700 shrink-0" />
            Searchable Emergency Knowledge Base
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Reliable NDMA, Red Cross, and civil-defense safety protocols across
            all 7 emergency categories.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search flood, CPR, LPG leak, earthquake..."
            aria-label="Search emergency knowledge base"
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory("All")}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            selectedCategory === "All"
              ? "bg-teal-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-teal-400"
          }`}
        >
          All Categories ({EMERGENCY_KNOWLEDGE_BASE.length})
        </button>
        {EMERGENCY_TYPE_LIST.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? "bg-teal-700 text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:border-teal-400"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredEntries.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-slate-900">
            No safety guides match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm text-slate-500">
            Try searching broader terms like flood, fire, ambulance, earthquake,
            or gas leak.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg cursor-pointer"
          >
            Reset Knowledge Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Guide Directory (4 cols) */}
          <div className="lg:col-span-4 divide-y divide-slate-100">
            {filteredEntries.map((entry) => {
              const isSelected = activeEntry?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setIsSpeaking(false);
                    setSelectedId(entry.id);
                  }}
                  className={`w-full text-left p-4 sm:p-5 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-teal-50/75"
                      : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-teal-700">
                      {entry.category}
                    </span>
                    <span className="font-mono tabular-nums">
                      Helpline {entry.primaryHelpline}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {entry.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Protocol Reader (8 cols) */}
          {activeEntry && (
            <div className="lg:col-span-8 p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-teal-700">
                    {activeEntry.category} · {activeEntry.sourceStandard}
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {activeEntry.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {activeEntry.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={() => handleToggleSpeak(activeEntry)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          Stop Audio
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          Listen
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onAskAIWithGuide(activeEntry)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {selectedLanguage.code !== "en"
                      ? `Explain in ${selectedLanguage.nativeName}`
                      : "Ask AI About This"}
                  </button>
                  <a
                    href={`tel:${activeEntry.primaryHelpline.split("/")[0].trim()}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">
                      {activeEntry.primaryHelpline}
                    </span>
                  </a>
                </div>
              </div>

              {/* Before / During / After Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2.5">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Before (Preparedness)
                  </h4>
                  <ul className="space-y-2">
                    {activeEntry.beforeSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    During (Immediate Action)
                  </h4>
                  <ul className="space-y-2">
                    {activeEntry.duringSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <span className="font-mono text-[11px] font-bold text-white bg-teal-700 w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    After (Recovery)
                  </h4>
                  <ul className="space-y-2">
                    {activeEntry.afterSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Critical Do Not Do */}
              <div className="p-4 rounded-xl bg-red-50/60 border border-red-200/70 space-y-2">
                <h4 className="font-display text-xs font-bold text-red-900">
                  Critical Safety Precautions (Do Not Do)
                </h4>
                <ul className="space-y-1.5">
                  {activeEntry.doNotDo.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-red-900 leading-relaxed"
                    >
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
