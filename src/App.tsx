import { useState } from "react";
import { Header, type AppView } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { TerritoryAnalyzerForm } from "./components/TerritoryAnalyzerForm";
import { TerritoryResults } from "./components/TerritoryResults";
import { VisualRedesign } from "./components/VisualRedesign";
import { ProjectForm } from "./components/ProjectForm";
import { LoadingAnalysis } from "./components/LoadingAnalysis";
import { ConceptResults } from "./components/ConceptResults";
import type {
  ConceptResponse,
  GeneratedVisualization,
  ProjectBriefInput,
  TerritoryAnalysisInput,
  TerritoryAnalysisResponse,
  VisualRedesignInput,
  VisualRedesignResult,
} from "./types";

const INITIAL_TERRITORY: TerritoryAnalysisInput = {
  imageDataUrl: "",
  imageBase64: "",
  mimeType: "",
  fileName: "",
  areaLocation: "",
  areaDescription: "",
};

const INITIAL_REDESIGN: VisualRedesignInput = {
  imageDataUrl: "",
  imageBase64: "",
  mimeType: "",
  fileName: "",
  aspectRatio: "4:3",
  style: "Eco-Friendly",
  improvementsDescription: "",
};

const INITIAL_BRIEF: ProjectBriefInput = {
  projectName: "",
  buildingType: "cultural",
  projectDescription: "",
  siteLocation: "",
  siteArea: "",
  floors: "",
  mainRequirements: "",
  preferredStyle: "",
};

