import type {
  DisasterAlert,
  EmergencyContact,
  EmergencyReport,
  EmergencyType,
} from "../types/emergency";

export const STORAGE_KEY = "saferesq_demo_reports_v2";
export const LOCATION_STORAGE_KEY = "saferesq_active_location_v1";

export interface CategoryWorkflowField {
  key: string;
  label: string;
  options: string[];
  required?: boolean;
}

export interface CategoryWorkflowConfig {
  type: EmergencyType;
  label: string;
  shortHint: string;
  workflowTitle: string;
  workflowSummary: string;
  helplineHint: string;
  fields: CategoryWorkflowField[];
  sampleFill: {
    reporterName: string;
    location: string;
    landmark: string;
    city: string;
    description: string;
    categoryDetails: Record<string, string>;
  };
}

export const CATEGORY_WORKFLOWS: Record<EmergencyType, CategoryWorkflowConfig> = {
  Flood: {
    type: "Flood",
    label: "Flood",
    shortHint: "Waterlogging, flash flood",
    workflowTitle: "Flood & Waterlogging Workflow",
    workflowSummary:
      "Capture water depth, electrical hazards, and stranded occupants for flood triage.",
    helplineHint: "112 (Emergency) · 1078 (Disaster Management)",
    fields: [
      {
        key: "Water Level",
        label: "Estimated Water Depth",
        options: ["Ankle-deep (< 15 cm)", "Knee-deep (15–45 cm)", "Waist-deep or higher"],
        required: true,
      },
      {
        key: "Electrical Risk",
        label: "Electrical / Power Hazard",
        options: ["No visible hazard", "Outlets / transformer near water", "Power already shut off"],
        required: true,
      },
      {
        key: "Occupants Stranded",
        label: "People Trapped or Stranded",
        options: ["No one trapped", "Stranded on ground floor", "Stranded in vehicle / basement"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Ananya Sharma",
      location: "Chennai Beach Road, Parrys",
      landmark: "Opposite Harbour Gate 2",
      city: "Chennai, Tamil Nadu",
      description:
        "Heavy rainfall has caused waterlogging in and around the Chennai Beach area. Low-lying roads are experiencing water accumulation, creating difficulties for pedestrians and vehicles, with rough sea conditions near the coast.",
      categoryDetails: {
        "Water Level": "Knee-deep (15–45 cm)",
        "Electrical Risk": "Outlets / transformer near water",
        "Occupants Stranded": "Stranded in vehicle / basement",
      },
    },
  },
  Fire: {
    type: "Fire",
    label: "Fire",
    shortHint: "Smoke, flame, electrical",
    workflowTitle: "Fire & Smoke Incident Workflow",
    workflowSummary:
      "Identify fire source, smoke density, and evacuation status before guiding occupants.",
    helplineHint: "101 (Fire & Rescue) · 112 (Emergency)",
    fields: [
      {
        key: "Fire Source",
        label: "Suspected Source",
        options: ["Kitchen / Cooking Gas", "Electrical Short Circuit", "Building / Commercial", "Brush / Outdoor"],
        required: true,
      },
      {
        key: "Smoke & Flames",
        label: "Visibility & Spread",
        options: ["Light smoke only", "Heavy smoke in corridor", "Active spreading flames"],
        required: true,
      },
      {
        key: "Evacuation Status",
        label: "Occupant Evacuation",
        options: ["All evacuated safely", "Evacuation in progress", "People trapped inside"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Vikram Desai",
      location: "Andheri East Industrial Estate, Plot 14",
      landmark: "Near Metro Pillar 52",
      city: "Mumbai, Maharashtra",
      description:
        "Electrical panel sparking triggered dense smoke near rear storage bay. Employees moving toward primary outdoor assembly area.",
      categoryDetails: {
        "Fire Source": "Electrical Short Circuit",
        "Smoke & Flames": "Heavy smoke in corridor",
        "Evacuation Status": "Evacuation in progress",
      },
    },
  },
  "Road Accident": {
    type: "Road Accident",
    label: "Road Accident",
    shortHint: "Collision, highway injury",
    workflowTitle: "Road Accident & Traffic Incident Workflow",
    workflowSummary:
      "Record vehicle involvement, injury status, and roadway obstruction details.",
    helplineHint: "112 (Emergency) · 108 (Ambulance) · 1073 (Highway)",
    fields: [
      {
        key: "Vehicles Involved",
        label: "Vehicles / Road Users",
        options: ["Two-wheeler", "Car / Auto-rickshaw", "Bus / Heavy vehicle", "Pedestrian involved"],
        required: true,
      },
      {
        key: "Injury Status",
        label: "Visible Injury Severity",
        options: ["No visible injury", "Minor / Conscious", "Serious bleeding / Unconscious"],
        required: true,
      },
      {
        key: "Road Obstruction",
        label: "Traffic & Fuel Hazard",
        options: ["Moved to shoulder", "Partial lane blocked", "Full blockage / Fuel leak"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Karthik Subramanian",
      location: "Outer Ring Road Junction, Marathahalli",
      landmark: "Below Flyover Down-ramp",
      city: "Bengaluru, Karnataka",
      description:
        "Two-wheeler skidded on wet asphalt near junction; rider is conscious with knee injury while traffic is slowing down behind the lane.",
      categoryDetails: {
        "Vehicles Involved": "Two-wheeler",
        "Injury Status": "Minor / Conscious",
        "Road Obstruction": "Partial lane blocked",
      },
    },
  },
  "Medical Emergency": {
    type: "Medical Emergency",
    label: "Medical Emergency",
    shortHint: "Cardiac, trauma, breathing",
    workflowTitle: "Medical Emergency Triage Workflow",
    workflowSummary:
      "Log primary symptoms, patient responsiveness, and whether first aid has started.",
    helplineHint: "108 / 102 (Ambulance) · 112 (Emergency)",
    fields: [
      {
        key: "Primary Symptom",
        label: "Primary Medical Concern",
        options: ["Chest pain / Cardiac", "Breathing difficulty", "Severe bleeding / Trauma", "Unconscious / Seizure", "Heatstroke / Fainting"],
        required: true,
      },
      {
        key: "Consciousness",
        label: "Patient Responsiveness",
        options: ["Alert & speaking", "Drowsy / Confused", "Unresponsive"],
        required: true,
      },
      {
        key: "First Aid",
        label: "Immediate Care Status",
        options: ["First aid started", "No care started yet", "Need step-by-step guidance"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Kavya Reddy",
      location: "Jubilee Hills Road No. 36",
      landmark: "Opposite Metro Station Exit B",
      city: "Hyderabad, Telangana",
      description:
        "Elderly pedestrian experiencing sudden chest tightness, sweating, and dizziness while resting near clinic gate.",
      categoryDetails: {
        "Primary Symptom": "Chest pain / Cardiac",
        Consciousness: "Alert & speaking",
        "First Aid": "Need step-by-step guidance",
      },
    },
  },
  Earthquake: {
    type: "Earthquake",
    label: "Earthquake",
    shortHint: "Tremors, structural cracks",
    workflowTitle: "Earthquake & Structural Safety Workflow",
    workflowSummary:
      "Assess structural damage, utility leaks, and current shelter safety after tremors.",
    helplineHint: "112 (Emergency) · 1078 (NDMA Disaster Helpline)",
    fields: [
      {
        key: "Structural State",
        label: "Building / Structure Condition",
        options: ["No visible damage", "Wall cracks / Fallen plaster", "Partial collapse / Severe tilt"],
        required: true,
      },
      {
        key: "Secondary Hazard",
        label: "Utility & Aftershock Risk",
        options: ["No secondary hazard", "Gas / LPG odor detected", "Exposed electrical wires"],
        required: true,
      },
      {
        key: "Shelter Position",
        label: "Current Occupant Position",
        options: ["Evacuated to open ground", "Inside building", "People trapped under debris"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Meera Joshi",
      location: "Sector 21 Residential Block C",
      landmark: "Near Community Park Gate",
      city: "Gurugram, Haryana",
      description:
        "Moderate tremors felt for 20 seconds causing hairline staircase cracks; residents gathered in open park away from overhead lines.",
      categoryDetails: {
        "Structural State": "Wall cracks / Fallen plaster",
        "Secondary Hazard": "No secondary hazard",
        "Shelter Position": "Evacuated to open ground",
      },
    },
  },
  Cyclone: {
    type: "Cyclone",
    label: "Cyclone",
    shortHint: "High winds, coastal surge",
    workflowTitle: "Cyclone & Severe Storm Workflow",
    workflowSummary:
      "Document wind damage, coastal storm surge, power outages, and shelter readiness.",
    helplineHint: "112 (Emergency) · 1078 / 1070 (Disaster Helpline)",
    fields: [
      {
        key: "Storm Impact",
        label: "Primary Cyclone Impact",
        options: ["High gusts / Fallen trees", "Roof / Window damage", "Coastal surge / Flooding"],
        required: true,
      },
      {
        key: "Power & Lines",
        label: "Grid & Downed Lines",
        options: ["Power active", "Power outage only", "Downed electrical poles nearby"],
        required: true,
      },
      {
        key: "Shelter Status",
        label: "Shelter Readiness",
        options: ["Safe inside reinforced room", "Need nearest cyclone shelter", "Evacuation assistance needed"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Surya Narayan",
      location: "Beach Road Coastal Ward 4",
      landmark: "Near Lighthouse Bus Terminus",
      city: "Visakhapatnam, Andhra Pradesh",
      description:
        "Strong cyclonic gusts uprooted roadside trees and damaged tin roofing near coastal lane; power supply disconnected across block.",
      categoryDetails: {
        "Storm Impact": "High gusts / Fallen trees",
        "Power & Lines": "Downed electrical poles nearby",
        "Shelter Status": "Safe inside reinforced room",
      },
    },
  },
  "Other Emergencies": {
    type: "Other Emergencies",
    label: "Other Emergencies",
    shortHint: "Gas leak, landslide, rescue",
    workflowTitle: "General & Special Hazard Workflow",
    workflowSummary:
      "Report gas leaks, landslides, animal/structural hazards, or urgent civic safety issues.",
    helplineHint: "112 (National Emergency) · 100 (Police) · 101 (Fire)",
    fields: [
      {
        key: "Hazard Category",
        label: "Nature of Incident",
        options: ["LPG / Chemical gas leak", "Landslide / Mudslide", "Downed live cable", "Missing person / Rescue", "Other civic hazard"],
        required: true,
      },
      {
        key: "Urgency Level",
        label: "Immediate Threat",
        options: ["Active danger nearby", "Contained / Monitoring", "Access blocked only"],
        required: true,
      },
    ],
    sampleFill: {
      reporterName: "Arjun Verma",
      location: "Mall Road Slope Section 2",
      landmark: "Near Municipal Water Tank",
      city: "Shimla, Himachal Pradesh",
      description:
        "Loose boulders and mud sliding onto pedestrian walkway after continuous rain; access path blocked and requires warning signage.",
      categoryDetails: {
        "Hazard Category": "Landslide / Mudslide",
        "Urgency Level": "Access blocked only",
      },
    },
  },
};

export const EMERGENCY_TYPE_LIST: EmergencyType[] = [
  "Flood",
  "Fire",
  "Road Accident",
  "Medical Emergency",
  "Earthquake",
  "Cyclone",
  "Other Emergencies",
];

export const PRESET_LOCATIONS: string[] = [
  "Chennai Beach, Chennai",
  "Indiranagar 100ft Road, Bengaluru",
  "Bandra West, Mumbai",
  "Connaught Place, New Delhi",
  "Jubilee Hills, Hyderabad",
];

export const INITIAL_DEMO_REPORTS: EmergencyReport[] = [
  {
    id: "SRQ-4115",
    reporterName: "Bikash Das",
    emergencyType: "Flood",
    location: "পাণ্ডু নদী ঘাট পথ (Pandu River Ghat Road)",
    landmark: "Near Ferry Terminal Gate",
    city: "Guwahati, Assam",
    description:
      "ব্ৰহ্মপুত্ৰৰ পানী বাঢ়ি অহাৰ বাবে তলৰ পথত পানী জমা হৈছে আৰু মানুহৰ যাতায়াতত অসুবিধা হৈছে।",
    reportLanguage: "as",
    englishTranslation:
      "Due to rising Brahmaputra river water, water has accumulated on the lower road, causing difficulties for residents commuting.",
    translationStatus: "machine",
    categoryDetails: {
      "Water Level": "Knee-deep (15–45 cm)",
      "Electrical Risk": "Outlets / transformer near water",
      "Occupants Stranded": "Stranded on ground floor",
    },
    status: "Logged Locally",
    createdAt: "2026-11-30T20:40:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T20:40:00+05:30",
        note: "Regional Assamese flood report logged locally with machine English translation.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4112",
    reporterName: "Aarav Mehta",
    emergencyType: "Flood",
    location: "Chennai Beach Road, Parrys",
    landmark: "Near Harbour Gate 2",
    city: "Chennai, Tamil Nadu",
    description:
      "Heavy rainfall has caused waterlogging in and around the Chennai Beach area. Low-lying roads experiencing water accumulation with rough coastal sea conditions.",
    categoryDetails: {
      "Water Level": "Knee-deep (15–45 cm)",
      "Electrical Risk": "Outlets / transformer near water",
      "Occupants Stranded": "Stranded in vehicle / basement",
    },
    status: "Logged Locally",
    createdAt: "2026-11-30T20:15:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T20:15:00+05:30",
        note: "Demo flood workflow submitted locally.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4108",
    reporterName: "Priya Nair",
    emergencyType: "Fire",
    location: "Sector 18 Market Lane",
    landmark: "Behind Metro Complex Exit",
    city: "Noida, Uttar Pradesh",
    description:
      "Electrical transformer sparking with visible smoke near commercial complex exit. Shopkeepers clearing adjacent corridor.",
    categoryDetails: {
      "Fire Source": "Electrical Short Circuit",
      "Smoke & Flames": "Heavy smoke in corridor",
      "Evacuation Status": "Evacuation in progress",
    },
    status: "Under Review",
    createdAt: "2026-11-30T18:20:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T18:20:00+05:30",
        note: "Demo fire workflow submitted locally.",
      },
      {
        status: "Under Review",
        timestamp: "2026-11-30T18:28:00+05:30",
        note: "Marked under review in local dashboard.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4103",
    reporterName: "Karthik Subramanian",
    emergencyType: "Road Accident",
    location: "Outer Ring Road Junction",
    landmark: "Marathahalli Flyover Ramp",
    city: "Bengaluru, Karnataka",
    description:
      "Two-wheeler collision on wet service lane; rider conscious with leg injury while traffic slows near turn.",
    categoryDetails: {
      "Vehicles Involved": "Two-wheeler",
      "Injury Status": "Minor / Conscious",
      "Road Obstruction": "Partial lane blocked",
    },
    status: "Logged Locally",
    createdAt: "2026-11-30T16:40:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T16:40:00+05:30",
        note: "Demo road accident workflow submitted locally.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4099",
    reporterName: "Rohan Kulkarni",
    emergencyType: "Medical Emergency",
    location: "FC Road Junction",
    landmark: "Near Bus Shelter 4",
    city: "Pune, Maharashtra",
    description:
      "Pedestrian fainted showing signs of dehydration; bystander requesting basic first-aid steps.",
    categoryDetails: {
      "Primary Symptom": "Heatstroke / Fainting",
      Consciousness: "Alert & speaking",
      "First Aid": "First aid started",
    },
    status: "Resolved",
    createdAt: "2026-11-30T15:10:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T15:10:00+05:30",
        note: "Demo medical workflow submitted locally.",
      },
      {
        status: "Resolved",
        timestamp: "2026-11-30T15:42:00+05:30",
        note: "Demo case closed locally.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4094",
    reporterName: "Sneha Iyer",
    emergencyType: "Cyclone",
    location: "Marine Drive Promenade",
    landmark: "Opposite Ferry Jetty",
    city: "Kochi, Kerala",
    description:
      "High coastal gusts knocking down tree branches along service lane; partial road blockage reported.",
    categoryDetails: {
      "Storm Impact": "High gusts / Fallen trees",
      "Power & Lines": "Power outage only",
      "Shelter Status": "Safe inside reinforced room",
    },
    status: "Under Review",
    createdAt: "2026-11-30T12:05:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T12:05:00+05:30",
        note: "Demo cyclone workflow submitted locally.",
      },
      {
        status: "Under Review",
        timestamp: "2026-11-30T12:15:00+05:30",
        note: "Reviewed in local demo log.",
      },
    ],
    isSample: true,
  },
  {
    id: "SRQ-4088",
    reporterName: "Meera Joshi",
    emergencyType: "Earthquake",
    location: "Sector 21 Block C",
    landmark: "Community Park Open Area",
    city: "Gurugram, Haryana",
    description:
      "Brief tremor felt across upper floors; residents evacuated calmly to open park with no injuries.",
    categoryDetails: {
      "Structural State": "Wall cracks / Fallen plaster",
      "Secondary Hazard": "No secondary hazard",
      "Shelter Position": "Evacuated to open ground",
    },
    status: "Resolved",
    createdAt: "2026-11-30T09:30:00+05:30",
    statusHistory: [
      {
        status: "Logged Locally",
        timestamp: "2026-11-30T09:30:00+05:30",
        note: "Demo earthquake workflow submitted locally.",
      },
      {
        status: "Resolved",
        timestamp: "2026-11-30T10:05:00+05:30",
        note: "All occupants accounted for.",
      },
    ],
    isSample: true,
  },
];

export const SAMPLE_DISASTER_ALERTS: DisasterAlert[] = [
  {
    id: "ALT-DEMO-01",
    title: "Chennai Beach Heavy Rainfall & Coastal Waterlogging",
    category: "Flood",
    severity: "High",
    region: "Chennai Beach & Adjacent Coastal Belt (Demo Scenario)",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Heavy rainfall has caused waterlogging in and around the Chennai Beach area. Low-lying roads may experience water accumulation, creating difficulties for pedestrians and vehicles. Coastal areas may also experience rough sea conditions.",
    guidance:
      "Avoid flooded subways and low-lying coastal roads, stay clear of rough surf, watch for submerged hazards or downed cables, and call 112 or 1078 if stranded.",
  },
  {
    id: "ALT-DEMO-02",
    title: "Industrial Corridor Electrical & Brush Fire Risk",
    category: "Fire",
    severity: "High",
    region: "Peri-Urban Industrial Belt (Demo Scenario)",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Simulated dry heat and elevated electrical load scenario increasing fire hazards across dense warehouse zones.",
    guidance:
      "Keep fire exits unobstructed, store flammable materials safely, and contact 101 or 112 immediately if smoke is spotted.",
  },
  {
    id: "ALT-DEMO-03",
    title: "Bay Coastal Cyclone Squall & Wind Gust Watch",
    category: "Cyclone",
    severity: "Critical",
    region: "Eastern Coastal Wards & Harbours (Demo Scenario)",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Simulated cyclonic squall scenario with wind gusts of 75–90 km/h and rough sea surge along coastal piers.",
    guidance:
      "Move away from coastal beaches, stay indoors in a reinforced interior room, and keep backup power banks charged.",
  },
  {
    id: "ALT-DEMO-04",
    title: "Expressway Low-Visibility & Wet Pavement Advisory",
    category: "Road Accident",
    severity: "Moderate",
    region: "National Highway Ring Corridors (Demo Scenario)",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Simulated heavy mist and standing rainwater increasing braking distance along urban arterial highways.",
    guidance:
      "Use low-beam headlights, maintain extended following gaps, and call 1073 or 112 for highway breakdown assistance.",
  },
  {
    id: "ALT-DEMO-05",
    title: "Seismic Tremor & Aftershock Preparedness Notice",
    category: "Earthquake",
    severity: "Moderate",
    region: "Northern Seismic Zone IV Demo District",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Simulated post-tremor safety drill advising structural inspection before re-entering multi-storey buildings.",
    guidance:
      "Drop, Cover, and Hold On during shaking; use stairs after tremors stop and check for LPG gas odor before switching lights.",
  },
  {
    id: "ALT-DEMO-06",
    title: "Urban Heat & Dehydration Medical Advisory",
    category: "Medical Emergency",
    severity: "Advisory",
    region: "Metropolitan Transit Hubs (Demo Scenario)",
    issuedLabel: "Demo Dataset · Simulated Alert",
    dataClassification: "Demo Dataset (Simulated)",
    summary:
      "Simulated afternoon heat index spike raising risks of heat exhaustion among outdoor commuters.",
    guidance:
      "Carry ORS/drinking water, rest in shaded areas, and dial 108 or 112 immediately if someone shows confusion or collapse.",
  },
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: "ec-112",
    serviceName: "National Emergency Response (ERSS)",
    number: "112",
    category: "Unified",
    description:
      "Verified all-in-one pan-India emergency number connecting Police, Fire, Ambulance, and Women/Child safety dispatch.",
    availability: "24/7 Toll-Free · Pan-India",
    verifiedSource: "Ministry of Home Affairs (ERSS India)",
    primary: true,
  },
  {
    id: "ec-108",
    serviceName: "Emergency Medical & Ambulance",
    number: "108",
    category: "Medical",
    description:
      "24-hour emergency ambulance dispatch for medical trauma, cardiac incidents, road accidents, and critical hospital transport.",
    availability: "24/7 Toll-Free",
    verifiedSource: "National Health Mission / State EMS",
  },
  {
    id: "ec-102",
    serviceName: "Ambulance & Maternal Care",
    number: "102",
    category: "Medical",
    description:
      "Dedicated medical transport for pregnant women, newborns, and urgent clinical hospital referrals.",
    availability: "24/7 Toll-Free",
    verifiedSource: "Ministry of Health & Family Welfare",
  },
  {
    id: "ec-101",
    serviceName: "Fire & Rescue Services",
    number: "101",
    category: "Fire",
    description:
      "Immediate dispatch for building fires, electrical hazards, gas leaks, structural collapse, and rescue operations.",
    availability: "24/7 Toll-Free",
    verifiedSource: "India State Fire Services",
  },
  {
    id: "ec-100",
    serviceName: "Police Control Room",
    number: "100",
    category: "Police",
    description:
      "Law enforcement response for public safety threats, traffic accidents, security incidents, and urgent assistance.",
    availability: "24/7 Toll-Free",
    verifiedSource: "State Police Control Rooms",
  },
  {
    id: "ec-1078",
    serviceName: "Disaster Management Helpline (NDMA)",
    number: "1078",
    category: "Disaster",
    description:
      "National Disaster Management Authority helpline for floods, cyclones, earthquakes, and relief coordination (State helpline: 1070).",
    availability: "24/7 Toll-Free",
    verifiedSource: "NDMA / State SDMA (1070 / 1078)",
  },
  {
    id: "ec-1073",
    serviceName: "Road Accident & Highway Helpline",
    number: "1073",
    category: "Highway",
    description:
      "Traffic accident & highway emergency assistance (also 1033 for National Highways Authority of India).",
    availability: "24/7 Toll-Free",
    verifiedSource: "Traffic Police / NHAI (1033)",
  },
  {
    id: "ec-1091",
    serviceName: "Women & Child Helplines",
    number: "1091",
    category: "Support",
    description:
      "Women's safety helpline (1091) and Childline emergency assistance (1098) for immediate protection support.",
    availability: "24/7 Toll-Free",
    verifiedSource: "MWCD & State Police (1091 / 1098)",
  },
];

export const QUICK_AI_PROMPTS: {
  label: string;
  query: string;
  emergencyType: EmergencyType;
}[] = [
  {
    label: "Chennai Beach flood",
    query:
      "Heavy rainfall has caused waterlogging in and around the Chennai Beach area. Low-lying roads may experience water accumulation, creating difficulties for pedestrians and vehicles. Coastal areas may also experience rough sea conditions.",
    emergencyType: "Flood",
  },
  {
    label: "Kitchen grease fire",
    query:
      "A pan of cooking oil caught fire on my kitchen stove and smoke is filling the room. What should I do right now?",
    emergencyType: "Fire",
  },
  {
    label: "Highway collision",
    query:
      "Two-wheeler collision on a busy city road; the rider is conscious with a leg injury and traffic is building up behind.",
    emergencyType: "Road Accident",
  },
  {
    label: "Chest pain & dizziness",
    query:
      "A family member is suddenly experiencing chest tightness, sweating, and dizziness while sitting at home.",
    emergencyType: "Medical Emergency",
  },
  {
    label: "Strong earthquake tremor",
    query:
      "We just felt strong earthquake tremors inside a 3rd-floor apartment and noticed hairline wall cracks. What should we do?",
    emergencyType: "Earthquake",
  },
  {
    label: "Cyclone gusts & outage",
    query:
      "Cyclone winds are rattling windows, trees are falling outside, and power just went out in our coastal neighborhood.",
    emergencyType: "Cyclone",
  },
  {
    label: "LPG gas leak smell",
    query:
      "Strong LPG gas smell coming from our utility balcony cylinder valve inside the house.",
    emergencyType: "Other Emergencies",
  },
];
