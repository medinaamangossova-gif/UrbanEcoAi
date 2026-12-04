export type BuildingType =
  | "residential"
  | "educational"
  | "cultural"
  | "commercial"
  | "public"
  | "other";

export interface ProjectBriefInput {
  projectName: string;
  buildingType: BuildingType;
  projectDescription: string;
  siteLocation: string;
  siteArea: string;
  floors: string;
  mainRequirements: string;
  preferredStyle: string;
}

export interface ConceptResponse {
  architecturalConcept: {
    summary: string;
    keyElements: string[];
  };
  functionalZoning: {
    summary: string;
    spatialZones: string[];
  };
  architecturalStyle: {
    styleTitle: string;
    summary: string;
    stylisticCharacteristics: string[];
  };
  recommendedMaterials: {
    summary: string;
    structuralMaterials: string[];
    finishingMaterials: string[];
  };
  designRecommendations: {
    summary: string;
    actionableSuggestions: string[];
  };
  siteConsiderations: {
    summary: string;
    siteFactors: string[];
  };
  assumptionsAndClarifications: {
    assumptions: string[];
    clarificationQuestions: string[];
  };
}

export interface GeneratedVisualization {
  imageUrl: string;
  promptSummary: string;
}

export interface TerritoryAnalysisInput {
  imageDataUrl: string;
  imageBase64: string;
  mimeType: string;
  fileName: string;
  areaLocation: string;
  areaDescription: string;
}

export interface TerritoryAnalysisResponse {
  generalOverview: {
    summary: string;
    visibleObservations: string[];
    unconfirmedAssumptions: string[];
  };
  identifiedProblems: {
    visibleIssues: string[];
    assumedOrUnconfirmedIssues: string[];
  };
  possibleRisks: {
    summary: string;
    risks: string[];
  };
  greenSolutions: {
    summary: string;
    recommendations: string[];
  };
  lightingSolutions: {
    summary: string;
    recommendations: string[];
  };
  pedestrianRoutes: {
    summary: string;
    recommendations: string[];
  };
  recreationAreas: {
    summary: string;
    recommendations: string[];
  };
  ecoFriendlyMaterials: {
    summary: string;
    recommendations: string[];
  };
}

export type RedesignStyle =
  | "Eco-Friendly"
  | "Modern Minimalist"
  | "Nature-Inspired"
  | "Urban Contemporary";

export interface VisualRedesignInput {
  imageDataUrl: string;
  imageBase64: string;
  mimeType: string;
  fileName: string;
  aspectRatio: "1:1" | "4:3" | "3:4" | "16:9" | "9:16";
  style: RedesignStyle;
  improvementsDescription: string;
}

export interface VisualRedesignResult {
  redesignedImageUrl: string;
  appliedStyle: RedesignStyle;
  summaryNote: string;
}