export default function App() {
  const [view, setView] = useState<AppView>("home");

  // Territory photo analysis state
  const [territoryInput, setTerritoryInput] =
    useState<TerritoryAnalysisInput>(INITIAL_TERRITORY);
  const [territoryAnalysis, setTerritoryAnalysis] =
    useState<TerritoryAnalysisResponse | null>(null);
  const [territoryError, setTerritoryError] = useState<string | null>(null);
  const [isAnalyzingTerritory, setIsAnalyzingTerritory] = useState(false);
  const [showTerritorySuccess, setShowTerritorySuccess] = useState(false);

  // AI Visual Redesign state
  const [redesignInput, setRedesignInput] =
    useState<VisualRedesignInput>(INITIAL_REDESIGN);
  const [redesignResult, setRedesignResult] =
    useState<VisualRedesignResult | null>(null);
  const [isGeneratingRedesign, setIsGeneratingRedesign] = useState(false);
  const [redesignError, setRedesignError] = useState<string | null>(null);

  // Preserved architectural concept studio state
  const [brief, setBrief] = useState<ProjectBriefInput>(INITIAL_BRIEF);
  const [concept, setConcept] = useState<ConceptResponse | null>(null);
  const [isGeneratingConcept, setIsGeneratingConcept] = useState(false);
  const [conceptError, setConceptError] = useState<string | null>(null);
  const [visualization, setVisualization] =
    useState<GeneratedVisualization | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigate = (targetView: AppView, sectionId?: string) => {
    setTerritoryError(null);
    setConceptError(null);
    setRedesignError(null);
    setShowTerritorySuccess(false);
    setView(targetView);

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 60);
    } else {
      scrollToTop();
    }
  };

  const analyzeTerritory = async (submitted: TerritoryAnalysisInput) => {
    if (isAnalyzingTerritory) return;
    setTerritoryInput(submitted);
    setTerritoryError(null);
    setShowTerritorySuccess(false);
    setIsAnalyzingTerritory(true);
    scrollToTop();

    try {
      const response = await fetch("/api/analyze-territory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: submitted.imageBase64,
          mimeType: submitted.mimeType,
          areaLocation: submitted.areaLocation,
          areaDescription: submitted.areaDescription,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data && typeof data.error === "string"
            ? data.error
            : `Territory analysis failed (${response.status}). Please try again.`;
        setTerritoryError(message);
        setView("territory-form");
        return;
      }

      if (!data || !data.analysis) {
        setTerritoryError(
          "Received an unexpected response format from the server. Please try again."
        );
        setView("territory-form");
        return;
      }

      setTerritoryAnalysis(data.analysis as TerritoryAnalysisResponse);
      setShowTerritorySuccess(true);
      setView("territory-results");
    } catch {
      setTerritoryError(
        "Unable to reach the server. Please check your connection and try again."
      );
      setView("territory-form");
    } finally {
      setIsAnalyzingTerritory(false);
    }
  };

  const handleGenerateRedesign = async (submitted: VisualRedesignInput) => {
    if (isGeneratingRedesign) return;
    setRedesignInput(submitted);
    setRedesignError(null);
    setIsGeneratingRedesign(true);

    try {
      const response = await fetch("/api/visual-redesign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: submitted.imageBase64,
          mimeType: submitted.mimeType,
          aspectRatio: submitted.aspectRatio,
          style: submitted.style,
          improvementsDescription: submitted.improvementsDescription,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          data && typeof data.error === "string"
            ? data.error
            : `Redesign generation failed (${response.status}). Please try again.`;
        setRedesignError(errorMessage);
        return;
      }

      if (!data || typeof data.redesignedImageUrl !== "string") {
        setRedesignError(
          "The server did not return a valid redesigned image. Please try again."
        );
        return;
      }

      setRedesignResult({
        redesignedImageUrl: data.redesignedImageUrl,
        appliedStyle: submitted.style,
        summaryNote:
          typeof data.summaryNote === "string"
            ? data.summaryNote
            : `${submitted.style} redesign`,
      });
    } catch {
      setRedesignError(
        "Unable to reach the server for visual redesign. Please check your connection and try again."
      );
    } finally {
      setIsGeneratingRedesign(false);
    }
  };

  const generateConcept = async (submittedBrief: ProjectBriefInput) => {
    if (isGeneratingConcept) return;
    setBrief(submittedBrief);
    setConceptError(null);
    setVisualization(null);
    setImageError(null);
    setIsGeneratingConcept(true);
    scrollToTop();

    try {
      const response = await fetch("/api/concept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submittedBrief),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          data && typeof data.error === "string"
            ? data.error
            : `Request failed (${response.status}). Please try again.`;
        setConceptError(errorMessage);
        setView("concept-form");
        return;
      }

      if (!data || !data.concept) {
        setConceptError(
          "Received an unexpected response format from the server. Please try again."
        );
        setView("concept-form");
        return;
      }

      setConcept(data.concept as ConceptResponse);
      setView("concept-results");
    } catch {
      setConceptError(
        "Unable to reach the server. Please check your connection and try again."
      );
      setView("concept-form");
    } finally {
      setIsGeneratingConcept(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!concept || isGeneratingImage) return;
    setImageError(null);
    setIsGeneratingImage(true);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ brief, concept }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage =
          data && typeof data.error === "string"
            ? data.error
            : `Image generation failed (${response.status}). Please try again.`;
        setImageError(errorMessage);
        return;
      }

      if (!data || typeof data.imageUrl !== "string") {
        setImageError(
          "The server did not return a valid image. Please try again."
        );
        return;
      }

      setVisualization({
        imageUrl: data.imageUrl,
        promptSummary:
          typeof data.promptSummary === "string" ? data.promptSummary : "",
      });
    } catch {
      setImageError(
        "Unable to reach the server for image generation. Please check your connection and try again."
      );
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleNewTerritoryAnalysis = () => {
    setTerritoryInput(INITIAL_TERRITORY);
    setTerritoryAnalysis(null);
    setTerritoryError(null);
    setShowTerritorySuccess(false);
    setView("territory-form");
    scrollToTop();
  };

  const handleStartNewProject = () => {
    setBrief(INITIAL_BRIEF);
    setConcept(null);
    setConceptError(null);
    setVisualization(null);
    setImageError(null);
    setView("concept-form");
    scrollToTop();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EC] text-[#18221C]">
      <Header
        currentView={view}
        hasTerritoryResults={Boolean(territoryAnalysis)}
        hasConceptResults={Boolean(concept)}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {isAnalyzingTerritory ? (
          <LoadingAnalysis
            mode="territory"
            title={`Analyzing ${territoryInput.areaLocation.trim() || "urban territory"}`}
            subtitle={territoryInput.fileName || "Uploaded photograph"}
          />
        ) : isGeneratingConcept ? (
          <LoadingAnalysis
            mode="concept"
            title={`Developing concept for ${brief.projectName || "your project"}`}
            subtitle={`${brief.buildingType} · ${brief.siteLocation} · ${brief.siteArea} m²`}
          />
        ) : view === "home" ? (
          <HomePage
            onStartAnalysis={() => handleNavigate("territory-form")}
            onOpenVisualRedesign={() => handleNavigate("visual-redesign")}
            onOpenConceptStudio={() => handleNavigate("concept-form")}
          />
        ) : view === "territory-form" ? (
          <TerritoryAnalyzerForm
            initialValues={territoryInput}
            apiError={territoryError}
            onSubmit={analyzeTerritory}
            onBackHome={() => handleNavigate("home")}
            onReset={() => {
              setTerritoryInput(INITIAL_TERRITORY);
              setTerritoryError(null);
            }}
          />
        ) : view === "territory-results" && territoryAnalysis ? (
          <TerritoryResults
            input={territoryInput}
            analysis={territoryAnalysis}
            showSuccessNotice={showTerritorySuccess}
            onAnalyzeAgain={() => analyzeTerritory(territoryInput)}
            onEditInput={() => handleNavigate("territory-form")}
            onStartNewAnalysis={handleNewTerritoryAnalysis}
          />
        ) : view === "visual-redesign" ? (
          <VisualRedesign
            initialValues={redesignInput}
            result={redesignResult}
            isGenerating={isGeneratingRedesign}
            apiError={redesignError}
            onGenerate={handleGenerateRedesign}
            onBackHome={() => handleNavigate("home")}
            onReset={() => {
              setRedesignInput(INITIAL_REDESIGN);
              setRedesignResult(null);
              setRedesignError(null);
            }}
          />
        ) : view === "concept-form" ? (
          <ProjectForm
            key={JSON.stringify(brief)}
            initialValues={brief}
            apiError={conceptError}
            onSubmit={generateConcept}
            onBackHome={() => handleNavigate("home")}
            onReset={() => {
              setBrief(INITIAL_BRIEF);
              setConceptError(null);
            }}
          />
        ) : view === "concept-results" && concept ? (
          <ConceptResults
            brief={brief}
            concept={concept}
            visualization={visualization}
            isGeneratingImage={isGeneratingImage}
            imageError={imageError}
            onGenerateImage={handleGenerateImage}
            onGenerateAgain={() => generateConcept(brief)}
            onEditProject={() => handleNavigate("concept-form")}
            onStartNewProject={handleStartNewProject}
          />
        ) : (
          <HomePage
            onStartAnalysis={() => handleNavigate("territory-form")}
            onOpenVisualRedesign={() => handleNavigate("visual-redesign")}
            onOpenConceptStudio={() => handleNavigate("concept-form")}
          />
        )}
      </main>

      <footer className="border-t border-[#DDD5C7] bg-[#F7F3EC]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-[#5E6A62] sm:flex-row sm:items-center sm:px-8">
          <p>
            UrbanEcoAI — AI Assistant for Sustainable Urban Analysis &amp;
            Ecological Architecture
          </p>
          <p>Preliminary urban guidance · Not a substitute for engineering review</p>
        </div>
      </footer>
    </div>
  );
}
