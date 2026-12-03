import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Compass,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import type {
  EmergencyReport,
  EmergencyType,
  ImageAnalysisResult,
} from "../types/emergency";
import {
  CATEGORY_WORKFLOWS,
  EMERGENCY_TYPE_LIST,
  PRESET_LOCATIONS,
} from "../data/sampleData";
import type { LanguageOption } from "../data/languages";
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
} from "../utils/speech";
import {
  prepareDisasterImage,
  validateImageFile,
} from "../utils/imageProcessing";
import InteractiveLocationMap from "./InteractiveLocationMap";

interface EmergencyReportFormProps {
  activeLocation: string;
  selectedLanguage: LanguageOption;
  onUpdateLocation: (loc: string) => void;
  onSubmitReport: (
    payload: Omit<
      EmergencyReport,
      "id" | "status" | "createdAt" | "statusHistory"
    >
  ) => EmergencyReport;
  onGoToDashboard: () => void;
  onAskAIForReport: (report: EmergencyReport) => void;
}

interface FormErrors {
  reporterName?: string;
  location?: string;
  description?: string;
  categoryFields?: Record<string, string>;
}

const PRESET_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "Chennai Beach, Tamil Nadu": { lat: 13.05, lng: 80.2824 },
  "Guwahati Brahmaputra Ward, Assam": { lat: 26.1833, lng: 91.7458 },
  "Joshimath Sector, Uttarakhand": { lat: 30.5506, lng: 79.566 },
  "Puri Coastal Belt, Odisha": { lat: 19.8135, lng: 85.8312 },
  "Ernakulam Lowland, Kerala": { lat: 9.9816, lng: 76.2999 },
};

