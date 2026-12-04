import { GoogleGenAI, Type } from "@google/genai";
import type { IncomingMessage, ServerResponse } from "node:http";

export interface ServerlessRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

export interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (data: unknown) => void;
}

const CONCEPT_SYSTEM_INSTRUCTION = `You are UrbanEcoAI, a professional sustainable architectural concept assistant helping architecture students.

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

const TERRITORY_SYSTEM_INSTRUCTION = `You are UrbanEcoAI, an AI urban environment and ecological architecture assistant helping city residents, urban planners, architects, architecture students, and organizations evaluate urban areas from photographs and descriptions.

Analyze the uploaded photograph carefully together with the user's area description.

You must evaluate:
- Lack of green spaces and vegetation.
- Insufficient or missing outdoor lighting.
- Uncomfortable or discontinuous pedestrian pathways.
- Lack of recreational and seating areas.
- Accessibility barriers for people with limited mobility (curbs, ramps, uneven paving, stairs without alternatives, tactile guidance).
- Possible environmental and visual problems (heat island effect, stormwater runoff, visual clutter, neglected surfaces).

CRITICAL ACCURACY RULES:
1. Base your assessment strictly on what is actually visible in the uploaded photograph and what the user wrote in their description.
2. Do NOT invent or fabricate physical features, measurements, or problems that cannot be observed in the image.
3. Explicitly distinguish between:
   - Clearly visible issues directly observed in the photograph.
   - Reasonable assumptions or unconfirmed factors that cannot be verified from a single photograph (for example: night-time lighting levels if the photo was taken during the day, underground utilities, exact slope percentages, traffic volume, or soil quality).
