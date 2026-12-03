export type EmergencyType =
  | "Flood"
  | "Fire"
  | "Road Accident"
  | "Medical Emergency"
  | "Earthquake"
  | "Cyclone"
  | "Other Emergencies";

export type ReportStatus = "Logged Locally" | "Under Review" | "Resolved";

export type SeverityLevel = "Critical" | "High" | "Moderate" | "Advisory";

export interface StatusHistoryEntry {
  status: ReportStatus;
  timestamp: string;
  note: string;
}

export interface ImageAnalysisResult {
  detectedCategory: EmergencyType;
  confidence: "High" | "Medium" | "Low";
  visualSummary: string;
  englishSummary?: string;
  observedHazards: string[];
  suggestedSafetyNote: string;
  noDisasterDetected?: boolean;
  exifLocation?: {
    lat: number;
    lng: number;
    source: "EXIF GPS Metadata";
  } | null;
  analyzedAt: string;
}

export interface EmergencyReport {
  id: string;
  reporterName: string;
  emergencyType: EmergencyType;
  location: string;
  landmark?: string;
  city?: string;
  coordinates?: string;
  latitude?: number;
  longitude?: number;
  readableAddress?: string;
  locationSource?: "GPS" | "Manual" | "Map Pin" | "EXIF Metadata";
  description: string;
  reportLanguage?: string;
  englishTranslation?: string;
  translationStatus?: "none" | "machine" | "corrected";
  categoryDetails?: Record<string, string>;
  imageDataUrl?: string;
  imageAnalysis?: ImageAnalysisResult;
  status: ReportStatus;
  createdAt: string;
  statusHistory?: StatusHistoryEntry[];
  isSample?: boolean;
}

export interface DisasterAlert {
  id: string;
  title: string;
  category: EmergencyType;
  severity: SeverityLevel;
  region: string;
  issuedLabel: string;
  dataClassification: "Demo Dataset (Simulated)";
  summary: string;
  guidance: string;
}

export interface EmergencyContact {
  id: string;
  serviceName: string;
  number: string;
  category:
    | "Unified"
    | "Medical"
    | "Fire"
    | "Police"
    | "Disaster"
    | "Highway"
    | "Support";
  description: string;
  availability: string;
  verifiedSource: string;
  primary?: boolean;
}

export interface KnowledgeBaseEntry {
  id: string;
  category: EmergencyType;
  title: string;
  sourceStandard: string;
  summary: string;
  beforeSteps: string[];
  duringSteps: string[];
  afterSteps: string[];
  doNotDo: string[];
  primaryHelpline: string;
  keywords: string[];
}

export interface AIAssistantResponse {
  category: string;
  urgency: "Critical" | "High" | "Moderate" | "Low";
  summary: string;
  immediateSteps: string[];
  doNotDo: string[];
  officialAdvisory: string;
  recommendedHelplines: string[];
  englishSummary?: string;
  englishSteps?: string[];
  targetLanguageCode?: string;
  targetLanguageName?: string;
  isMachineTranslated?: boolean;
}

export interface AssistantQueryEntry {
  id: string;
  query: string;
  selectedCategory?: EmergencyType;
  location?: string;
  timestamp: string;
  response: AIAssistantResponse;
}
