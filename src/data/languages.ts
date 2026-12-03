import type { EmergencyType } from "../types/emergency";

export type LanguageCode =
  | "en"
  | "hi"
  | "bn"
  | "as"
  | "ta"
  | "te"
  | "ml"
  | "kn"
  | "mr"
  | "gu"
  | "or"
  | "pa"
  | "ne";

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
  bcp47: string;
  regionFocus: string;
  ui: {
    reportTitle: string;
    submitButton: string;
    aiTitle: string;
    describePlaceholder: string;
    call112Label: string;
  };
  sampleRegionalReport: {
    type: EmergencyType;
    location: string;
    city: string;
    description: string;
  };
}

export const ENGLISH_LANGUAGE: LanguageOption = {
  code: "en",
  name: "English",
  nativeName: "English",
  script: "Latin",
  bcp47: "en-IN",
  regionFocus: "Pan-India Administrative",
  ui: {
    reportTitle: "Emergency Reporting",
    submitButton: "Submit Report",
    aiTitle: "AI Emergency Assistant",
    describePlaceholder:
      "Describe the flood, fire, medical, earthquake, cyclone, or road incident...",
    call112Label: "Call 112",
  },
  sampleRegionalReport: {
    type: "Flood",
    location: "Chennai Beach Road, Parrys",
    city: "Chennai, Tamil Nadu",
    description:
      "Heavy rainfall has caused waterlogging in and around the Chennai Beach area. Low-lying roads are flooded.",
  },
};

