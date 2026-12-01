import { useState } from "react";
import { Header, type AppView } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { ProjectForm } from "./components/ProjectForm";
import { LoadingAnalysis } from "./components/LoadingAnalysis";
import { ConceptResults } from "./components/ConceptResults";
import type {
  ConceptResponse,
  GeneratedVisualization,
  ProjectBriefInput,
} from "./types";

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
  const [brief, setBrief] = useState<ProjectBriefInput>(INITIAL_BRIEF);
  const [concept, setConcept] = useState<ConceptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [visualization, setVisualization] =
    useState<GeneratedVisualization | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigate = (targetView: AppView, sectionId?: string) => {
    setApiError(null);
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

  const generateConcept = async (submittedBrief: ProjectBriefInput) => {
    if (isLoading) return;
    setBrief(submittedBrief);
    setApiError(null);
    setVisualization(null);
    setImageError(null);
    setIsLoading(true);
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
        setApiError(errorMessage);
        setView("form");
        return;
      }

      if (!data || !data.concept) {
        setApiError(
          "Received an unexpected response format from the server. Please try again."
        );
        setView("form");
        return;
      }

      setConcept(data.concept as ConceptResponse);
      setView("results");
    } catch {
      setApiError(
        "Unable to reach the server. Please check your connection and try again."
      );
      setView("form");
    } finally {
      setIsLoading(false);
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

  const handleStartNewProject = () => {
    setBrief(INITIAL_BRIEF);
    setConcept(null);
    setApiError(null);
    setVisualization(null);
    setImageError(null);
    setView("form");
    scrollToTop();
  };

  const handleResetForm = () => {
    setBrief(INITIAL_BRIEF);
    setApiError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EC] text-[#18221C]">
      <Header
        currentView={view}
        hasResults={Boolean(concept)}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {isLoading ? (
          <LoadingAnalysis brief={brief} />
        ) : view === "home" ? (
          <HomePage onStartDesigning={() => handleNavigate("form")} />
        ) : view === "form" ? (
          <ProjectForm
            key={JSON.stringify(brief)}
            initialValues={brief}
            apiError={apiError}
            onSubmit={generateConcept}
            onBackHome={() => handleNavigate("home")}
            onReset={handleResetForm}
          />
        ) : concept ? (
          <ConceptResults
            brief={brief}
            concept={concept}
            visualization={visualization}
            isGeneratingImage={isGeneratingImage}
            imageError={imageError}
            onGenerateImage={handleGenerateImage}
            onGenerateAgain={() => generateConcept(brief)}
            onEditProject={() => handleNavigate("form")}
            onStartNewProject={handleStartNewProject}
          />
        ) : (
          <HomePage onStartDesigning={() => handleNavigate("form")} />
        )}
      </main>

      <footer className="border-t border-[#DDD5C7] bg-[#F7F3EC]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-[#5E6A62] sm:flex-row sm:items-center sm:px-8">
          <p>
            UrbanEcoAI — AI Assistant for Sustainable Architectural Concept
            Development
          </p>
          <p>Fundamentals of Artificial Intelligence · University Prototype</p>
        </div>
      </footer>
    </div>
  );
}
