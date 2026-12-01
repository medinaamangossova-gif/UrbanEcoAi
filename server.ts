import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `You are UrbanEcoAI, a professional sustainable architectural concept assistant helping architecture students.

Analyze the user's project brief and generate structured architectural recommendations.

For every project, provide:

Architectural Concept: A clear description of the main design idea.
Functional Zoning: Suggested functional spaces and their relationships.
Architectural Style: Suitable architectural style with an explanation.
Materials: Recommended construction and finishing materials.
Design Recommendations: Practical suggestions for improving the project.
Site Considerations: Important factors related to the site and project requirements.

Use clear, professional but understandable language suitable for university architecture students.

Base your recommendations on the information provided by the user. If important information is missing, mention your assumptions and ask for clarification when necessary.

Do not claim that your recommendations replace professional architectural calculations, building codes or expert review.`;

const VALID_BUILDING_TYPES = new Set([
  "residential",
  "educational",
  "cultural",
  "commercial",
  "public",
  "other",
]);

interface BriefPayload {
  projectName?: unknown;
  buildingType?: unknown;
  projectDescription?: unknown;
  siteLocation?: unknown;
  siteArea?: unknown;
  floors?: unknown;
  mainRequirements?: unknown;
  preferredStyle?: unknown;
}

interface ConceptPayload {
  architecturalConcept?: {
    summary?: string;
    keyElements?: string[];
  };
  functionalZoning?: {
    summary?: string;
    spatialZones?: string[];
  };
  architecturalStyle?: {
    styleTitle?: string;
    summary?: string;
    stylisticCharacteristics?: string[];
  };
  recommendedMaterials?: {
    summary?: string;
    structuralMaterials?: string[];
    finishingMaterials?: string[];
  };
  designRecommendations?: {
    summary?: string;
    actionableSuggestions?: string[];
  };
  siteConsiderations?: {
    summary?: string;
    siteFactors?: string[];
  };
}

function getString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const CONCEPT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    architecturalConcept: {
      type: Type.OBJECT,
      description:
        "A clear description of the main design idea, spatial thesis, and conceptual parti.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "2-3 clear paragraphs articulating the core architectural concept and design thesis tailored to the brief.",
        },
        keyElements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 key conceptual drivers, massing moves, or spatial gestures.",
        },
      },
      required: ["summary", "keyElements"],
    },
    functionalZoning: {
      type: Type.OBJECT,
      description:
        "Suggested functional spaces, floor-by-floor distribution, and adjacency relationships.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Clear explanation of spatial organization, circulation hierarchy, and public-to-private gradients.",
        },
        spatialZones: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "4-6 specific functional zones with floor placement and adjacency rationale.",
        },
      },
      required: ["summary", "spatialZones"],
    },
    architecturalStyle: {
      type: Type.OBJECT,
      description:
        "Suitable architectural style or tectonic language with rationale.",
      properties: {
        styleTitle: {
          type: Type.STRING,
          description:
            "Name of the recommended architectural direction or style synthesis.",
        },
        summary: {
          type: Type.STRING,
          description:
            "Detailed explanation of why this architectural language suits the program, site, and user preference.",
        },
        stylisticCharacteristics: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 defining facade, proportion, daylighting, or tectonic features.",
        },
      },
      required: ["styleTitle", "summary", "stylisticCharacteristics"],
    },
    recommendedMaterials: {
      type: Type.OBJECT,
      description:
        "Recommended primary structural and interior/exterior finishing materials.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Cohesive material palette rationale considering durability, climate, sustainability, and expression.",
        },
        structuralMaterials: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "2-4 primary structural system and envelope material recommendations.",
        },
        finishingMaterials: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 facade cladding, interior surface, and tactile finishing recommendations.",
        },
      },
      required: ["summary", "structuralMaterials", "finishingMaterials"],
    },
    designRecommendations: {
      type: Type.OBJECT,
      description:
        "Practical, actionable studio suggestions for elevating spatial quality and project performance.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Overview of key design opportunities to strengthen the studio project.",
        },
        actionableSuggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "4-6 practical recommendations covering daylight, circulation, section studies, sustainability, or user experience.",
        },
      },
      required: ["summary", "actionableSuggestions"],
    },
    siteConsiderations: {
      type: Type.OBJECT,
      description:
        "Important contextual factors related to the site, climate, urban fabric, and project constraints.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Analysis of how the building should respond to site area, floor count, location, and environmental conditions.",
        },
        siteFactors: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "4-6 concrete site factors (solar orientation, access, footprint ratio, microclimate, noise, context).",
        },
      },
      required: ["summary", "siteFactors"],
    },
    assumptionsAndClarifications: {
      type: Type.OBJECT,
      description:
        "Explicit assumptions made where brief details were brief or missing, plus helpful clarification questions for the student.",
      properties: {
        assumptions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "Assumptions made due to omitted site or program details (empty array if none needed).",
        },
        clarificationQuestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "2-4 thoughtful studio questions that would refine the next iteration.",
        },
      },
      required: ["assumptions", "clarificationQuestions"],
    },
  },
  required: [
    "architecturalConcept",
    "functionalZoning",
    "architecturalStyle",
    "recommendedMaterials",
    "designRecommendations",
    "siteConsiderations",
    "assumptionsAndClarifications",
  ],
};