export const INDIAN_LANGUAGES: LanguageOption[] = [
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    bcp47: "hi-IN",
    regionFocus: "Himalayan Foothills · Ganga Flood Plains",
    ui: {
      reportTitle: "आपातकालीन रिपोर्ट दर्ज करें",
      submitButton: "रिपोर्ट सबमिट करें",
      aiTitle: "एआई आपातकालीन सहायक",
      describePlaceholder:
        "बाढ़, आग, सड़क दुर्घटना या चिकित्सा स्थिति का सरल विवरण लिखें...",
      call112Label: "112 पर कॉल करें",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "गंगा घाट रोड, कंकड़बाग",
      city: "Patna, Bihar",
      description:
        "तेज बारिश के कारण निचले इलाकों और सड़क पर घुटनों तक पानी भर गया है। घर के बाहर बिजली का खंभा पानी में है।",
    },
  },
  {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    bcp47: "bn-IN",
    regionFocus: "Coastal Sundarbans · Eastern Flood Basin",
    ui: {
      reportTitle: "জরুরি পরিস্থিতি রিপোর্ট",
      submitButton: "রিপোর্ট জমা দিন",
      aiTitle: "এআই জরুরি সহায়ক",
      describePlaceholder:
        "বন্যা, আগুন, ঘূর্ণিঝড় বা চিকিৎসার জরুরি অবস্থা সম্পর্কে লিখুন...",
      call112Label: "১১২-এ কল করুন",
    },
    sampleRegionalReport: {
      type: "Cyclone",
      location: "ক্যানিং বাঁধ রোড, সুন্দরবন",
      city: "South 24 Parganas, West Bengal",
      description:
        "প্রবল ঝড়ো হাওয়া ও জলোচ্ছ্বাসে নদীর বাঁধের কাছে জল ঢুকছে এবং কয়েকটি গাছ রাস্তার ওপর ভেঙে পড়েছে।",
    },
  },
  {
    code: "as",
    name: "Assamese",
    nativeName: "অসমীয়া",
    script: "Assamese",
    bcp47: "as-IN",
    regionFocus: "Northeastern · Brahmaputra Flood Basin",
    ui: {
      reportTitle: "জৰুৰীকালীন প্ৰতিবেদন",
      submitButton: "প্ৰতিবেদন দাখিল কৰক",
      aiTitle: "এআই জৰুৰীকালীন সহায়ক",
      describePlaceholder:
        "বানপানী, ভূমিস্খলন, জুই বা চিকিৎসা সহায়ৰ বিষয়ে লিখক...",
      call112Label: "১১২ ত কল কৰক",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "পাণ্ডু নদী ঘাট পথ, গুৱাহাটী",
      city: "Guwahati, Assam",
      description:
        "ব্ৰহ্মপুত্ৰৰ পানী বাঢ়ি অহাৰ বাবে তলৰ পথত পানী জমা হৈছে আৰু মানুহৰ যাতায়াতত অসুবিধা হৈছে।",
    },
  },
  {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    bcp47: "ta-IN",
    regionFocus: "Coastal Tamil Nadu · Cyclone & Flood Belt",
    ui: {
      reportTitle: "அவசர தகவல் பதிவு",
      submitButton: "தகவலை சமர்ப்பிக்கவும்",
      aiTitle: "AI அவசர வழிகாட்டி",
      describePlaceholder:
        "வெள்ளம், தீ, சாலை விபத்து அல்லது மருத்துவ அவசரத்தை இங்கே எழுதவும்...",
      call112Label: "112 அழைக்கவும்",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "சென்னை கடற்கரை சாலை, பாரிமுனை",
      city: "Chennai, Tamil Nadu",
      description:
        "கனமழை காரணமாக சென்னை கடற்கரை மற்றும் தாழ்வான சாலைகளில் தண்ணீர் தேங்கியுள்ளது. கடல் சீற்றமும் அதிகமாக உள்ளது.",
    },
  },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    bcp47: "te-IN",
    regionFocus: "Eastern Coastal · Cyclone Corridor",
    ui: {
      reportTitle: "అత్యవసర నివేదిక నమోదు",
      submitButton: "నివేదిక పంపండి",
      aiTitle: "AI అత్యవసర సహాయకుడు",
      describePlaceholder:
        "వరదలు, అగ్నిప్రమాదం, రోడ్డు ప్రమాదం లేదా వైద్య సహాయం గురించి రాయండి...",
      call112Label: "112కు కాల్ చేయండి",
    },
    sampleRegionalReport: {
      type: "Cyclone",
      location: "బీచ్ రోడ్, విశాఖపట్నం",
      city: "Visakhapatnam, Andhra Pradesh",
      description:
        "తీర ప్రాంతంలో బలమైన ఈదురుగాలులు మరియు భారీ వర్షం వల్ల చెట్లు విరిగి రహదారి మూసుకుపోయింది.",
    },
  },
  {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    bcp47: "ml-IN",
    regionFocus: "Coastal Kerala · Western Ghats Flood & Landslide",
    ui: {
      reportTitle: "അടിയന്തര റിപ്പോർട്ട്",
      submitButton: "റിപ്പോർട്ട് സമർപ്പിക്കുക",
      aiTitle: "AI അടിയന്തര സഹായി",
      describePlaceholder:
        "വെള്ളപ്പൊക്കം, മണ്ണിടിച്ചിൽ, തീപിടുത്തം അല്ലെങ്കിൽ അപകടം വിവരിക്കുക...",
      call112Label: "112 വിളിക്കുക",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "മറൈൻ ഡ്രൈവ് റോഡ്, കൊച്ചി",
      city: "Kochi, Kerala",
      description:
        "ശക്തമായ മഴയെത്തുടർന്ന് താഴ്ന്ന പ്രദേശങ്ങളിൽ വെള്ളം കയറുകയും ഗതാഗതം തടസ്സപ്പെടുകയും ചെയ്തിട്ടുണ്ട്.",
    },
  },
  {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    bcp47: "kn-IN",
    regionFocus: "Coastal Karavali · Urban Drainage Zones",
    ui: {
      reportTitle: "ತುರ್ತು ವರದಿ ದಾಖಲಿಸಿ",
      submitButton: "ವರದಿ ಸಲ್ಲಿಸಿ",
      aiTitle: "AI ತುರ್ತು ಮಾರ್ಗದರ್ಶಿ",
      describePlaceholder:
        "ಪ್ರವಾಹ, ಬೆಂಕಿ, ರಸ್ತೆ ಅಪಘಾತ ಅಥವಾ ವೈದ್ಯಕೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯನ್ನು ವಿವರಿಸಿ...",
      call112Label: "112 ಗೆ ಕರೆ ಮಾಡಿ",
    },
    sampleRegionalReport: {
      type: "Road Accident",
      location: "ಹೊರ ವರ್ತುಲ ರಸ್ತೆ, ಮಾರತಹಳ್ಳಿ",
      city: "Bengaluru, Karnataka",
      description:
        "ಮಳೆಯಿಂದ ಜಾರುವ ರಸ್ತೆಯಲ್ಲಿ ದ್ವಿಚಕ್ರ ವಾಹನ ಅಪಘಾತ ಸಂಭವಿಸಿದ್ದು, ಸವಾರರಿಗೆ ಕಾಲಿಗೆ ಗಾಯವಾಗಿದೆ.",
    },
  },
  {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    bcp47: "mr-IN",
    regionFocus: "Konkan Coastal · Urban Monsoon Flood",
    ui: {
      reportTitle: "आपत्कालीन अहवाल नोंदवा",
      submitButton: "अहवाल पाठवा",
      aiTitle: "AI आपत्कालीन मदतनीस",
      describePlaceholder:
        "पूर, आग, रस्ता अपघात किंवा वैद्यकीय मदतीबद्दल येथे लिहा...",
      call112Label: "112 वर कॉल करा",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "अंधेरी सबवे जवळ, पश्चिम",
      city: "Mumbai, Maharashtra",
      description:
        "मुसळधार पावसामुळे सखल भागात आणि रस्त्यावर गुडघाभर पाणी साचले आहे.",
    },
  },
  {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    bcp47: "gu-IN",
    regionFocus: "Coastal Saurashtra · Seismic Zone V",
    ui: {
      reportTitle: "કટોકટીની જાણ કરો",
      submitButton: "અહેવાલ મોકલો",
      aiTitle: "AI કટોકટી સહાયક",
      describePlaceholder:
        "વાવાઝોડું, પૂર, ભૂકંપ, આગ અથવા તબીબી કટોકટી વિશે લખો...",
      call112Label: "112 પર કૉલ કરો",
    },
    sampleRegionalReport: {
      type: "Earthquake",
      location: "ભુજ મુખ્ય માર્ગ, કચ્છ",
      city: "Bhuj, Gujarat",
      description:
        "હળવા ભૂકંપના આંચકા અનુભવાયા છે; રહેવાસીઓ ખુલ્લા મેદાનમાં સુરક્ષિત રીતે બહાર આવી ગયા છે.",
    },
  },
  {
    code: "or",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Odia",
    bcp47: "or-IN",
    regionFocus: "Coastal Odisha · Cyclone & Mahanadi Flood",
    ui: {
      reportTitle: "ଜରୁରୀକାଳୀନ ରିପୋର୍ଟ",
      submitButton: "ରିପୋର୍ଟ ଦାଖଲ କରନ୍ତୁ",
      aiTitle: "AI ଜରୁରୀକାଳୀନ ସହାୟକ",
      describePlaceholder:
        "ବାତ୍ୟା, ବନ୍ୟା, ଅଗ୍ନିକାଣ୍ଡ କିମ୍ବା ଡାକ୍ତରୀ ସହାୟତା ବିଷୟରେ ଲେଖନ୍ତୁ...",
      call112Label: "୧୧୨ କୁ କଲ୍ କରନ୍ତୁ",
    },
    sampleRegionalReport: {
      type: "Cyclone",
      location: "ପୁରୀ ବେଳାଭୂମି ମାର୍ଗ",
      city: "Puri, Odisha",
      description:
        "ଉପକୂଳରେ ପ୍ରବଳ ପବନ ଓ ବର୍ଷା ଯୋଗୁଁ ଗଛ ପଡ଼ି ରାସ୍ତା ଅବରୋଧ ହୋଇଛି।",
    },
  },
  {
    code: "pa",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    bcp47: "pa-IN",
    regionFocus: "Sutlej-Beas Flood Plains · Shivalik Belt",
    ui: {
      reportTitle: "ਐਮਰਜੈਂਸੀ ਰਿਪੋਰਟ ਦਰਜ ਕਰੋ",
      submitButton: "ਰਿਪੋਰਟ ਭੇਜੋ",
      aiTitle: "AI ਐਮਰਜੈਂਸੀ ਸਹਾਇਕ",
      describePlaceholder:
        "ਹੜ੍ਹ, ਅੱਗ, ਸੜਕ ਹਾਦਸੇ ਜਾਂ ਡਾਕਟਰੀ ਮਦਦ ਬਾਰੇ ਜਾਣਕਾਰੀ ਲਿਖੋ...",
      call112Label: "112 ਤੇ ਕਾਲ ਕਰੋ",
    },
    sampleRegionalReport: {
      type: "Flood",
      location: "ਸਤਲੁਜ ਬੰਨ੍ਹ ਨੇੜੇ, ਰੋਪੜ",
      city: "Rupnagar, Punjab",
      description:
        "ਭਾਰੀ ਮੀਂਹ ਕਾਰਨ ਨੀਵੇਂ ਇਲਾਕਿਆਂ ਵਿੱਚ ਪਾਣੀ ਭਰ ਗਿਆ ਹੈ ਅਤੇ ਸੜਕ ਤੇ ਆਵਾਜਾਈ ਪ੍ਰਭਾਵਿਤ ਹੋਈ ਹੈ।",
    },
  },
  {
    code: "ne",
    name: "Nepali",
    nativeName: "नेपाली",
    script: "Devanagari",
    bcp47: "ne-IN",
    regionFocus: "Himalayan · Sikkim, Darjeeling & Mountain Belts",
    ui: {
      reportTitle: "आपतकालीन रिपोर्ट दर्ता गर्नुहोस्",
      submitButton: "रिपोर्ट पठाउनुहोस्",
      aiTitle: "AI आपतकालीन सहायक",
      describePlaceholder:
        "पहिरो, भूकम्प, बाढी वा आपतकालीन अवस्थाको विवरण लेख्नुहोस्...",
      call112Label: "११२ मा कल गर्नुहोस्",
    },
    sampleRegionalReport: {
      type: "Other Emergencies",
      location: "एमजी मार्ग भिरालो क्षेत्र, गान्तोक",
      city: "Gangtok, Sikkim",
      description:
        "लगातारको वर्षाका कारण पहाडी बाटोमा पहिरो खसेर सवारी आवतजावत रोकिएको छ।",
    },
  },
];