4. Provide practical, specific, and understandable urban improvement recommendations relevant to the actual space shown (e.g., adding trees/bushes/flower beds, energy-efficient LED pedestrian lighting, wider accessible pathways with curb ramps, benches and shaded resting spaces, permeable eco-friendly paving materials).
5. Always frame recommendations as preliminary conceptual guidance—never claim they replace professional engineering expertise, exact technical calculations, structural/electrical audits, or guaranteed safety assessments.`;

const VALID_BUILDING_TYPES = new Set([
  "residential",
  "educational",
  "cultural",
  "commercial",
  "public",
  "other",
]);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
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

interface TerritoryPayload {
  imageBase64?: unknown;
  mimeType?: unknown;
  areaLocation?: unknown;
  areaDescription?: unknown;
}

interface VisualRedesignPayload {
  imageBase64?: unknown;
  mimeType?: unknown;
  aspectRatio?: unknown;
  style?: unknown;
  improvementsDescription?: unknown;
}

const REDESIGN_STYLE_GUIDANCE: Record<string, string> = {
  "Eco-Friendly":
    "Eco-Friendly sustainable urbanism: permeable mineral paving, rain gardens, native shade trees and bioswales, warm solar-powered LED pedestrian lighting, recycled timber benches, and low-carbon natural finishes.",
  "Modern Minimalist":
    "Modern Minimalist landscape architecture: crisp geometric stone/concrete walkways, clean architectural timber-and-steel seating, slender warm matte-black LED bollards and poles, and curated ornamental grasses and sculptural trees.",
  "Nature-Inspired":
    "Nature-Inspired biophilic urban design: lush layered canopy trees, abundant flowering pollinator beds, organic curved pathways in natural gravel and warm stone, timber pergolas, and natural wood benches.",
  "Urban Contemporary":
    "Urban Contemporary public space design: vibrant multi-use pedestrian promenade with textured stone pavers, modern sculptural lighting fixtures, integrated planter seating islands, bicycle parking, and structured urban trees.",
};

const VALID_ASPECT_RATIOS = new Set(["1:1", "4:3", "3:4", "16:9", "9:16"]);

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

function sendJson(
  res: ServerlessResponse,
  statusCode: number,
  payload: unknown
): void {
  if (typeof res.status === "function") {
    const statusRes = res.status(statusCode);
    if (typeof statusRes?.json === "function") {
      statusRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

async function parseRequestBody(
  req: ServerlessRequest
): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "string") {
      try {
        const parsed = JSON.parse(req.body);
        return typeof parsed === "object" && parsed !== null ? parsed : {};
      } catch {
        return {};
      }
    }
    if (Buffer.isBuffer(req.body)) {
      try {
        const parsed = JSON.parse(req.body.toString("utf8"));
        return typeof parsed === "object" && parsed !== null ? parsed : {};
      } catch {
        return {};
      }
    }
    if (typeof req.body === "object") {
      return req.body as Record<string, unknown>;
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        resolve(typeof parsed === "object" && parsed !== null ? parsed : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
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

const TERRITORY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    generalOverview: {
      type: Type.OBJECT,
      description:
        "General preliminary assessment of the photographed urban territory, separating visible facts from unconfirmed assumptions.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "2-3 sentences summarizing the current character, spatial layout, and improvement potential of the territory shown in the photo and described by the user.",
        },
        visibleObservations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 concrete spatial, surface, or environmental observations directly visible in the photograph.",
        },
        unconfirmedAssumptions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "2-4 factors or assumptions that cannot be confirmed solely from the photograph (e.g., night lighting performance, subsurface drainage, foot traffic volume, exact accessibility slope).",
        },
      },
      required: ["summary", "visibleObservations", "unconfirmedAssumptions"],
    },
    identifiedProblems: {
      type: Type.OBJECT,
      description:
        "Detected urban environment problems split clearly between directly visible issues and unconfirmed/assumed concerns.",
      properties: {
        visibleIssues: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-6 urban problems clearly observable in the photo (e.g., lack of vegetation, cracked paving, missing benches, absence of visible luminaires, curb barriers).",
        },
        assumedOrUnconfirmedIssues: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "2-4 likely or user-reported issues that cannot be verified visually from the photo alone.",
        },
      },
      required: ["visibleIssues", "assumedOrUnconfirmedIssues"],
    },
    possibleRisks: {
      type: Type.OBJECT,
      description:
        "Potential environmental, accessibility, and public-safety risks if current conditions persist.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Overview of key preliminary risks related to usability, climate resilience, and accessibility.",
        },
        risks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 specific risks (e.g., urban heat island exposure, trip hazards, poor evening visibility, exclusion of wheelchair/stroller users).",
        },
      },
      required: ["summary", "risks"],
    },
    greenSolutions: {
      type: Type.OBJECT,
      description:
        "Targeted landscaping, canopy, and ecological vegetation recommendations tailored to the photographed space.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Strategic vegetation and microclimate improvement summary.",
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 concrete suggestions (shade trees, native shrubs, flower beds, rain gardens, vertical greenery).",
        },
      },
      required: ["summary", "recommendations"],
    },
    lightingSolutions: {
      type: Type.OBJECT,
      description:
        "Suggestions for improving outdoor lighting, safety, and night-time legibility.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Overview of preliminary outdoor lighting strategy tailored to the space.",
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 practical lighting measures (energy-efficient warm LED pedestrian poles, pathway bollards, solar/smart dimming, glare-free fixtures).",
        },
      },
      required: ["summary", "recommendations"],
    },
    pedestrianRoutes: {
      type: Type.OBJECT,
      description:
        "Ideas for creating comfortable, continuous, and barrier-free pedestrian pathways for all users including people with limited mobility.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Assessment and improvement approach for pedestrian circulation and universal accessibility.",
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 actionable recommendations (widened slip-resistant walkways, curb cuts/ramps, tactile paving, continuous safe crossings).",
        },
      },
      required: ["summary", "recommendations"],
    },
    recreationAreas: {
      type: Type.OBJECT,
      description:
        "Suggestions for creating comfortable, inclusive resting and social spaces.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Approach for transforming underused zones into welcoming community resting spaces.",
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 suggestions (ergonomic benches with armrests, shaded seating pockets, social gathering zones, waste/recycling stations).",
        },
      },
      required: ["summary", "recommendations"],
    },
    ecoFriendlyMaterials: {
      type: Type.OBJECT,
      description:
        "Recommendations for sustainable construction, paving, and street furniture materials.",
      properties: {
        summary: {
          type: Type.STRING,
          description:
            "Rationale for selecting durable, low-carbon, permeable materials suited to the site.",
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "3-5 material recommendations (permeable interlocking pavers, recycled timber/composite seating, crushed stone drainage, low-albedo surfaces).",
        },
      },
      required: ["summary", "recommendations"],
    },
  },
  required: [
    "generalOverview",
    "identifiedProblems",
    "possibleRisks",
    "greenSolutions",
    "lightingSolutions",
    "pedestrianRoutes",
    "recreationAreas",
    "ecoFriendlyMaterials",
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

async function generateWithModelFallback(
  ai: GoogleGenAI,
  contents: unknown,
  systemInstruction: string,
  responseSchema: unknown
) {
  const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        return await ai.models.generateContent({
          model,
          contents: contents as string,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: responseSchema as Record<string, unknown>,
          },
        });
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

export async function handleHealth(
  _req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  sendJson(res, 200, { ok: true });
}

export async function handleAnalyzeTerritory(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      sendJson(res, 500, {
        error:
          "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in your deployment environment variables or Settings > Secrets.",
      });
      return;
    }

    const body = (await parseRequestBody(req)) as TerritoryPayload;
    const rawBase64 = getString(body.imageBase64);
    const mimeType = getString(body.mimeType).toLowerCase() || "image/jpeg";
    const areaLocation = getString(body.areaLocation);
    const areaDescription = getString(body.areaDescription);

    if (!rawBase64) {
      sendJson(res, 400, {
        error: "Please upload a photograph of the urban area before analyzing.",
      });
      return;
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      sendJson(res, 400, {
        error: "Unsupported image format. Please upload a JPG, PNG, or WebP photograph.",
      });
      return;
    }

    if (!areaDescription || areaDescription.length < 10) {
      sendJson(res, 400, {
        error:
          "Please describe the area, its current condition, problems, and improvement goals (at least 10 characters).",
      });
      return;
    }

    // Strip any accidental data URI prefix
    const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const imagePart = {
      inlineData: {
        mimeType: mimeType === "image/jpg" ? "image/jpeg" : mimeType,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: [
        "Analyze the attached photograph of this urban territory together with the user's description below.",
        areaLocation ? `Location / Territory Type: ${areaLocation}` : "",
        "",
        "User Description (condition, problems, and improvement ideas):",
        areaDescription,
        "",
        "Provide a structured, preliminary urban improvement analysis across all 8 required sections. Clearly distinguish what is directly visible in the photograph from assumptions that cannot be confirmed from the image alone.",
      ]
        .filter(Boolean)
        .join("\n"),
    };

    const response = await generateWithModelFallback(
      ai,
      { parts: [imagePart, textPart] },
      TERRITORY_SYSTEM_INSTRUCTION,
      TERRITORY_RESPONSE_SCHEMA
    );

    const rawText = (response.text ?? "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (!rawText) {
      sendJson(res, 502, {
        error:
          "The AI model returned an empty analysis. Please try analyzing again.",
      });
      return;
    }

    const parsed = JSON.parse(rawText);
    sendJson(res, 200, { analysis: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    const status = getErrorStatus(err);

    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      const retrySeconds = extractRetrySeconds(message);
      console.warn("Gemini territory analysis rate-limited (429).");
      sendJson(res, 429, {
        error: retrySeconds
          ? `Free-tier request limit reached. Please wait about ${retrySeconds} seconds and click Analyze Territory again.`
          : "AI analysis rate limit reached. Please wait 30 seconds and try again.",
      });
      return;
    }

    console.error("Error analyzing territory:", err);

    if (
      status === 400 ||
      status === 403 ||
      message.includes("API_KEY_INVALID") ||
      message.includes("PERMISSION_DENIED")
    ) {
      sendJson(res, 400, {
        error:
          "Gemini API authentication failed or image payload could not be processed. Please check GEMINI_API_KEY and try a standard JPG/PNG image.",
      });
      return;
    }

    sendJson(res, 500, {
      error: `Unable to analyze the territory right now (${status || 500}). Please try again in a moment.`,
    });
  }
}

export async function handleGenerateConcept(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      sendJson(res, 500, {
        error:
          "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in your deployment environment variables or Settings > Secrets.",
      });
      return;
    }

    const body = (await parseRequestBody(req)) as BriefPayload;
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
      sendJson(res, 400, {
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

    const response = await generateWithModelFallback(
      ai,
      userPrompt,
      CONCEPT_SYSTEM_INSTRUCTION,
      CONCEPT_RESPONSE_SCHEMA
    );
    const rawText = (response.text ?? "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (!rawText) {
      sendJson(res, 502, {
        error:
          "The AI model returned an empty response. Please try generating again.",
      });
      return;
    }

    const parsed = JSON.parse(rawText);
    sendJson(res, 200, { concept: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    const status = getErrorStatus(err);

    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      const retrySeconds = extractRetrySeconds(message);
      console.warn(
        "Gemini concept generation rate-limited (429 RESOURCE_EXHAUSTED)."
      );
      sendJson(res, 429, {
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
      sendJson(res, 400, {
        error:
          "Gemini API authentication failed. Please verify your GEMINI_API_KEY in environment variables or Settings > Secrets.",
      });
      return;
    }

    if (status === 404 || message.includes("NOT_FOUND")) {
      sendJson(res, 502, {
        error:
          "The configured Gemini model could not be reached. Please check the model configuration.",
      });
      return;
    }

    sendJson(res, 500, {
      error: `Unable to generate the architectural concept right now (${status || 500}). Please try again in a moment.`,
    });
  }
}

export async function handleGenerateImage(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      sendJson(res, 500, {
        error:
          "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in your deployment environment variables or Settings > Secrets.",
      });
      return;
    }

    const body = (await parseRequestBody(req)) as {
      brief?: BriefPayload;
      concept?: ConceptPayload;
    };

    if (!body.brief || !body.concept || !getString(body.brief.projectName)) {
      sendJson(res, 400, {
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
      sendJson(res, 502, {
        error:
          "The AI image model did not return an image. Please try generating again.",
      });
      return;
    }

    sendJson(res, 200, {
      imageUrl,
      promptSummary: summary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    const status = getErrorStatus(err);

    if (
      status === 400 ||
      status === 403 ||
      message.includes("API_KEY_INVALID") ||
      message.includes("PERMISSION_DENIED")
    ) {
      console.warn("Image generation denied/invalid key:", status);
      sendJson(res, 403, {
        error:
          "AI image generation requires a billing-enabled Gemini API key with access to Gemini image models. Please select or update your API key in environment variables or Settings > Secrets.",
      });
      return;
    }

    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      console.warn("Image generation quota exhausted (429).");
      sendJson(res, 429, {
        error:
          "Image generation quota exceeded or requires a paid Gemini API key. Please check your key tier or try again shortly.",
      });
      return;
    }

    console.error("Error generating architectural visualization:", err);

    sendJson(res, 500, {
      error: `Unable to generate the architectural visualization right now (${status || 500}). Please try again.`,
    });
  }
}

export async function handleVisualRedesign(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    sendJson(res, 405, { error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      sendJson(res, 500, {
        error:
          "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in your deployment environment variables or Settings > Secrets.",
      });
      return;
    }

    const body = (await parseRequestBody(req)) as VisualRedesignPayload;
    const rawBase64 = getString(body.imageBase64);
    const mimeType = getString(body.mimeType).toLowerCase() || "image/jpeg";
    const style = getString(body.style) || "Eco-Friendly";
    const improvementsDescription = getString(body.improvementsDescription);
    const rawAspectRatio = getString(body.aspectRatio);
    const aspectRatio = VALID_ASPECT_RATIOS.has(rawAspectRatio)
      ? rawAspectRatio
      : "4:3";

    if (!rawBase64) {
      sendJson(res, 400, {
        error:
          "Please upload a photograph of an existing urban space before generating a redesign.",
      });
      return;
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      sendJson(res, 400, {
        error:
          "Unsupported image format. Please upload a JPG, PNG, or WebP photograph.",
      });
      return;
    }

    if (!improvementsDescription || improvementsDescription.length < 8) {
      sendJson(res, 400, {
        error:
          "Please describe the urban improvements you want to see in the redesign (at least 8 characters).",
      });
      return;
    }

    const styleGuidance =
      REDESIGN_STYLE_GUIDANCE[style] ?? REDESIGN_STYLE_GUIDANCE["Eco-Friendly"];

    const cleanBase64 = rawBase64.replace(
      /^data:image\/[a-zA-Z0-9+.-]+;base64,/,
      ""
    );

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const redesignPrompt = [
      "Transform and visually redesign the existing urban space shown in the attached photograph while strictly preserving its core spatial layout, camera angle, perspective, surrounding building silhouettes, horizon line, and recognizable landmarks.",
      `Design Style Direction (${style}): ${styleGuidance}`,
      `Requested Improvements from User: ${improvementsDescription}`,
      "Visual Execution Rules:",
      "- Keep the exact viewpoint, street/courtyard geometry, and surrounding architecture recognizable so this clearly reads as a realistic Before/After transformation of the same location.",
      "- Upgrade the public realm with healthy greenery (trees, shrubs, planter beds), comfortable accessible pedestrian pathways and permeable eco-friendly paving, warm energy-efficient outdoor LED lighting, ergonomic benches, and clean sustainable urban furniture.",
      "- Render as natural, realistic architectural photography with coherent daylight and shadows. Do not add any text, labels, watermarks, or split-screen frames.",
    ].join("\n\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType === "image/jpg" ? "image/jpeg" : mimeType,
            },
          },
          {
            text: redesignPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    let redesignedImageUrl = "";

    for (const part of parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? "image/png";
        redesignedImageUrl = `data:${mime};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!redesignedImageUrl) {
      sendJson(res, 502, {
        error:
          "The AI image model did not return a redesigned image. Please try generating again.",
      });
      return;
    }

    sendJson(res, 200, {
      redesignedImageUrl,
      appliedStyle: style,
      summaryNote: `${style} redesign preserving site perspective`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    const status = getErrorStatus(err);

    if (
      status === 400 ||
      status === 403 ||
      message.includes("API_KEY_INVALID") ||
      message.includes("PERMISSION_DENIED")
    ) {
      console.warn("Visual redesign denied/invalid key:", status);
      sendJson(res, 403, {
        error:
          "AI visual redesign requires a billing-enabled Gemini API key with access to Gemini image models. Please select or update your API key in environment variables or Settings > Secrets.",
      });
      return;
    }

    if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
      console.warn("Visual redesign quota exhausted (429).");
      sendJson(res, 429, {
        error:
          "Image generation quota exceeded or requires a paid Gemini API key. Please check your key tier in Settings > Secrets or try again shortly.",
      });
      return;
    }

    console.error("Error generating visual redesign:", err);

    sendJson(res, 500, {
      error: `Unable to generate the visual redesign right now (${status || 500}). Please try again.`,
    });
  }
}