export default function EmergencyReportForm({
  activeLocation,
  selectedLanguage,
  onUpdateLocation,
  onSubmitReport,
  onGoToDashboard,
  onAskAIForReport,
}: EmergencyReportFormProps) {
  const [emergencyType, setEmergencyType] = useState<EmergencyType>("Flood");
  const [reporterName, setReporterName] = useState("");
  const [location, setLocation] = useState(activeLocation);
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [latitude, setLatitude] = useState<number | null>(() => {
    return PRESET_COORDINATES[activeLocation]?.lat ?? 13.05;
  });
  const [longitude, setLongitude] = useState<number | null>(() => {
    return PRESET_COORDINATES[activeLocation]?.lng ?? 80.2824;
  });
  const [readableAddress, setReadableAddress] = useState<string>("");
  const [locationSource, setLocationSource] = useState<
    "GPS" | "Manual" | "Map Pin" | "EXIF Metadata"
  >("Manual");

  const [description, setDescription] = useState("");
  const [categoryDetails, setCategoryDetails] = useState<
    Record<string, string>
  >({});
  const [errors, setErrors] = useState<FormErrors>({});

  // Review confirmation & submission states
  const [reviewingReport, setReviewingReport] = useState(false);
  const [submittedReport, setSubmittedReport] =
    useState<EmergencyReport | null>(null);

  // GPS & Geocoding states
  const [geoLoading, setGeoLoading] = useState(false);
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [geoFeedback, setGeoFeedback] = useState<string | null>(null);

  // Image upload & AI vision analysis states
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{
    base64: string;
    mimeType: "image/jpeg" | "image/png" | "image/webp";
    exifGps: { lat: number; lng: number } | null;
  } | null>(null);
  const [imageAnalysis, setImageAnalysis] =
    useState<ImageAnalysisResult | null>(null);
  const [imageAnalyzing, setImageAnalyzing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice & TTS states
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const speechSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();
  const workflow = CATEGORY_WORKFLOWS[emergencyType];

  useEffect(() => {
    if (activeLocation && !location) {
      setLocation(activeLocation);
    }
  }, [activeLocation, location]);

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleSelectCategory = (nextType: EmergencyType) => {
    setEmergencyType(nextType);
    setCategoryDetails({});
    setErrors((prev) => ({ ...prev, categoryFields: undefined }));
    setSubmittedReport(null);
  };

  // Reverse geocode lat/lng via server-side proxy
  const reverseGeocodeCoordinates = async (
    lat: number,
    lng: number,
    sourceLabel: "GPS" | "Map Pin" | "EXIF Metadata"
  ) => {
    setGeocodeLoading(true);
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

      if (res.ok && data?.formattedAddress) {
        setReadableAddress(data.formattedAddress);
        setLocation(data.formattedAddress);
        if (data.city) setCity(data.city);
        setErrors((prev) => ({ ...prev, location: undefined }));
        setGeoFeedback(
          `${sourceLabel} coordinates resolved to readable address.`
        );
      } else {
        setReadableAddress("");
        if (!location.trim() || location.startsWith("Lat ")) {
          setLocation(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
        }
        setGeoFeedback(
          data?.error ||
            "Coordinates captured. Address lookup unavailable—please verify or type your street address."
        );
      }
    } catch {
      setGeoFeedback(
        "Coordinates captured. Please confirm or type your street address manually."
      );
    } finally {
      setGeocodeLoading(false);
    }
  };

  // Forward geocode manual address to center the interactive map
  const handleLocateManualAddress = async () => {
    const query = [location.trim(), city.trim()].filter(Boolean).join(", ");
    if (query.length < 3) {
      setGeoFeedback("Enter at least 3 characters in the location field first.");
      return;
    }
    setGeocodeLoading(true);
    setGeoFeedback(null);
    try {
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "forward",
          address: query,
          languageCode: selectedLanguage.code,
        }),
      });
      const data = await res.json();
      if (res.status === 429 || data?.quotaExceeded) {
        window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
      }
      if (
        res.ok &&
        typeof data?.latitude === "number" &&
        typeof data?.longitude === "number"
      ) {
        setLatitude(Number(data.latitude.toFixed(6)));
        setLongitude(Number(data.longitude.toFixed(6)));
        setLocationSource("Manual");
        if (data.formattedAddress) setReadableAddress(data.formattedAddress);
        if (data.city && !city.trim()) setCity(data.city);
        setGeoFeedback("Address located on map. Drag the pin if you need to adjust.");
      } else {
        setGeoFeedback(
          data?.error ||
            "Could not pinpoint that address automatically. You can click directly on the map or keep your typed address."
        );
      }
    } catch {
      setGeoFeedback(
        "Address lookup unavailable right now. Click the map to drop a pin or keep your typed address."
      );
    } finally {
      setGeocodeLoading(false);
    }
  };

  const handleUseBrowserLocation = () => {
    if (!navigator.geolocation) {
      setGeoFeedback(
        "Browser GPS is unavailable on this device. Please enter your address manually or click the map."
      );
      return;
    }
    setGeoLoading(true);
    setGeoFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        setLocationSource("GPS");
        setErrors((prev) => ({ ...prev, location: undefined }));
        setGeoLoading(false);
        void reverseGeocodeCoordinates(lat, lng, "GPS");
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoFeedback(
            "GPS permission was declined. You can manually type your location, use a preset, or click on the map."
          );
        } else {
          setGeoFeedback(
            "Unable to detect GPS coordinates right now. Please enter your location manually."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleMapPinSelected = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    setLocationSource("Map Pin");
    void reverseGeocodeCoordinates(lat, lng, "Map Pin");
  };

  // Image upload & AI analysis
  const runImageAnalysis = async (
    base64Data: string,
    mimeType: "image/jpeg" | "image/png" | "image/webp",
    exifGps: { lat: number; lng: number } | null
  ) => {
    setImageAnalyzing(true);
    setImageError(null);
    try {
      const res = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Data,
          mimeType,
          languageCode: selectedLanguage.code,
          languageName: `${selectedLanguage.name} (${selectedLanguage.nativeName})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to analyze uploaded image.");
      }

      const result: ImageAnalysisResult = {
        detectedCategory: data.detectedCategory,
        confidence: data.confidence,
        visualSummary: data.visualSummary,
        englishSummary: data.englishSummary,
        observedHazards: data.observedHazards ?? [],
        suggestedSafetyNote: data.suggestedSafetyNote,
        noDisasterDetected: data.noDisasterDetected,
        exifLocation: exifGps
          ? {
              lat: exifGps.lat,
              lng: exifGps.lng,
              source: "EXIF GPS Metadata",
            }
          : null,
        analyzedAt: data.analyzedAt ?? new Date().toISOString(),
      };
      setImageAnalysis(result);

      if (!result.noDisasterDetected) {
        setEmergencyType(result.detectedCategory);
        setCategoryDetails({});
        setErrors((prev) => ({ ...prev, categoryFields: undefined }));
      }
      if (!description.trim() && result.visualSummary) {
        setDescription(result.visualSummary.slice(0, 500));
        setErrors((prev) => ({ ...prev, description: undefined }));
      }
    } catch (err: unknown) {
      setImageError(
        err instanceof Error
          ? err.message
          : "Image analysis failed. You can still select the emergency category manually."
      );
    } finally {
      setImageAnalyzing(false);
    }
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setImageError(validationMsg);
      e.target.value = "";
      return;
    }

    setImageError(null);
    setImageAnalysis(null);
    setImageFileName(file.name);

    try {
      const prepared = await prepareDisasterImage(file);
      setImagePreviewUrl(prepared.previewDataUrl);
      setImagePayload({
        base64: prepared.analysisBase64,
        mimeType: prepared.analysisMimeType,
        exifGps: prepared.exifGps,
      });
      void runImageAnalysis(
        prepared.analysisBase64,
        prepared.analysisMimeType,
        prepared.exifGps
      );
    } catch (err: unknown) {
      setImageError(
        err instanceof Error ? err.message : "Unable to read uploaded image."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setImagePreviewUrl(null);
    setImageFileName(null);
    setImagePayload(null);
    setImageAnalysis(null);
    setImageError(null);
  };

  const handleUseExifLocation = () => {
    if (!imagePayload?.exifGps) return;
    const { lat, lng } = imagePayload.exifGps;
    setLatitude(lat);
    setLongitude(lng);
    setLocationSource("EXIF Metadata");
    void reverseGeocodeCoordinates(lat, lng, "EXIF Metadata");
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = reporterName.trim();
    const trimmedLoc = location.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName) {
      nextErrors.reporterName = "Reporter name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.reporterName = "Name must be at least 2 characters.";
    } else if (trimmedName.length > 80) {
      nextErrors.reporterName = "Name must be 80 characters or fewer.";
    }

    if (!trimmedLoc) {
      nextErrors.location = "Street address, area, or GPS location is required.";
    } else if (trimmedLoc.length < 3) {
      nextErrors.location =
        "Please provide a clearer street, neighborhood, or area.";
    } else if (trimmedLoc.length > 240) {
      nextErrors.location = "Location must be 240 characters or fewer.";
    }

    const fieldErrors: Record<string, string> = {};
    for (const field of workflow.fields) {
      if (field.required && !categoryDetails[field.key]) {
        fieldErrors[field.key] = `Please select ${field.label.toLowerCase()}.`;
      }
    }
    if (Object.keys(fieldErrors).length > 0) {
      nextErrors.categoryFields = fieldErrors;
    }

    if (!trimmedDesc) {
      nextErrors.description = "Please describe the situation.";
    } else if (trimmedDesc.length < 10) {
      nextErrors.description =
        "Description must be at least 10 characters for useful triage.";
    } else if (trimmedDesc.length > 500) {
      nextErrors.description = "Description must stay within 500 characters.";
    }

    return nextErrors;
  };

  const handleReviewBeforeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setReviewingReport(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmFinalSubmit = () => {
    const cleanLocation = location.trim();
    const displayLocation = city.trim()
      ? `${cleanLocation}, ${city.trim()}`
      : cleanLocation;
    onUpdateLocation(displayLocation);

    const coordsString =
      typeof latitude === "number" && typeof longitude === "number"
        ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        : undefined;

    const created = onSubmitReport({
      reporterName: reporterName.trim(),
      emergencyType,
      location: cleanLocation,
      landmark: landmark.trim() || undefined,
      city: city.trim() || undefined,
      coordinates: coordsString,
      latitude: latitude ?? undefined,
      longitude: longitude ?? undefined,
      readableAddress: readableAddress.trim() || cleanLocation,
      locationSource,
      description: description.trim(),
      reportLanguage: selectedLanguage.code,
      translationStatus: "none",
      categoryDetails: { ...categoryDetails },
      imageDataUrl: imagePreviewUrl ?? undefined,
      imageAnalysis: imageAnalysis ?? undefined,
    });
    setReviewingReport(false);
    setSubmittedReport(created);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFillSample = () => {
    if (selectedLanguage.code !== "en") {
      const regSample = selectedLanguage.sampleRegionalReport;
      const targetWorkflow = CATEGORY_WORKFLOWS[regSample.type];
      setEmergencyType(regSample.type);
      setReporterName(targetWorkflow.sampleFill.reporterName);
      setLocation(regSample.location);
      setLandmark(targetWorkflow.sampleFill.landmark);
      setCity(regSample.city);
      setDescription(regSample.description);
      setCategoryDetails({ ...targetWorkflow.sampleFill.categoryDetails });
      setErrors({});
      setReviewingReport(false);
      setSubmittedReport(null);
      return;
    }

    const sample = workflow.sampleFill;
    setReporterName(sample.reporterName);
    setLocation(sample.location);
    setLandmark(sample.landmark);
    setCity(sample.city);
    setDescription(sample.description);
    setCategoryDetails({ ...sample.categoryDetails });
    setErrors({});
    setReviewingReport(false);
    setSubmittedReport(null);
  };

  const handleResetForm = () => {
    stopSpeaking();
    setIsSpeaking(false);
    setReporterName("");
    setLandmark("");
    setCity("");
    setReadableAddress("");
    setDescription("");
    setCategoryDetails({});
    setErrors({});
    setReviewingReport(false);
    setSubmittedReport(null);
    handleRemoveImage();
  };

  const handleToggleVoiceInput = () => {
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
        setDescription((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
        setErrors((prev) => ({ ...prev, description: undefined }));
      },
      onError: (msg) => {
        setVoiceFeedback(msg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  };

  const handleToggleSpeakConfirmation = () => {
    if (!submittedReport) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const text = `${submittedReport.emergencyType}. ${submittedReport.location}. ${submittedReport.description}`;
    const started = speakText({
      text,
      bcp47: selectedLanguage.bcp47,
      onEnd: () => setIsSpeaking(false),
    });
    setIsSpeaking(started);
  };

  return (
    <div className="surface-card rounded-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            lang={selectedLanguage.code}
            className="font-display text-xl font-bold text-slate-900"
          >
            {selectedLanguage.ui.reportTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {selectedLanguage.code !== "en"
              ? `Emergency Reporting (${selectedLanguage.nativeName} · AI Image & GPS Assisted)`
              : "Upload an incident image for AI analysis, detect GPS on the map, and confirm details."}
          </p>
        </div>

        {!submittedReport && !reviewingReport && (
          <button
            type="button"
            onClick={handleFillSample}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {selectedLanguage.code !== "en"
              ? `Fill ${selectedLanguage.nativeName} Sample`
              : `Fill ${workflow.label} Sample`}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {submittedReport ? (
          /* FINAL RECEIPT SCREEN */
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                    Report ID: {submittedReport.id} · {submittedReport.emergencyType} ·{" "}
                    {submittedReport.status}
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Emergency Report Confirmed &amp; Saved Locally
                  </h3>
                  <p className="text-sm text-slate-600">
                    Combined report saved in local storage ({selectedLanguage.nativeName}{" "}
                    / {selectedLanguage.name}) and available in Track Reports.
                  </p>
                </div>
              </div>

              {ttsSupported && (
                <button
                  type="button"
                  onClick={handleToggleSpeakConfirmation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg cursor-pointer shrink-0"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      Listen
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Combined Report Receipt Grid */}
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-slate-50/60 overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Unique Report ID
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-teal-700 tabular-nums">
                    {submittedReport.id}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Reporter Name
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {submittedReport.reporterName}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Disaster Category
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {submittedReport.emergencyType}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Language
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {selectedLanguage.nativeName}
                  </p>
                </div>
              </div>

              {(submittedReport.imageDataUrl || submittedReport.imageAnalysis) && (
                <div className="p-4 flex flex-col sm:flex-row gap-4 items-start bg-white/70">
                  {submittedReport.imageDataUrl && (
                    <img
                      src={submittedReport.imageDataUrl}
                      alt="Uploaded disaster report preview"
                      className="w-full sm:w-44 h-32 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                  )}
                  {submittedReport.imageAnalysis && (
                    <div className="space-y-1.5 text-xs">
                      <p className="font-semibold text-teal-800">
                        AI Vision Assessment: {submittedReport.imageAnalysis.detectedCategory} ({submittedReport.imageAnalysis.confidence} confidence)
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {submittedReport.imageAnalysis.visualSummary}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="p-4 space-y-1">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  Confirmed Location ({submittedReport.locationSource ?? "Manual"})
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {submittedReport.readableAddress || submittedReport.location}
                  {submittedReport.city &&
                  !(submittedReport.readableAddress || "").includes(submittedReport.city)
                    ? `, ${submittedReport.city}`
                    : ""}
                </p>
                {(submittedReport.landmark || submittedReport.coordinates) && (
                  <p className="text-xs text-slate-600 font-mono tabular-nums">
                    {[
                      submittedReport.landmark
                        ? `Landmark: ${submittedReport.landmark}`
                        : null,
                      submittedReport.coordinates
                        ? `Lat/Lng: ${submittedReport.coordinates}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>

              <div className="p-4">
                <p className="text-xs font-medium text-slate-500">
                  Description
                </p>
                <p
                  lang={submittedReport.reportLanguage ?? "en"}
                  className="mt-1 text-sm text-slate-700 leading-relaxed"
                >
                  {submittedReport.description}
                </p>
              </div>
            </div>

            {/* Honest Official Dispatch Notice */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-amber-950">
                  Official emergency services have NOT been contacted
                </p>
                <p className="text-xs text-amber-900 leading-relaxed">
                  SafeResQ AI is a demonstration platform without an authorized
                  emergency dispatch integration. If this is a real emergency,
                  call{" "}
                  <a
                    href="tel:112"
                    className="font-mono font-bold underline hover:text-amber-950"
                  >
                    112
                  </a>{" "}
                  immediately.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoToDashboard}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Track Report ID ({submittedReport.id})
              </button>

              <button
                type="button"
                onClick={() => onAskAIForReport(submittedReport)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                Get AI Guidance ({selectedLanguage.nativeName})
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Submit Another Report
              </button>

              <a
                href="tel:112"
                className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap shrink-0"
              >
                <PhoneCall className="w-4 h-4" />
                {selectedLanguage.ui.call112Label}
              </a>
            </div>
          </motion.div>
        ) : reviewingReport ? (
          /* PRE-SUBMIT REVIEW & CONFIRMATION SCREEN */
          <motion.div
            key="review"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Review &amp; Confirm All Details Before Submitting
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Please verify the uploaded image, detected or chosen disaster
                  category, confirmed address, and coordinates below.
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-slate-50/70 overflow-hidden">
              {/* Image + AI Category */}
              <div className="p-4 flex flex-col sm:flex-row gap-4 items-start bg-white">
                {imagePreviewUrl ? (
                  <img
                    src={imagePreviewUrl}
                    alt="Uploaded emergency preview"
                    className="w-full sm:w-44 h-32 object-cover rounded-lg border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-full sm:w-44 h-24 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400 shrink-0">
                    No image uploaded
                  </div>
                )}

                <div className="space-y-1.5 flex-1">
                  <p className="text-xs font-semibold text-slate-500">
                    Confirmed Disaster Category
                  </p>
                  <p className="font-display text-lg font-bold text-teal-800">
                    {emergencyType}
                  </p>
                  {imageAnalysis && (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      AI Vision Classification:{" "}
                      <strong>{imageAnalysis.detectedCategory}</strong> (
                      {imageAnalysis.confidence} confidence) —{" "}
                      {imageAnalysis.visualSummary}
                    </p>
                  )}
                </div>
              </div>

              {/* Confirmed Location & Mini Map */}
              <div className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-700" />
                    Confirmed Location ({locationSource})
                  </p>
                  {typeof latitude === "number" &&
                    typeof longitude === "number" && (
                      <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                        Lat: {latitude.toFixed(5)} · Lng: {longitude.toFixed(5)}
                      </span>
                    )}
                </div>

                <p className="text-sm font-semibold text-slate-900">
                  {location}
                  {city ? `, ${city}` : ""}
                  {landmark ? ` (Landmark: ${landmark})` : ""}
                </p>

                {readableAddress && readableAddress !== location && (
                  <p className="text-xs text-slate-600">
                    Geocoded Address: {readableAddress}
                  </p>
                )}

                <InteractiveLocationMap
                  latitude={latitude}
                  longitude={longitude}
                  readableAddress={readableAddress || location}
                  languageCode={selectedLanguage.code}
                  readOnly
                  heightClassName="h-44"
                />
              </div>

              {/* Reporter + Assessment Details + Description */}
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Reporter &amp; Language
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {reporterName} · {selectedLanguage.nativeName} (
                    {selectedLanguage.name})
                  </p>
                </div>
                {Object.keys(categoryDetails).length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Workflow Assessment
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      {Object.entries(categoryDetails)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" · ")}
                    </p>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <p className="text-xs font-medium text-slate-500">
                    Incident Description
                  </p>
                  <p
                    lang={selectedLanguage.code}
                    className="text-sm text-slate-800 mt-0.5 leading-relaxed"
                  >
                    {description}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Submitting saves this report locally with a unique Report ID for
              demonstration tracking. It does <strong>not</strong> contact
              official emergency dispatchers—call <strong>112</strong> directly
              for real emergencies.
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setReviewingReport(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Edit Details
              </button>

              <button
                type="button"
                onClick={handleConfirmFinalSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 shadow-xs rounded-lg cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm &amp; Submit Report
              </button>
            </div>
          </motion.div>
        ) : (
          /* MAIN REPORTING FORM */
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleReviewBeforeSubmit}
            noValidate
            className="p-6 space-y-6"
          >
            {/* 1. AI Disaster Image Upload & Vision Analysis */}
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="w-4 h-4 text-teal-700 shrink-0" />
                    1. Upload Disaster Image for AI Vision Analysis (Optional)
                  </h3>
                  <p className="text-xs text-slate-600">
                    Upload a photo (JPEG, PNG, or WebP) to detect possible
                    disaster type. Exact location is never guessed from pixels.
                  </p>
                </div>

                {imagePreviewUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Photo
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageFileChange}
                className="sr-only"
                aria-label="Upload disaster image"
              />

              {!imagePreviewUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-teal-500 hover:bg-teal-50/30 transition-colors flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <ImagePlus className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    Click to upload or capture a disaster photo
                  </p>
                  <p className="text-xs text-slate-500">
                    Supports Flood, Fire, Road Accident, Medical, Earthquake,
                    Cyclone &amp; Other scenes (max 10 MB)
                  </p>
                </button>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-5 space-y-2">
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={imagePreviewUrl}
                        alt="Uploaded disaster scene"
                        className="w-full h-44 object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="truncate">{imageFileName}</span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-semibold text-teal-700 hover:underline cursor-pointer shrink-0"
                      >
                        Replace
                      </button>
                    </div>

                    {/* Authentic EXIF GPS Notice */}
                    {imagePayload?.exifGps ? (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1.5">
                        <p className="text-[11px] font-semibold text-emerald-900">
                          Reliable EXIF GPS metadata found: Lat{" "}
                          <span className="font-mono tabular-nums">
                            {imagePayload.exifGps.lat.toFixed(4)}
                          </span>
                          , Lng{" "}
                          <span className="font-mono tabular-nums">
                            {imagePayload.exifGps.lng.toFixed(4)}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={handleUseExifLocation}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded cursor-pointer"
                        >
                          Use Image EXIF Location
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 leading-snug">
                        No EXIF GPS metadata found in this image. Use GPS or
                        manual entry below to set the incident location.
                      </p>
                    )}
                  </div>

                  {/* AI Vision Analysis Output */}
                  <div className="md:col-span-7 space-y-3">
                    {imageAnalyzing && (
                      <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
                        <Loader2 className="w-5 h-5 text-teal-700 animate-spin shrink-0" />
                        <div className="text-xs text-slate-700">
                          <p className="font-semibold text-slate-900">
                            Analyzing image with Gemini Vision...
                          </p>
                          <p>
                            Checking for Flood, Fire, Road Accident, Medical,
                            Earthquake, or Cyclone indicators.
                          </p>
                        </div>
                      </div>
                    )}

                    {!imageAnalyzing && imageError && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2">
                        <p className="text-xs font-semibold text-red-900">
                          {imageError}
                        </p>
                        {imagePayload && (
                          <button
                            type="button"
                            onClick={() =>
                              void runImageAnalysis(
                                imagePayload.base64,
                                imagePayload.mimeType,
                                imagePayload.exifGps
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-800 bg-white border border-red-200 rounded-md cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Retry Analysis
                          </button>
                        )}
                      </div>
                    )}

                    {!imageAnalyzing && imageAnalysis && (
                      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
                            <span className="font-semibold text-slate-900">
                              Possible Disaster:{" "}
                              <span className="text-teal-700">
                                {imageAnalysis.detectedCategory}
                              </span>
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="font-medium text-slate-600">
                              {imageAnalysis.confidence} Confidence
                            </span>
                          </div>
                          {imagePayload && (
                            <button
                              type="button"
                              onClick={() =>
                                void runImageAnalysis(
                                  imagePayload.base64,
                                  imagePayload.mimeType,
                                  imagePayload.exifGps
                                )
                              }
                              className="text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                            >
                              Re-analyze
                            </button>
                          )}
                        </div>

                        {imageAnalysis.noDisasterDetected && (
                          <p className="text-xs font-medium text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-md">
                            No clear emergency hazard was detected in this photo.
                            Please choose the correct category manually below.
                          </p>
                        )}

                        <p
                          lang={selectedLanguage.code}
                          className="text-xs text-slate-700 leading-relaxed"
                        >
                          {imageAnalysis.visualSummary}
                        </p>

                        {imageAnalysis.observedHazards.length > 0 && (
                          <ul className="space-y-1 text-[11px] text-slate-600 list-disc list-inside">
                            {imageAnalysis.observedHazards.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        )}

                        <p className="text-[11px] font-medium text-teal-800 pt-1 border-t border-slate-100">
                          {imageAnalysis.suggestedSafetyNote}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {imageError && !imagePreviewUrl && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {imageError}
                </p>
              )}
            </div>

            {/* 2. Multi-Disaster Category Selector (All 7 Categories) */}
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-800">
                2. Confirm Emergency Category Workflow{" "}
                <span className="text-red-600">*</span>
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {EMERGENCY_TYPE_LIST.map((typeKey) => {
                  const cfg = CATEGORY_WORKFLOWS[typeKey];
                  const selected = emergencyType === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => handleSelectCategory(typeKey)}
                      className={`text-left px-3 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                        selected
                          ? "bg-teal-700 border-teal-700 text-white shadow-xs"
                          : "bg-white border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/30"
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-semibold truncate">
                        {cfg.label}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 truncate ${
                          selected ? "text-teal-100" : "text-slate-500"
                        }`}
                      >
                        {cfg.shortHint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category-Specific Reporting Workflow Fields */}
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {workflow.workflowTitle}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {workflow.workflowSummary}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-teal-700 tabular-nums">
                  {workflow.helplineHint}
                </span>
              </div>

              <div className="space-y-3.5">
                {workflow.fields.map((field) => {
                  const selectedVal = categoryDetails[field.key] ?? "";
                  const fieldError = errors.categoryFields?.[field.key];
                  return (
                    <div key={field.key} className="space-y-1.5">
                      <span className="block text-xs font-semibold text-slate-800">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-red-600">*</span>
                        )}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {field.options.map((opt) => {
                          const isChosen = selectedVal === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setCategoryDetails((prev) => ({
                                  ...prev,
                                  [field.key]: opt,
                                }));
                                if (fieldError) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    categoryFields: {
                                      ...prev.categoryFields,
                                      [field.key]: "",
                                    },
                                  }));
                                }
                              }}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                                isChosen
                                  ? "bg-teal-700 border-teal-700 text-white"
                                  : "bg-white border-slate-200 text-slate-700 hover:border-teal-400"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {fieldError && (
                        <p className="text-xs font-medium text-red-600" role="alert">
                          {fieldError}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Reporter Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="reporter-name"
                className="block text-sm font-semibold text-slate-800"
              >
                3. Reporter Name <span className="text-red-600">*</span>
              </label>
              <input
                id="reporter-name"
                type="text"
                lang={selectedLanguage.code}
                value={reporterName}
                onChange={(e) => {
                  setReporterName(e.target.value);
                  if (errors.reporterName) {
                    setErrors((prev) => ({ ...prev, reporterName: undefined }));
                  }
                }}
                placeholder="Enter your name in English or regional script"
                className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                  errors.reporterName ? "border-red-500" : "border-slate-300"
                }`}
              />
              {errors.reporterName && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.reporterName}
                </p>
              )}
            </div>

            {/* 4. Location Detection & Interactive Map */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="incident-location"
                  className="block text-sm font-semibold text-slate-800"
                >
                  4. Emergency Location &amp; Interactive Map{" "}
                  <span className="text-red-600">*</span>
                </label>

                <button
                  type="button"
                  onClick={handleUseBrowserLocation}
                  disabled={geoLoading || geocodeLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {geoLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Compass className="w-3.5 h-3.5" />
                  )}
                  {geoLoading ? "Detecting GPS..." : "Detect My Location"}
                </button>
              </div>

              {/* Address Input + Locate on Map button */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="incident-location"
                    type="text"
                    lang={selectedLanguage.code}
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setLocationSource("Manual");
                      if (errors.location) {
                        setErrors((prev) => ({ ...prev, location: undefined }));
                      }
                    }}
                    placeholder="Street address, neighborhood, or area (enter manually if GPS is off)"
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                      errors.location ? "border-red-500" : "border-slate-300"
                    }`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleLocateManualAddress()}
                  disabled={geocodeLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {geocodeLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  Pin on Map
                </button>
              </div>

              {errors.location && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.location}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Nearby landmark (optional)"
                  aria-label="Nearby landmark"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City / District (optional)"
                  aria-label="City or District"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {/* Lat / Lng & Readable Address Readout */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold text-slate-700">
                    Selected Coordinates ({locationSource}):{" "}
                    <span className="font-mono text-teal-700 tabular-nums">
                      {typeof latitude === "number" &&
                      typeof longitude === "number"
                        ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
                        : "Not set"}
                    </span>
                  </p>
                  {readableAddress && (
                    <p className="text-[11px] text-slate-600 truncate">
                      Readable Address: {readableAddress}
                    </p>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  Click map or drag pin to refine
                </span>
              </div>

              {geoFeedback && (
                <p className="text-xs text-amber-800 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                  {geoFeedback}
                </p>
              )}

              {/* Interactive Google Map */}
              <InteractiveLocationMap
                latitude={latitude}
                longitude={longitude}
                readableAddress={readableAddress || location}
                languageCode={selectedLanguage.code}
                onSelectCoordinates={handleMapPinSelected}
              />

              {/* Quick Location Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-xs text-slate-500 mr-1">
                  Quick presets:
                </span>
                {PRESET_LOCATIONS.map((preset) => {
                  const presetCoords = PRESET_COORDINATES[preset];
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        const [areaPart, cityPart] = preset.split(",");
                        setLocation(areaPart?.trim() || preset);
                        setCity(cityPart?.trim() || "");
                        setReadableAddress(preset);
                        setLocationSource("Manual");
                        if (presetCoords) {
                          setLatitude(presetCoords.lat);
                          setLongitude(presetCoords.lng);
                        }
                        onUpdateLocation(preset);
                        setErrors((prev) => ({ ...prev, location: undefined }));
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        location === (preset.split(",")[0]?.trim() || preset)
                          ? "bg-teal-50 border-teal-400 text-teal-800"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
                      }`}
                    >
                      {preset.split(",")[0]?.trim() || preset}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Situation Description + Regional Voice Input */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="incident-description"
                  className="block text-sm font-semibold text-slate-800"
                >
                  5. Situation Description ({selectedLanguage.nativeName}){" "}
                  <span className="text-red-600">*</span>
                </label>

                <div className="flex items-center gap-3">
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={handleToggleVoiceInput}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                        isListening
                          ? "bg-red-50 border-red-300 text-red-700"
                          : "bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          Listening ({selectedLanguage.bcp47})... Stop
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          Voice Input ({selectedLanguage.nativeName})
                        </>
                      )}
                    </button>
                  )}

                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {description.length}/500
                  </span>
                </div>
              </div>

              <textarea
                id="incident-description"
                rows={3}
                maxLength={500}
                lang={selectedLanguage.code}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                placeholder={selectedLanguage.ui.describePlaceholder}
                className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 resize-y ${
                  errors.description ? "border-red-500" : "border-slate-300"
                }`}
              />
              {errors.description && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.description}
                </p>
              )}
              {voiceFeedback && (
                <p className="text-xs text-amber-700">{voiceFeedback}</p>
              )}
            </div>

            {/* Footer / Review Before Submitting */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500 max-w-md">
                Next step asks you to confirm all details. Local demo storage
                only—official emergency dispatch services are not contacted.
              </p>

              <button
                type="submit"
                lang={selectedLanguage.code}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 shadow-xs rounded-lg transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                Review &amp; Confirm Report
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