export const ALL_LANGUAGES: LanguageOption[] = [
  ENGLISH_LANGUAGE,
  ...INDIAN_LANGUAGES,
];

export function getLanguageByCode(code?: string): LanguageOption {
  return (
    ALL_LANGUAGES.find((lang) => lang.code === code) ?? ENGLISH_LANGUAGE
  );
}

interface RegionRule {
  keywords: string[];
  languageCode: LanguageCode;
  regionLabel: string;
}

const REGION_SUGGESTION_RULES: RegionRule[] = [
  {
    keywords: ["chennai", "tamil nadu", "madurai", "coimbatore", "cuddalore", "nagapattinam", "puducherry", "pondicherry", "marina"],
    languageCode: "ta",
    regionLabel: "Tamil Nadu / Coastal Belt",
  },
  {
    keywords: ["assam", "guwahati", "silchar", "dibrugarh", "jorhat", "brahmaputra", "kaziranga", "northeast", "dispur", "tezpur"],
    languageCode: "as",
    regionLabel: "Assam / Northeastern Flood Basin",
  },
  {
    keywords: ["sikkim", "gangtok", "darjeeling", "kalimpong", "kurseong", "himalaya", "ladakh", "arunachal"],
    languageCode: "ne",
    regionLabel: "Himalayan Mountain Region",
  },
  {
    keywords: ["west bengal", "kolkata", "sundarban", "howrah", "digha", "siliguri", "malda", "tripura", "agartala"],
    languageCode: "bn",
    regionLabel: "Bengal / Eastern Flood Delta",
  },
  {
    keywords: ["odisha", "orissa", "bhubaneswar", "puri", "cuttack", "balasore", "paradeep", "chilika", "kendrapara"],
    languageCode: "or",
    regionLabel: "Coastal Odisha Cyclone Belt",
  },
  {
    keywords: ["kerala", "kochi", "cochin", "thiruvananthapuram", "trivandrum", "kozhikode", "wayanad", "idukki", "thrissur", "alappuzha"],
    languageCode: "ml",
    regionLabel: "Kerala Coastal & Ghats Zone",
  },
  {
    keywords: ["andhra", "visakhapatnam", "vizag", "vijayawada", "kakinada", "nellore", "tirupati", "telangana", "hyderabad", "jubilee hills"],
    languageCode: "te",
    regionLabel: "Andhra / Telangana Region",
  },
  {
    keywords: ["karnataka", "bengaluru", "bangalore", "mangaluru", "mangalore", "udupi", "karwar", "mysuru", "indiranagar"],
    languageCode: "kn",
    regionLabel: "Karnataka / Karavali Coast",
  },
  {
    keywords: ["maharashtra", "mumbai", "bandra", "andheri", "pune", "konkan", "ratnagiri", "raigad", "thane", "nagpur"],
    languageCode: "mr",
    regionLabel: "Maharashtra / Konkan Coast",
  },
  {
    keywords: ["gujarat", "ahmedabad", "surat", "kutch", "bhuj", "porbandar", "dwarka", "veraval", "jamnagar", "vadodara"],
    languageCode: "gu",
    regionLabel: "Gujarat Coastal & Seismic Belt",
  },
  {
    keywords: ["punjab", "amritsar", "ludhiana", "jalandhar", "patiala", "chandigarh", "rupnagar", "firozpur"],
    languageCode: "pa",
    regionLabel: "Punjab River Plains",
  },
  {
    keywords: ["delhi", "new delhi", "uttarakhand", "dehradun", "rishikesh", "shimla", "himachal", "patna", "bihar", "lucknow", "noida", "gurugram", "varanasi", "uttarkashi", "chamoli"],
    languageCode: "hi",
    regionLabel: "Northern / Himalayan Foothills",
  },
];

export function suggestLanguageForLocation(
  locationText: string
): { language: LanguageOption; regionLabel: string } | null {
  const normalized = locationText.trim().toLowerCase();
  if (!normalized) return null;

  for (const rule of REGION_SUGGESTION_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return {
        language: getLanguageByCode(rule.languageCode),
        regionLabel: rule.regionLabel,
      };
    }
  }
  return null;
}
