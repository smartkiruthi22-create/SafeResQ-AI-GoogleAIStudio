import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const ALLOWED_DISASTER_CATEGORIES = [
    "Flood",
    "Fire",
    "Road Accident",
    "Medical Emergency",
    "Earthquake",
    "Cyclone",
    "Other Emergencies",
  ] as const;

  const ALLOWED_IMAGE_MIMES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);

  app.post("/api/analyze-image", async (req, res) => {
    try {
      const { base64Data, mimeType, languageCode, languageName } =
        req.body ?? {};

      if (
        typeof mimeType !== "string" ||
        !ALLOWED_IMAGE_MIMES.has(mimeType.trim())
      ) {
        res.status(400).json({
          error: "Only JPEG, PNG, and WebP disaster images are supported.",
        });
        return;
      }

      if (typeof base64Data !== "string" || base64Data.trim().length < 64) {
        res.status(400).json({
          error: "A valid uploaded image is required for analysis.",
        });
        return;
      }

      const cleanedBase64 = base64Data
        .replace(/^data:image\/[a-zA-Z+]+;base64,/, "")
        .trim();

      // Reject excessively large payloads (> ~6 MB encoded)
      if (cleanedBase64.length > 8_000_000 || !/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
        res.status(400).json({
          error: "Image payload is invalid or exceeds the size limit.",
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Image Analysis requires a configured GEMINI_API_KEY in Settings > Secrets. You can still select a disaster category manually.",
        });
        return;
      }

      const targetLangCode =
        typeof languageCode === "string" && languageCode.trim()
          ? languageCode.trim()
          : "en";
      const targetLangName =
        typeof languageName === "string" && languageName.trim()
          ? languageName.trim()
          : "English";
      const isRegional = targetLangCode !== "en";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType.trim(),
                data: cleanedBase64,
              },
            },
            {
              text:
                "Analyze this uploaded image to identify any possible emergency or disaster scenario. " +
                `Write 'visualSummary', 'observedHazards', and 'suggestedSafetyNote' in simple, clear ${targetLangName}. ` +
                (isRegional
                  ? "Also write 'englishSummary' in clear English for emergency administrators. "
                  : "Set 'englishSummary' equal to 'visualSummary'. ") +
                "Classify 'detectedCategory' strictly as one of: Flood, Fire, Road Accident, Medical Emergency, Earthquake, Cyclone, Other Emergencies.",
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are SafeResQ AI's visual hazard assessment assistant. Inspect the uploaded photo objectively to identify possible disaster indicators (Flood, Fire, Road Accident, Medical Emergency, Earthquake, Cyclone, or Other Emergencies). " +
            "CRITICAL RULE: NEVER infer, guess, or fabricate any street address, neighborhood, city, landmark name, or GPS coordinates from visual clues in the image. " +
            "If the image shows no obvious disaster or is unclear, set 'noDisasterDetected' to true, choose 'Other Emergencies' with 'Low' confidence, and state what is visible honestly. " +
            "Never diagnose medical conditions or claim emergency services were contacted. Always include a reminder to call 112 for real emergencies.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedCategory: {
                type: Type.STRING,
                description:
                  "Exactly one of: Flood, Fire, Road Accident, Medical Emergency, Earthquake, Cyclone, Other Emergencies",
              },
              confidence: {
                type: Type.STRING,
                description: "One of: High, Medium, Low",
              },
              visualSummary: {
                type: Type.STRING,
                description:
                  "1-2 sentence objective summary of visible disaster indicators in the target language, without guessing geographic location.",
              },
              englishSummary: {
                type: Type.STRING,
                description:
                  "1-2 sentence English summary for emergency administrators.",
              },
              observedHazards: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "2 to 4 brief visual cues observed in the image in the target language.",
              },
              suggestedSafetyNote: {
                type: Type.STRING,
                description:
                  "Short precautionary safety reminder in the target language advising to call 112 in real emergencies.",
              },
              noDisasterDetected: {
                type: Type.BOOLEAN,
                description:
                  "True if no disaster or emergency hazard is clearly visible.",
              },
            },
            required: [
              "detectedCategory",
              "confidence",
              "visualSummary",
              "englishSummary",
              "observedHazards",
              "suggestedSafetyNote",
              "noDisasterDetected",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error:
            "The AI vision model returned an empty response. Please choose the category manually.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const validCategory = ALLOWED_DISASTER_CATEGORIES.includes(
        parsed.detectedCategory
      )
        ? parsed.detectedCategory
        : "Other Emergencies";
      const validConfidence = ["High", "Medium", "Low"].includes(
        parsed.confidence
      )
        ? parsed.confidence
        : "Medium";

      res.json({
        detectedCategory: validCategory,
        confidence: validConfidence,
        visualSummary: String(parsed.visualSummary || ""),
        englishSummary: String(parsed.englishSummary || parsed.visualSummary || ""),
        observedHazards: Array.isArray(parsed.observedHazards)
          ? parsed.observedHazards.map(String).slice(0, 5)
          : [],
        suggestedSafetyNote: String(
          parsed.suggestedSafetyNote ||
            "Please confirm your category and call 112 immediately for real emergencies."
        ),
        noDisasterDetected: Boolean(parsed.noDisasterDetected),
        analyzedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Image analysis failed.";
      console.error("AI Image Analysis error:", message);

      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error:
            "Rate limit reached on the AI vision service. Please wait a moment and retry or select the category manually.",
        });
        return;
      }

      res.status(500).json({
        error:
          "Unable to analyze the uploaded image right now. You can continue reporting by selecting the emergency category manually.",
      });
    }
  });

  app.post("/api/geocode", async (req, res) => {
    try {
      const mapsApiKey =
        process.env.VITE_GOOGLE_MAPS_API_KEY ||
        process.env.GOOGLE_MAPS_API_KEY;

      if (
        !mapsApiKey ||
        mapsApiKey === "MY_GOOGLE_MAPS_API_KEY"
      ) {
        res.status(503).json({
          error:
            "Google Maps Geocoding key is not configured. Enter your address manually below.",
        });
        return;
      }

      const { mode, lat, lng, address, languageCode } = req.body ?? {};
      const lang =
        typeof languageCode === "string" && languageCode.trim()
          ? languageCode.trim()
          : "en";

      const extractCityFromComponents = (
        components: Array<{
          longText?: string;
          long_name?: string;
          types?: string[];
        }> = []
      ): string | undefined => {
        const locality = components.find((c) =>
          c.types?.includes("locality")
        );
        const admin2 = components.find((c) =>
          c.types?.includes("administrative_area_level_2")
        );
        const admin1 = components.find((c) =>
          c.types?.includes("administrative_area_level_1")
        );
        const match = locality ?? admin2 ?? admin1;
        return match?.longText ?? match?.long_name;
      };

      if (mode === "reverse") {
        if (
          typeof lat !== "number" ||
          typeof lng !== "number" ||
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          Math.abs(lat) > 90 ||
          Math.abs(lng) > 180
        ) {
          res.status(400).json({ error: "Valid latitude and longitude are required." });
          return;
        }

        // Geocoding API v4 Reverse Geocoding
        const v4Url = new URL("https://geocode.googleapis.com/v4/geocode/location");
        v4Url.searchParams.append("location.latitude", String(lat));
        v4Url.searchParams.append("location.longitude", String(lng));
        v4Url.searchParams.append("languageCode", lang);

        const v4Res = await fetch(v4Url.toString(), {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": mapsApiKey,
            "X-Goog-FieldMask":
              "results.placeId,results.formattedAddress,results.addressComponents,results.location,results.granularity",
            "X-Goog-Maps-Solution-ID": "gmp_mcp_codeassist_v1_aistudio",
          },
        });

        if (v4Res.status === 429) {
          res.status(429).json({
            quotaExceeded: true,
            error: "Google Maps geocoding quota reached. Please enter or adjust the address manually.",
          });
          return;
        }

        if (v4Res.ok) {
          const data = await v4Res.json();
          const first = data?.results?.[0];
          res.json({
            formattedAddress: first?.formattedAddress ?? null,
            city: extractCityFromComponents(first?.addressComponents) ?? null,
            latitude: lat,
            longitude: lng,
            granularity: first?.granularity ?? null,
          });
          return;
        }

        // Fallback to standard Geocoding REST API if v4 endpoint is unavailable for this key
        const stdUrl = new URL("https://maps.googleapis.com/maps/api/geocode/json");
        stdUrl.searchParams.append("latlng", `${lat},${lng}`);
        stdUrl.searchParams.append("language", lang);
        stdUrl.searchParams.append("key", mapsApiKey);

        const stdRes = await fetch(stdUrl.toString());
        const stdData = await stdRes.json();
        if (stdRes.status === 429 || stdData?.status === "OVER_QUERY_LIMIT") {
          res.status(429).json({
            quotaExceeded: true,
            error: "Google Maps geocoding quota reached. Please enter the address manually.",
          });
          return;
        }
        const firstStd = stdData?.results?.[0];
        res.json({
          formattedAddress: firstStd?.formatted_address ?? null,
          city: extractCityFromComponents(firstStd?.address_components) ?? null,
          latitude: lat,
          longitude: lng,
          granularity: firstStd?.geometry?.location_type ?? null,
        });
        return;
      }

      if (mode === "forward") {
        if (
          typeof address !== "string" ||
          address.trim().length < 2 ||
          address.trim().length > 250
        ) {
          res.status(400).json({
            error: "Please enter a valid street address or place name (2–250 chars).",
          });
          return;
        }

        const encodedAddr = encodeURIComponent(address.trim());
        const v4Url = new URL(
          `https://geocode.googleapis.com/v4/geocode/address/${encodedAddr}`
        );
        v4Url.searchParams.append("languageCode", lang);
        v4Url.searchParams.append("regionCode", "in");

        const v4Res = await fetch(v4Url.toString(), {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": mapsApiKey,
            "X-Goog-FieldMask":
              "results.placeId,results.formattedAddress,results.addressComponents,results.location,results.granularity",
            "X-Goog-Maps-Solution-ID": "gmp_mcp_codeassist_v1_aistudio",
          },
        });

        if (v4Res.status === 429) {
          res.status(429).json({
            quotaExceeded: true,
            error: "Google Maps geocoding quota reached.",
          });
          return;
        }

        if (v4Res.ok) {
          const data = await v4Res.json();
          const first = data?.results?.[0];
          res.json({
            formattedAddress: first?.formattedAddress ?? null,
            city: extractCityFromComponents(first?.addressComponents) ?? null,
            latitude: first?.location?.latitude ?? null,
            longitude: first?.location?.longitude ?? null,
            granularity: first?.granularity ?? null,
          });
          return;
        }

        const stdUrl = new URL("https://maps.googleapis.com/maps/api/geocode/json");
        stdUrl.searchParams.append("address", address.trim());
        stdUrl.searchParams.append("region", "in");
        stdUrl.searchParams.append("language", lang);
        stdUrl.searchParams.append("key", mapsApiKey);

        const stdRes = await fetch(stdUrl.toString());
        const stdData = await stdRes.json();
        if (stdRes.status === 429 || stdData?.status === "OVER_QUERY_LIMIT") {
          res.status(429).json({
            quotaExceeded: true,
            error: "Google Maps geocoding quota reached.",
          });
          return;
        }
        const firstStd = stdData?.results?.[0];
        res.json({
          formattedAddress: firstStd?.formatted_address ?? null,
          city: extractCityFromComponents(firstStd?.address_components) ?? null,
          latitude: firstStd?.geometry?.location?.lat ?? null,
          longitude: firstStd?.geometry?.location?.lng ?? null,
          granularity: firstStd?.geometry?.location_type ?? null,
        });
        return;
      }

      res.status(400).json({ error: "Unsupported geocoding mode." });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Geocoding request failed.";
      console.error("Geocoding proxy error:", message);
      res.status(500).json({
        error: "Unable to resolve address automatically right now. You can edit the address manually.",
      });
    }
  });

  app.post("/api/assistant", async (req, res) => {
    try {
      const {
        query,
        emergencyType,
        location,
        categoryDetails,
        languageCode,
        languageName,
      } = req.body ?? {};

      if (typeof query !== "string" || query.trim().length < 4) {
        res.status(400).json({
          error: "Please describe the situation in at least 4 characters.",
        });
        return;
      }

      if (query.trim().length > 1200) {
        res.status(400).json({
          error: "Please keep your description under 1,200 characters.",
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Emergency Assistant requires a configured GEMINI_API_KEY in Settings > Secrets. For real emergencies, please call 112 immediately.",
        });
        return;
      }

      const targetLangCode =
        typeof languageCode === "string" && languageCode.trim()
          ? languageCode.trim()
          : "en";
      const targetLangName =
        typeof languageName === "string" && languageName.trim()
          ? languageName.trim()
          : "English";
      const isRegional = targetLangCode !== "en";

      const detailsSummary =
        categoryDetails && typeof categoryDetails === "object"
          ? Object.entries(categoryDetails as Record<string, unknown>)
              .filter(
                ([, val]) => typeof val === "string" && val.trim().length > 0
              )
              .map(([k, v]) => `${k}: ${String(v)}`)
              .join(" | ")
          : null;

      const contextLines = [
        `User Situation: ${query.trim()}`,
        `Target Output Language: ${targetLangName} (code: ${targetLangCode})`,
        emergencyType
          ? `Selected Emergency Category: ${String(emergencyType)}`
          : null,
        location ? `User Reported Location: ${String(location)}` : null,
        detailsSummary ? `Structured Category Details: ${detailsSummary}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: contextLines,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are SafeResQ AI, a calm, responsible multilingual emergency preparedness assistant. " +
            `Respond to the user by writing 'category', 'summary', 'immediateSteps', 'doNotDo', and 'officialAdvisory' in simple, clear, everyday ${targetLangName} using its native script (keep sentences short and easy to read under stress). ` +
            (isRegional
              ? "Because the user selected a regional language, ALSO provide 'englishSummary' and 'englishSteps' in clear English so emergency administrators can understand the guidance. "
              : "Set 'englishSummary' to match 'summary' and 'englishSteps' to match 'immediateSteps'. ") +
            "Never diagnose medical conditions, never prescribe medication, and never claim that emergency services have been dispatched or contacted. " +
            "Always explicitly advise contacting official emergency services immediately (such as 112 in India) for real emergencies.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description:
                  "Emergency category name in the target language.",
              },
              urgency: {
                type: Type.STRING,
                description: "One of: Critical, High, Moderate, Low",
              },
              summary: {
                type: Type.STRING,
                description:
                  "A calm, simple 1-2 sentence overview in the target language.",
              },
              immediateSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "4 to 6 short, easy-to-understand safety steps in the target language.",
              },
              doNotDo: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "2 to 3 critical things to avoid in the target language.",
              },
              officialAdvisory: {
                type: Type.STRING,
                description:
                  "Advisory in the target language reminding the user to call 112 or official emergency services immediately.",
              },
              recommendedHelplines: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Relevant Indian emergency helplines, e.g. '112 — National Emergency', '108 — Ambulance', '101 — Fire', '100 — Police', '1078 — NDMA'.",
              },
              englishSummary: {
                type: Type.STRING,
                description:
                  "Concise English translation of the summary for emergency administrators.",
              },
              englishSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Concise English translation of immediateSteps for emergency administrators.",
              },
            },
            required: [
              "category",
              "urgency",
              "summary",
              "immediateSteps",
              "doNotDo",
              "officialAdvisory",
              "recommendedHelplines",
              "englishSummary",
              "englishSteps",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error:
            "The AI assistant returned an empty response. Please try again or call 112 for urgent help.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ...parsed,
        targetLanguageCode: targetLangCode,
        targetLanguageName: targetLangName,
        isMachineTranslated: isRegional,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to generate guidance.";
      console.error("AI Assistant error:", message);

      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error:
            "Rate limit reached on the AI service. Please wait a moment and try again, or contact 112 directly for real emergencies.",
        });
        return;
      }

      res.status(500).json({
        error:
          "Unable to reach the AI guidance service right now. Please verify your API configuration or call 112 for immediate assistance.",
      });
    }
  });

  app.post("/api/translate", async (req, res) => {
    try {
      const { text, sourceLanguageName } = req.body ?? {};
      if (typeof text !== "string" || text.trim().length < 2) {
        res.status(400).json({ error: "Text to translate is required." });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Machine translation requires a configured GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Translate this emergency report text from ${String(sourceLanguageName || "an Indian regional language")} into clear, concise English for emergency dispatch administrators. Preserve all locations, hazards, and counts accurately.\n\nText:\n${text.trim()}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              englishTranslation: {
                type: Type.STRING,
                description: "Accurate, clear English translation.",
              },
            },
            required: ["englishTranslation"],
          },
        },
      });

      const raw = (response.text ?? "").trim();
      const parsed = JSON.parse(raw);
      res.json({ englishTranslation: parsed.englishTranslation });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Translation failed.";
      console.error("Translation error:", message);
      res.status(500).json({
        error: "Unable to translate report right now. Administrators can type a manual English note.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SafeResQ AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
