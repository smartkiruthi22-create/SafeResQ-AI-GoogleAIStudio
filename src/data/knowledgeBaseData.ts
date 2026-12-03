import type { KnowledgeBaseEntry } from "../types/emergency";

export const EMERGENCY_KNOWLEDGE_BASE: KnowledgeBaseEntry[] = [
  {
    id: "kb-flood",
    category: "Flood",
    title: "Floods, Urban Waterlogging & Coastal Surge",
    sourceStandard: "NDMA & Civil Defense Flood Safety Guidelines",
    summary:
      "Safe actions before, during, and after heavy rainfall, urban waterlogging, and flash flooding.",
    beforeSteps: [
      "Store important identity documents, medicines, and dry clothes in waterproof pouches.",
      "Keep emergency drinking water, a torch, power bank, and basic first-aid kit accessible.",
      "Identify high ground routes away from coastal shorelines, basements, and low-lying subways.",
    ],
    duringSteps: [
      "Switch off main electrical supply and gas valves if water enters ground-floor rooms.",
      "Move to upper floors or higher elevation immediately; avoid walking or driving through moving water.",
      "Stay clear of coastal beaches, breakwaters, and rough surf during heavy rain warnings.",
    ],
    afterSteps: [
      "Avoid touching wet electrical appliances or downed poles until cleared by utility technicians.",
      "Boil or chlorinate drinking water if municipal supply contamination is suspected.",
      "Photograph damage safely for local records after authorities declare the area safe.",
    ],
    doNotDo: [
      "Never wade into knee-deep flowing water where open drains or manholes may be hidden.",
      "Never drive a vehicle across a flooded underpass or submerged bridge.",
    ],
    primaryHelpline: "112 / 1078",
    keywords: [
      "flood",
      "waterlogging",
      "rain",
      "chennai",
      "coastal",
      "drain",
      "subway",
      "electricity",
      "surge",
    ],
  },
  {
    id: "kb-fire",
    category: "Fire",
    title: "Building, Electrical & Kitchen Fires",
    sourceStandard: "India Fire & Rescue Standard Safety Protocol",
    summary:
      "Immediate containment, smoke survival, and evacuation steps for residential and workplace fires.",
    beforeSteps: [
      "Keep stairwells, corridors, and emergency exits clear of storage or locked gates.",
      "Know the location of the nearest ABC fire extinguisher and building assembly point.",
      "Turn off LPG regulators at night and avoid overloading multi-plug electrical sockets.",
    ],
    duringSteps: [
      "Raise the fire alarm immediately and evacuate via stairways; never use elevators.",
      "Stay low to the floor where air is cleaner if smoke fills the room; cover nose and mouth with a damp cloth.",
      "For small cooking oil pan fires, slide a metal lid over the pan and turn off the burner.",
      "If clothing catches fire: Stop, Drop, and Roll to smother flames.",
    ],
    afterSteps: [
      "Gather at the outdoor assembly point and ensure everyone is accounted for.",
      "Do not re-enter the structure until Fire & Rescue personnel declare it safe.",
    ],
    doNotDo: [
      "Never pour water onto an oil, grease, or live electrical fire.",
      "Never open a hot closed door without testing its temperature with the back of your hand first.",
    ],
    primaryHelpline: "101 / 112",
    keywords: [
      "fire",
      "smoke",
      "grease",
      "kitchen",
      "electrical",
      "extinguisher",
      "evacuate",
      "flames",
      "burn",
    ],
  },
  {
    id: "kb-road-accident",
    category: "Road Accident",
    title: "Road Accidents & Highway Collision Response",
    sourceStandard: "MoRTH Good Samaritan & Trauma First-Response Guidelines",
    summary:
      "Scene safety, bystander protection, and trauma precautions during road collisions.",
    beforeSteps: [
      "Wear helmets or seatbelts on every trip and carry emergency contact details (ICE) in your wallet or phone.",
      "Keep a reflective warning triangle and basic sterile gauze kit inside four-wheelers.",
    ],
    duringSteps: [
      "Ensure your own safety first: park safely off the lane and switch on hazard warning lights.",
      "Call 112 or 108 immediately with exact highway marker, junction name, or landmark.",
      "Keep the injured person still; apply gentle direct pressure with clean cloth on active bleeding.",
    ],
    afterSteps: [
      "Stay near the scene to guide incoming ambulance and police units if it is safe to do so.",
      "Keep crowds back so the injured person has fresh air and unobstructed ambulance access.",
    ],
    doNotDo: [
      "Never move a crash victim with suspected neck, spine, or head injury unless there is imminent fire or traffic danger.",
      "Never remove a helmet forcefully from an unconscious rider unless trained and airway is blocked.",
    ],
    primaryHelpline: "112 / 108 / 1073",
    keywords: [
      "road",
      "accident",
      "collision",
      "highway",
      "traffic",
      "bleeding",
      "vehicle",
      "helmet",
      "crash",
    ],
  },
  {
    id: "kb-medical",
    category: "Medical Emergency",
    title: "Medical Emergencies, Cardiac Distress & First Aid",
    sourceStandard: "Red Cross & Basic Life Support First-Aid Principles",
    summary:
      "Calm stabilization and emergency dispatch steps for sudden illness, cardiac distress, fainting, or trauma.",
    beforeSteps: [
      "Save local hospital numbers, blood group, and family allergy/medication notes on your phone.",
      "Maintain a home first-aid kit with sterile gauze, bandages, antiseptic, and ORS packets.",
    ],
    duringSteps: [
      "Call 108 or 112 immediately for chest pain, severe bleeding, seizures, or unresponsiveness.",
      "Check breathing and responsiveness; loosen tight collars and keep the person comfortable.",
      "If fainting or heatstroke is suspected, move the person to shade, elevate legs slightly if conscious, and cool with damp cloths.",
    ],
    afterSteps: [
      "Share exact symptom onset time and known medical conditions with arriving paramedics.",
      "Keep pathways and apartment elevators ready for stretcher access.",
    ],
    doNotDo: [
      "Never give food, water, or oral medication to an unconscious or semi-conscious person.",
      "Never drive yourself if experiencing acute chest pain or severe dizziness.",
    ],
    primaryHelpline: "108 / 102 / 112",
    keywords: [
      "medical",
      "chest pain",
      "cardiac",
      "breathing",
      "fainting",
      "heatstroke",
      "bleeding",
      "ambulance",
      "first aid",
    ],
  },
  {
    id: "kb-earthquake",
    category: "Earthquake",
    title: "Earthquake Drop-Cover-Hold & Post-Tremor Safety",
    sourceStandard: "NDMA Earthquake Preparedness & Structural Safety Guide",
    summary:
      "Immediate protective posture during tremors and safe evacuation checks afterward.",
    beforeSteps: [
      "Anchor tall bookshelves, heavy mirrors, and water heaters to structural walls.",
      "Identify sturdy desks/tables and interior load-bearing corners away from glass windows.",
    ],
    duringSteps: [
      "If indoors: Drop to hands and knees, Cover your head and neck under a sturdy table, and Hold On until shaking stops.",
      "If outdoors: Move to an open area clear of buildings, trees, streetlights, and overhead power lines.",
      "If driving: Pull over safely away from flyovers, bridges, and poles, and stay inside until shaking stops.",
    ],
    afterSteps: [
      "Exit calmly using stairways once shaking stops; prepare for possible aftershocks.",
      "Check for LPG gas odors or structural cracks before re-entering any building.",
    ],
    doNotDo: [
      "Never run downstairs or use elevators while the ground is still shaking.",
      "Never light matches or flip electrical switches if you smell gas after tremors.",
    ],
    primaryHelpline: "112 / 1078",
    keywords: [
      "earthquake",
      "tremor",
      "seismic",
      "aftershock",
      "drop cover hold",
      "cracks",
      "building",
      "collapse",
    ],
  },
  {
    id: "kb-cyclone",
    category: "Cyclone",
    title: "Cyclone High-Wind & Coastal Storm Preparedness",
    sourceStandard: "IMD & NDMA Cyclone Response Guidelines",
    summary:
      "Protecting households against cyclonic winds, flying debris, power outages, and coastal surge.",
    beforeSteps: [
      "Charge phones and power banks, fill clean drinking water containers, and secure loose rooftop/balcony items.",
      "Board or tape large glass windows and identify the nearest official cyclone shelter.",
    ],
    duringSteps: [
      "Stay indoors in the strongest interior room away from windows and glass doors.",
      "Disconnect non-essential appliances and keep battery-powered radio/torch handy.",
      "Do not step outside during a sudden calm—the eye of the cyclone may pass followed by reversing winds.",
    ],
    afterSteps: [
      "Wait for official clearance before leaving shelter; watch carefully for fallen trees and live cables.",
      "Avoid floodwater puddles and report snapped utility poles to local authorities.",
    ],
    doNotDo: [
      "Never venture out to beaches or harbours to watch high waves during cyclone warnings.",
      "Never touch fallen metal poles or dangling overhead wires.",
    ],
    primaryHelpline: "112 / 1078 / 1070",
    keywords: [
      "cyclone",
      "storm",
      "wind",
      "gust",
      "coastal",
      "surge",
      "power outage",
      "shelter",
      "trees",
    ],
  },
  {
    id: "kb-other",
    category: "Other Emergencies",
    title: "LPG Gas Leaks, Landslides & Downed Power Lines",
    sourceStandard: "Civil Safety & Utility Hazard Response Guidelines",
    summary:
      "Handling hazardous gas leaks, slope landslides, and downed electrical infrastructure safely.",
    beforeSteps: [
      "Use BIS-certified LPG hoses and inspect cylinder regulators regularly for wear.",
      "Note hillside drainage cracks during prolonged monsoon rain in hilly regions.",
    ],
    duringSteps: [
      "For gas leaks: Open all doors and windows wide, turn off the cylinder regulator knob, and move outdoors.",
      "For downed power lines: Stay at least 10 meters away and warn pedestrians to keep clear.",
      "For landslides: Move rapidly away from the path of debris toward perpendicular stable ground.",
    ],
    afterSteps: [
      "Call 112, 101, or local gas/electricity emergency numbers from outside the hazard zone.",
      "Only re-enter after qualified utility or disaster technicians confirm safety.",
    ],
    doNotDo: [
      "Never turn electrical switches, doorbells, phones, or stove lighters on or off inside a gas-filled room.",
      "Never attempt to move fallen electrical cables using sticks or dry objects.",
    ],
    primaryHelpline: "112 / 101 / 1078",
    keywords: [
      "gas leak",
      "lpg",
      "landslide",
      "power line",
      "chemical",
      "cable",
      "mudslide",
      "hazard",
      "other",
    ],
  },
];
