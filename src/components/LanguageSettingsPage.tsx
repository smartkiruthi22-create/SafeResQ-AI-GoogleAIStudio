import { CheckCircle2, Globe, Mic, Sparkles, Volume2, X } from "lucide-react";
import {
  ALL_LANGUAGES,
  type LanguageCode,
  type LanguageOption,
} from "../data/languages";
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from "../utils/speech";

interface LanguageSettingsPageProps {
  selectedLanguage: LanguageOption;
  activeLocation: string;
  suggestion: {
    language: LanguageOption;
    regionLabel: string;
  } | null;
  onSelectLanguage: (code: LanguageCode) => void;
  onAcceptSuggestion: (code: LanguageCode) => void;
  onDismissSuggestion: () => void;
}

export default function LanguageSettingsPage({
  selectedLanguage,
  activeLocation,
  suggestion,
  onSelectLanguage,
  onAcceptSuggestion,
  onDismissSuggestion,
}: LanguageSettingsPageProps) {
  const voiceSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  return (
    <div className="space-y-6">
      {/* Current Language & Capabilities Summary */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-teal-700/10 text-teal-700 flex items-center justify-center shrink-0">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-teal-700">
                Active Application Language
              </p>
              <h2
                lang={selectedLanguage.code}
                className="font-display text-2xl font-bold text-slate-900 mt-0.5"
              >
                {selectedLanguage.nativeName} · {selectedLanguage.name}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Script: {selectedLanguage.script} · Locale:{" "}
                <span className="font-mono">{selectedLanguage.bcp47}</span> ·
                Focus: {selectedLanguage.regionFocus}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <Mic className="w-3.5 h-3.5 text-teal-700" />
              Voice Input:{" "}
              <strong className="font-semibold">
                {voiceSupported ? "Available" : "Text Fallback"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <Volume2 className="w-3.5 h-3.5 text-teal-700" />
              Read Aloud (TTS):{" "}
              <strong className="font-semibold">
                {ttsSupported ? "Available" : "Unavailable"}
              </strong>
            </span>
          </div>
        </div>

        {/* Non-forced Location Suggestion */}
        {suggestion && suggestion.language.code !== selectedLanguage.code && (
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-800">
              <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                Based on your active location (
                <strong className="font-semibold">{activeLocation}</strong> —{" "}
                {suggestion.regionLabel}),{" "}
                <span
                  lang={suggestion.language.code}
                  className="font-semibold text-teal-800"
                >
                  {suggestion.language.nativeName} ({suggestion.language.name})
                </span>{" "}
                is suggested. Selection is always manual and never forced.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAcceptSuggestion(suggestion.language.code)}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
              >
                Use {suggestion.language.nativeName}
              </button>
              <button
                type="button"
                onClick={onDismissSuggestion}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Keep {selectedLanguage.name}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 12 Indian Languages + English Grid */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Select Preferred Language (12 Indian Languages + English)
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Supports Himalayan, northeastern, coastal, and flood-prone regions
            with native scripts. Emergency reporting never blocks or delays
            regardless of language.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ALL_LANGUAGES.map((lang) => {
            const active = lang.code === selectedLanguage.code;
            return (
              <button
                key={lang.code}
                type="button"
                lang={lang.code}
                onClick={() => onSelectLanguage(lang.code)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? "bg-teal-700 border-teal-700 text-white shadow-sm"
                    : "bg-white border-slate-200 text-slate-900 hover:border-teal-400 hover:bg-teal-50/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold leading-snug">
                      {lang.nativeName}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        active ? "text-teal-100" : "text-slate-600"
                      }`}
                    >
                      {lang.name} · {lang.script}
                    </p>
                  </div>
                  {active && (
                    <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                  )}
                </div>

                <p
                  className={`mt-2.5 text-xs leading-relaxed ${
                    active ? "text-teal-100" : "text-slate-500"
                  }`}
                >
                  {lang.regionFocus}
                </p>

                <p
                  className={`mt-2 pt-2 border-t text-xs truncate ${
                    active
                      ? "border-white/20 text-white/95"
                      : "border-slate-100 text-slate-700"
                  }`}
                >
                  {lang.ui.reportTitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
