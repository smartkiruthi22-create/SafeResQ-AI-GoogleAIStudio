// Browser Web Speech API helpers with graceful feature detection

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function startVoiceRecognition(options: {
  bcp47: string;
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError(
      "Voice input is not supported in this browser. Please type your emergency details directly."
    );
    options.onEnd();
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = options.bcp47;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcripts: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const item = event.results[i];
        if (item?.[0]?.transcript) {
          transcripts.push(item[0].transcript.trim());
        }
      }
      const combined = transcripts.join(" ").trim();
      if (combined) {
        options.onTranscript(combined);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        options.onError(
          "Microphone access was declined. You can continue typing immediately."
        );
      } else if (event.error === "no-speech") {
        options.onError("No speech detected. Please try speaking again or type directly.");
      } else {
        options.onError("Voice recognition could not complete. Please type directly.");
      }
    };

    recognition.onend = () => {
      options.onEnd();
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    };
  } catch {
    options.onError("Unable to start voice recognition. Please type directly.");
    options.onEnd();
    return null;
  }
}

export function speakText(options: {
  text: string;
  bcp47: string;
  onEnd?: () => void;
}): boolean {
  if (!isSpeechSynthesisSupported()) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(options.text);
    utterance.lang = options.bcp47;
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = options.bcp47.split("-")[0].toLowerCase();
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === options.bcp47.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    if (options.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}
