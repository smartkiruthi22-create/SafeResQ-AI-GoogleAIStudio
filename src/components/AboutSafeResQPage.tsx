import {
  CheckCircle2,
  Globe,
  Layers,
  MessageSquareHeart,
  ShieldCheck,
} from "lucide-react";
import EmergencyKnowledgeBase from "./EmergencyKnowledgeBase";
import type { LanguageOption } from "../data/languages";
import type { KnowledgeBaseEntry } from "../types/emergency";

interface AboutSafeResQPageProps {
  selectedLanguage: LanguageOption;
  onAskAIWithGuide: (entry: KnowledgeBaseEntry) => void;
}

export default function AboutSafeResQPage({
  selectedLanguage,
  onAskAIWithGuide,
}: AboutSafeResQPageProps) {
  return (
    <div className="space-y-8">
      {/* Platform Overview Card */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80">
          <h2 className="font-display text-xl font-bold text-slate-900">
            About SafeResQ AI
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Intelligent, multilingual multi-disaster emergency guidance and
            local coordination demonstration platform.
          </p>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
            SafeResQ AI helps citizens and emergency demonstration coordinators
            report incidents across 7 disaster categories, receive simple
            step-by-step AI safety guidance in 12 Indian regional languages and
            English, track local report statuses by unique ID, and access
            verified Indian emergency helplines such as <strong>112</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <Layers className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                7 Disaster Workflows
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated triage fields for Flood, Fire, Road Accident, Medical
                Emergency, Earthquake, Cyclone, and Other hazards.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <Globe className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                12 Indian Languages
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Native scripts, optional location-based suggestions, voice
                input, TTS playback, and editable English admin translations.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <MessageSquareHeart className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Gemini AI Safety Chat
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provides calm, easy-to-follow safety steps and highlights what
                to avoid without diagnosing or claiming live dispatch.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Transparent Demo Policy
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clearly separates local browser reports and simulated alerts
                from verified official portals (NDMA SACHET, IMD, 112).
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1.5">
            <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-700" />
              Safety &amp; Integration Disclosure
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              SafeResQ AI stores submitted incident reports in your browser&apos;s
              local storage for demonstration. It does not contact police, fire,
              or medical dispatchers automatically. For real emergencies in
              India, always call <strong>112</strong> directly.
            </p>
          </div>
        </div>
      </div>

      {/* Integrated Searchable Emergency Knowledge Base */}
      <EmergencyKnowledgeBase
        selectedLanguage={selectedLanguage}
        onAskAIWithGuide={onAskAIWithGuide}
      />
    </div>
  );
}