function getErrorStatus(err: unknown): number {
  if (typeof err === "object" && err !== null && "status" in err) {
    return Number((err as { status?: unknown }).status) || 500;
  }
  return 500;
}

function extractRetrySeconds(message: string): number | null {
  const match = message.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  if (match && match[1]) {
    return Math.ceil(Number(match[1]));
  }
  const jsonMatch = message.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (jsonMatch && jsonMatch[1]) {
    return Number(jsonMatch[1]);
  }
  return null;
}

async function callModelForConcept(
  ai: GoogleGenAI,
  model: string,
  userPrompt: string
) {
  return ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: CONCEPT_RESPONSE_SCHEMA,
    },
  });
}

async function generateConceptWithFallback(
  ai: GoogleGenAI,
  userPrompt: string
) {
  const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        return await callModelForConcept(ai, model, userPrompt);
      } catch (err: unknown) {
        lastError = err;
        const status = getErrorStatus(err);
        const message = err instanceof Error ? err.message : "";
        const isQuotaExhausted =
          status === 429 || message.includes("RESOURCE_EXHAUSTED");

        if (isQuotaExhausted) {
          console.warn(
            `Rate limit reached for ${model}; switching to fallback model if available.`
          );
          break;
        }

        const isTransient = status >= 500 || status === 0;
        if (!isTransient) {
          throw err;
        }
        if (attempt === 1) {
          console.warn(
            `Transient ${status} error on ${model}; trying next model if available.`
          );
          break;
        }
        await sleep(900);
      }
    }
  }

  throw lastError;
}

