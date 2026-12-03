import { useState } from "react";
import { Check, Copy, Info, PhoneCall, Shield } from "lucide-react";
import { EMERGENCY_CONTACTS } from "../data/sampleData";

export default function EmergencyContactsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyNumber = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const primaryContact = EMERGENCY_CONTACTS.find((c) => c.primary);
  const specializedContacts = EMERGENCY_CONTACTS.filter((c) => !c.primary);

  return (
    <div className="space-y-6">
      {/* Featured 112 Card */}
      {primaryContact && (
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#132A2E] text-white shadow-lg shadow-slate-950/15 border border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-teal-300">
                {primaryContact.category} · {primaryContact.availability}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {primaryContact.serviceName}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {primaryContact.description}
              </p>
              <p className="text-xs text-teal-200">
                Verified Authority: {primaryContact.verifiedSource}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 shrink-0">
              <a
                href={`tel:${primaryContact.number}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-2xl font-bold tabular-nums shadow-sm transition-colors"
              >
                <PhoneCall className="w-5 h-5" />
                {primaryContact.number}
              </a>
              <button
                type="button"
                onClick={() =>
                  void handleCopyNumber(primaryContact.id, primaryContact.number)
                }
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-teal-200 hover:text-white cursor-pointer"
              >
                {copiedId === primaryContact.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-teal-300" />
                    Copied 112
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Number
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Honest Calling Disclaimer */}
      <div className="surface-card rounded-xl px-5 py-3.5 flex items-start gap-2.5 text-xs text-slate-700">
        <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Clicking a helpline opens your device&apos;s phone dialer directly.
          SafeResQ AI does not automatically place calls or dispatch emergency
          services on your behalf.
        </p>
      </div>

      {/* Specialized Verified Helplines Grid */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80">
          <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-700 shrink-0" />
            Specialized India Emergency Helplines
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Direct toll-free contacts for medical ambulance, fire rescue,
            police, disaster management, and highway incidents.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200">
          {specializedContacts.map((contact) => {
            const isCopied = copiedId === contact.id;
            return (
              <div
                key={contact.id}
                className="p-6 bg-white flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-teal-700">
                      {contact.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{contact.availability}</span>
                  </div>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {contact.serviceName}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {contact.description}
                  </p>
                  <p className="text-[11px] font-medium text-slate-400">
                    Authority: {contact.verifiedSource}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <a
                    href={`tel:${contact.number}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-mono text-base font-bold tabular-nums bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap"
                  >
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    {contact.number}
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyNumber(contact.id, contact.number)
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
