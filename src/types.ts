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