function buildVisualizationPrompt(
  brief: BriefPayload,
  concept: ConceptPayload
): { fullPrompt: string; summary: string } {
  const projectName = getString(brief.projectName);
  const buildingType = getString(brief.buildingType);
  const siteLocation = getString(brief.siteLocation);
  const floors = getString(brief.floors);
  const siteArea = getString(brief.siteArea);
  const description = getString(brief.projectDescription);
  const requirements = getString(brief.mainRequirements);

  const conceptText = concept.architecturalConcept?.summary ?? "";
  const keyElements = (concept.architecturalConcept?.keyElements ?? []).join("; ");
  const zoningSummary = concept.functionalZoning?.summary ?? "";
  const zones = (concept.functionalZoning?.spatialZones ?? []).slice(0, 4).join("; ");
  const styleTitle = concept.architecturalStyle?.styleTitle ?? "";
  const styleSummary = concept.architecturalStyle?.summary ?? "";
  const structuralMats = (
    concept.recommendedMaterials?.structuralMaterials ?? []
  ).join(", ");
  const finishingMats = (
    concept.recommendedMaterials?.finishingMaterials ?? []
  ).join(", ");
  const siteSummary = concept.siteConsiderations?.summary ?? "";

  const fullPrompt = [
    `Photorealistic modern architectural exterior visualization photograph of "${projectName}", a ${floors}-story ${buildingType} building located in ${siteLocation} on a ${siteArea} m² site.`,
    `Project vision: ${description}`,
    `Architectural concept and massing: ${conceptText} Key formal moves: ${keyElements}.`,
    `Spatial organization visible in exterior articulation: ${zoningSummary} (${zones}).`,
    `Architectural style: ${styleTitle}. ${styleSummary}`,
    `Primary material palette: structural ${structuralMats}; exterior finishes ${finishingMats}.`,
    `Sustainability and site integration: ${requirements}. ${siteSummary}`,
    `Visual style: contemporary sustainable architectural photography, natural golden-hour daylight, realistic timber, stone, glazing, and integrated native greenery/planted terraces, clear contextual streetscape and sky, 35mm architectural tilt-shift lens, crisp shadows, no text, no watermarks, no floorplan labels.`,
  ].join("\n\n");

  const summary = `${floors}-story ${buildingType} · ${styleTitle || "Sustainable Contemporary"} · ${structuralMats || "Natural materials"}`;

  return { fullPrompt, summary };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/concept", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        res.status(500).json({
          error:
            "Gemini API key is not configured. Please check GEMINI_API_KEY in the Settings > Secrets panel.",
        });
        return;
      }

      const body = (req.body ?? {}) as BriefPayload;
      const projectName = getString(body.projectName);
      const buildingType = getString(body.buildingType).toLowerCase();
      const projectDescription = getString(body.projectDescription);
      const siteLocation = getString(body.siteLocation);
      const siteAreaRaw = getString(body.siteArea);
      const floorsRaw = getString(body.floors);
      const mainRequirements = getString(body.mainRequirements);
      const preferredStyle = getString(body.preferredStyle);

      const siteAreaNum = Number(siteAreaRaw);
      const floorsNum = Number(floorsRaw);

      if (
        !projectName ||
        !VALID_BUILDING_TYPES.has(buildingType) ||
        !projectDescription ||
        !siteLocation ||
        !Number.isFinite(siteAreaNum) ||
        siteAreaNum <= 0 ||
        !Number.isInteger(floorsNum) ||
        floorsNum < 1 ||
        !mainRequirements
      ) {
        res.status(400).json({
          error:
            "Please complete all required project fields with valid values before generating a concept.",
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const userPrompt = [
        "Analyze the following architecture student project brief and produce a thorough, tailored sustainable architectural concept response:",
        "",
        `Project Name: ${projectName}`,
        `Building Type: ${buildingType}`,
        `Site Location: ${siteLocation}`,
        `Site Area: ${siteAreaNum} m²`,
        `Number of Floors: ${floorsNum}`,
        `Preferred Architectural Style: ${preferredStyle || "Not specified (recommend an appropriate style based on context and program)"}`,
        "",
        "Project Description:",
        projectDescription,
        "",
        "Main Design Requirements:",
        mainRequirements,
        "",
        "Note: Ensure the functional zoning reflects the requested number of floors and site area footprint realistically, incorporate passive/sustainable strategies aligned with the brief, and note any missing site parameters (such as climate zone, exact plot dimensions, street orientation, or surrounding heights) in your assumptions and clarification questions.",
      ].join("\n");

      const response = await generateConceptWithFallback(ai, userPrompt);
      const rawText = (response.text ?? "")
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      if (!rawText) {
        res.status(502).json({
          error:
            "The AI model returned an empty response. Please try generating again.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ concept: parsed });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unknown server error";
      const status = getErrorStatus(err);

      if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
        const retrySeconds = extractRetrySeconds(message);
        console.warn(
          "Gemini concept generation rate-limited (429 RESOURCE_EXHAUSTED)."
        );
        res.status(429).json({
          error: retrySeconds
            ? `Free-tier request limit reached. Please wait about ${retrySeconds} seconds and click Generate Concept again.`
            : "AI generation rate limit reached. Please wait 30 seconds and try again.",
        });
        return;
      }

      console.error("Error generating architectural concept:", err);

      if (
        status === 400 ||
        status === 403 ||
        message.includes("API_KEY_INVALID") ||
        message.includes("PERMISSION_DENIED")
      ) {
        res.status(400).json({
          error:
            "Gemini API authentication failed. Please verify your API key in the Settings > Secrets panel.",
        });
        return;
      }

      if (status === 404 || message.includes("NOT_FOUND")) {
        res.status(502).json({
          error:
            "The configured Gemini model could not be reached. Please check the model configuration.",
        });
        return;
      }

      res.status(500).json({
        error: `Unable to generate the architectural concept right now (${status || 500}). Please try again in a moment.`,
      });
    }
  });

  app.post("/api/generate-image", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        res.status(500).json({
          error:
            "Gemini API key is not configured. Please check GEMINI_API_KEY in the Settings > Secrets panel.",
        });
        return;
      }

      const body = (req.body ?? {}) as {
        brief?: BriefPayload;
        concept?: ConceptPayload;
      };

      if (!body.brief || !body.concept || !getString(body.brief.projectName)) {
        res.status(400).json({
          error:
            "Project brief and architectural concept details are required to generate a visualization.",
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const { fullPrompt, summary } = buildVisualizationPrompt(
        body.brief,
        body.concept
      );

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: {
          parts: [
            {
              text: fullPrompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      let imageUrl = "";

      for (const part of parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? "image/png";
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageUrl) {
        res.status(502).json({
          error:
            "The AI image model did not return an image. Please try generating again.",
        });
        return;
      }

      res.json({
        imageUrl,
        promptSummary: summary,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unknown server error";
      const status = getErrorStatus(err);

      if (
        status === 400 ||
        status === 403 ||
        message.includes("API_KEY_INVALID") ||
        message.includes("PERMISSION_DENIED")
      ) {
        console.warn("Image generation denied/invalid key:", status);
        res.status(403).json({
          error:
            "AI image generation requires a billing-enabled Gemini API key with access to Gemini image models. Please select or update your API key in Settings > Secrets.",
        });
        return;
      }

      if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
        console.warn("Image generation quota exhausted (429).");
        res.status(429).json({
          error:
            "Image generation quota exceeded or requires a paid Gemini API key. Please check your key tier in Settings > Secrets or try again shortly.",
        });
        return;
      }

      console.error("Error generating architectural visualization:", err);

      res.status(500).json({
        error: `Unable to generate the architectural visualization right now (${status || 500}). Please try again.`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UrbanEcoAI server listening on http://localhost:${PORT}`);
  });
}

startServer();
