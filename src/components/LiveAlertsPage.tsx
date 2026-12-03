import { useState } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Car,
  Flame,
  HeartPulse,
  Info,
  MapPin,
  Radio,
  Waves,
  Wind,
} from "lucide-react";
import type { EmergencyType, SeverityLevel } from "../types/emergency";
import { SAMPLE_DISASTER_ALERTS } from "../data/sampleData";

type AlertFilter = "All" | EmergencyType;

function getSeverityMeta(severity: SeverityLevel) {
  switch (severity) {
    case "Critical":
      return {
        textClass: "text-red-700",
        icon: <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />,
        label: "Critical Severity",
      };
    case "High":
      return {
        textClass: "text-orange-700",
        icon: <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />,
        label: "High Severity",
      };
    case "Moderate":
      return {
        textClass: "text-amber-700",
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
        label: "Moderate Severity",
      };
    case "Advisory":
      return {
        textClass: "text-blue-700",
        icon: <Info className="w-4 h-4 text-blue-600 shrink-0" />,
        label: "Advisory Level",
      };
  }
}

function getAlertCategoryIcon(category: EmergencyType) {
  switch (category) {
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

const ALERT_FILTER_TABS: AlertFilter[] = [
  "All",
  "Flood",
  "Fire",
  "Cyclone",
  "Earthquake",
  "Road Accident",
  "Medical Emergency",
];

export default function LiveAlertsPage() {
  const [alertFilter, setAlertFilter] = useState<AlertFilter>("All");

  const visibleAlerts = SAMPLE_DISASTER_ALERTS.filter((alert) =>
    alertFilter === "All" ? true : alert.category === alertFilter
  );

  return (
    <div className="space-y-6">
      {/* Clear Demo vs. Live Feed Classification Card */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              Demo Alerts (Active Below)
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              The disaster alerts displayed on this page belong to a{" "}
              <strong className="font-semibold">
                simulated demonstration dataset
              </strong>{" "}
              for hackathon review. They are NOT live government emergency
              broadcasts.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-950">
              <Radio className="w-4 h-4 text-teal-700 shrink-0" />
              Official Real-Time Verified Feeds (External)
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              No live meteorological feed is connected here. For{" "}
              <strong className="font-semibold text-slate-900">
                verified real-time Indian alerts
              </strong>
              , consult{" "}
              <span className="font-semibold text-teal-800">
                NDMA SACHET (sachet.ndma.gov.in)
              </span>{" "}
              or{" "}
              <span className="font-semibold text-teal-800">
                IMD Mausam (mausam.imd.gov.in)
              </span>
              .
            </p>
          </div>
        </div>
      </div>

      {/* Alerts Directory */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80 space-y-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Disaster Alerts (Sample Demo Feed)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Filter simulated flood, fire, cyclone, earthquake, road, and
              medical preparedness scenarios.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {ALERT_FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setAlertFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  alertFilter === tab
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {visibleAlerts.map((alert) => {
            const sev = getSeverityMeta(alert.severity);
            return (
              <article key={alert.id} className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      {getAlertCategoryIcon(alert.category)}
                      {alert.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${sev.textClass}`}
                    >
                      {sev.icon}
                      {sev.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{alert.id}</span>
                  </div>
                  <span className="text-xs font-semibold text-amber-800">
                    {alert.dataClassification}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900">
                  {alert.title}
                </h3>

                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  {alert.region}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {alert.summary}
                </p>

                <p className="text-xs text-slate-700 bg-slate-50 px-4 py-3 rounded-lg leading-relaxed">
                  <strong className="font-semibold text-slate-900">
                    Preparedness Action:
                  </strong>{" "}
                  {alert.guidance}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
