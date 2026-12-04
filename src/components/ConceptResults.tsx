import React, { useRef } from "react";
import {
  AlertCircle,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
} from "lucide-react";
import type {
  ConceptResponse,
  GeneratedVisualization,
  ProjectBriefInput,
} from "../types";

interface ConceptResultsProps {
  brief: ProjectBriefInput;
  concept: ConceptResponse;
  visualization: GeneratedVisualization | null;
  isGeneratingImage: boolean;
  imageError: string | null;
  onGenerateImage: () => void;
  onGenerateAgain: () => void;
  onEditProject: () => void;
  onStartNewProject: () => void;
}

export const ConceptResults: React.FC<ConceptResultsProps> = ({
  brief,
  concept,
  visualization,
  isGeneratingImage,
  imageError,
  onGenerateImage,
  onGenerateAgain,
  onEditProject,
  onStartNewProject,
}) => {
  const visualizationSectionRef = useRef<HTMLElement | null>(null);

  const hasAssumptions =
    (concept.assumptionsAndClarifications?.assumptions?.length ?? 0) > 0 ||
    (concept.assumptionsAndClarifications?.clarificationQuestions?.length ?? 0) >
      0;

  const handleTriggerImageGeneration = () => {
    onGenerateImage();
    window.setTimeout(() => {
      visualizationSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  };

  const handleDownloadImage = () => {
    if (!visualization?.imageUrl) return;
    const slug = (brief.projectName || "urbaneco-concept")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const extension = visualization.imageUrl.startsWith("data:image/jpeg")
      ? "jpg"
      : "png";
    const link = document.createElement("a");
    link.href = visualization.imageUrl;
    link.download = `${slug || "architectural-concept"}-visualization.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Project Header & Action Controls */}
      <div className="border-b border-[#DDD5C7] pb-8">
        <p className="text-xs font-medium text-[#2F5A42]">
          Sustainable Architectural Concept Proposal
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl lg:text-[2.65rem]">
          {brief.projectName}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#48544C]">
          <span className="capitalize">{brief.buildingType}</span>
          <span aria-hidden="true">·</span>
          <span>{brief.siteLocation}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{brief.siteArea} m²</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {brief.floors} {Number(brief.floors) === 1 ? "Floor" : "Floors"}
          </span>
          {brief.preferredStyle.trim() && (
            <>
              <span aria-hidden="true">·</span>
              <span>Preference: {brief.preferredStyle}</span>
            </>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTriggerImageGeneration}
            disabled={isGeneratingImage}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
          >
            {isGeneratingImage ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isGeneratingImage
                ? "Generating Visualization..."
                : "Generate Concept Image"}
            </span>
          </button>

          <button
            type="button"
            onClick={onGenerateAgain}
            disabled={isGeneratingImage}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-5 py-2.5 text-sm font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Generate Again</span>
          </button>

          <button
            type="button"
            onClick={onEditProject}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-5 py-2.5 text-sm font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit Project</span>
          </button>

          <button
            type="button"
            onClick={onStartNewProject}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-transparent px-5 py-2.5 text-sm font-medium text-[#48544C] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Start New Project</span>
          </button>
        </div>
      </div>

      {/* Six Structured Architectural Sections */}
      <div className="mt-10 space-y-6">
        {/* 01. Architectural Concept */}
        <section
          aria-labelledby="section-concept"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              01.
            </span>
            <h2
              id="section-concept"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Architectural Concept
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
                {concept.architecturalConcept.summary}
              </p>
            </div>
            <div className="lg:col-span-5">
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Core Conceptual Drivers
              </h3>
              <ul className="mt-3 space-y-2.5 border-t border-[#ECE6DA] pt-3">
                {concept.architecturalConcept.keyElements.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs text-[#2F5A42]">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3D Visualization External Link Section */}
        <section
          aria-labelledby="section-3d-visualization"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#2F5A42]">
                External 3D Workspace
              </p>
              <h2
                id="section-3d-visualization"
                className="mt-1 font-serif text-2xl font-medium text-[#18221C]"
              >
                3D Visualization
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#48544C]">
                Want to see your architectural concept in 3D? Try Homestyler to
                create your own 3D visualization and explore your design in a
                three-dimensional space.
              </p>
            </div>

            <a
              href="https://www.homestyler.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
            >
              <span>Try Homestyler</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* 02. Functional Zoning */}
        <section
          aria-labelledby="section-zoning"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              02.
            </span>
            <h2
              id="section-zoning"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Functional Zoning
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
                {concept.functionalZoning.summary}
              </p>
            </div>
            <div className="lg:col-span-6">
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Spatial Program &amp; Relationships
              </h3>
              <ul className="mt-3 space-y-2.5 border-t border-[#ECE6DA] pt-3">
                {concept.functionalZoning.spatialZones.map((zone, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{zone}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 03. Architectural Style */}
        <section
          aria-labelledby="section-style"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              03.
            </span>
            <h2
              id="section-style"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Architectural Style
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {concept.architecturalStyle.styleTitle && (
                <p className="mb-3 font-serif text-lg font-medium text-[#1B3B2B]">
                  {concept.architecturalStyle.styleTitle}
                </p>
              )}
              <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
                {concept.architecturalStyle.summary}
              </p>
            </div>
            <div className="lg:col-span-5">
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Defining Tectonic Characteristics
              </h3>
              <ul className="mt-3 space-y-2.5 border-t border-[#ECE6DA] pt-3">
                {concept.architecturalStyle.stylisticCharacteristics.map(
                  (trait, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                    >
                      <span className="font-mono text-xs text-[#2F5A42]">—</span>
                      <span>{trait}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 04. Recommended Materials */}
        <section
          aria-labelledby="section-materials"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              04.
            </span>
            <h2
              id="section-materials"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Recommended Materials
            </h2>
          </div>

          <p className="mt-5 max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
            {concept.recommendedMaterials.summary}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#ECE6DA] pt-6 sm:grid-cols-2 sm:gap-10">
            <div>
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Primary Structural &amp; Envelope Materials
              </h3>
              <ul className="mt-3 space-y-2.5">
                {concept.recommendedMaterials.structuralMaterials.map(
                  (mat, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                    >
                      <span className="font-mono text-xs text-[#2F5A42]">—</span>
                      <span>{mat}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Interior &amp; Exterior Finishes
              </h3>
              <ul className="mt-3 space-y-2.5">
                {concept.recommendedMaterials.finishingMaterials.map(
                  (mat, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                    >
                      <span className="font-mono text-xs text-[#2F5A42]">—</span>
                      <span>{mat}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 05. Design Recommendations */}
        <section
          aria-labelledby="section-recommendations"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              05.
            </span>
            <h2
              id="section-recommendations"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Design Recommendations
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
                {concept.designRecommendations.summary}
              </p>
            </div>
            <div className="lg:col-span-6">
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Practical Studio Improvements
              </h3>
              <ul className="mt-3 space-y-2.5 border-t border-[#ECE6DA] pt-3">
                {concept.designRecommendations.actionableSuggestions.map(
                  (rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                    >
                      <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{rec}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 06. Site Considerations */}
        <section
          aria-labelledby="section-site"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              06.
            </span>
            <h2
              id="section-site"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Site Considerations
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-[#253029]">
                {concept.siteConsiderations.summary}
              </p>
            </div>
            <div className="lg:col-span-6">
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Site &amp; Environmental Factors
              </h3>
              <ul className="mt-3 space-y-2.5 border-t border-[#ECE6DA] pt-3">
                {concept.siteConsiderations.siteFactors.map((factor, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs text-[#2F5A42]">—</span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* AI Architectural Visualization Section */}
        <section
          ref={visualizationSectionRef}
          aria-labelledby="section-visualization"
          className="rounded-2xl border border-[#C8D4C9] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE6DA] pb-4">
            <div>
              <p className="text-xs font-medium text-[#2F5A42]">
                Generate Architectural Image
              </p>
              <h2
                id="section-visualization"
                className="mt-1 font-serif text-2xl font-medium text-[#18221C]"
              >
                AI Architectural Visualization
              </h2>
            </div>

            {!visualization && !isGeneratingImage && (
              <button
                type="button"
                onClick={onGenerateImage}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                <span>Generate Concept Image</span>
              </button>
            )}
          </div>

          {!visualization && !isGeneratingImage && !imageError && (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl bg-[#F4F6F2] p-6 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#18221C]">
                  Render a bespoke exterior architectural view
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#48544C]">
                  Generate an architectural visualization synthesized directly
                  from your project description, conceptual parti, functional
                  zoning, style, recommended materials, and sustainability
                  requirements.
                </p>
              </div>
            </div>
          )}

          {isGeneratingImage && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 flex aspect-[16/9] w-full flex-col items-center justify-center rounded-xl border border-[#DCE5DC] bg-[#F4F6F2] p-8 text-center"
            >
              <Loader2
                className="h-8 w-8 animate-spin text-[#1B3B2B]"
                aria-hidden="true"
              />
              <p className="mt-4 font-serif text-xl font-medium text-[#18221C]">
                Rendering architectural visualization
              </p>
              <p className="mt-1.5 max-w-md text-sm text-[#48544C]">
                Composing exterior massing, sustainable material textures, and
                natural daylighting for {brief.projectName}...
              </p>
            </div>
          )}

          {imageError && !isGeneratingImage && (
            <div
              role="alert"
              className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3 text-sm text-[#991B1B]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium">Visualization could not be generated</p>
                  <p className="mt-1 text-[#7F1D1D]">{imageError}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onGenerateImage}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          )}

          {visualization && !isGeneratingImage && (
            <div className="mt-6">
              <figure>
                <div className="overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFE8DC]">
                  <img
                    src={visualization.imageUrl}
                    alt={`AI-generated architectural exterior visualization of ${brief.projectName} in ${brief.siteLocation}`}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E6A62]">
                  <span className="font-serif italic">
                    Fig. 03 — AI architectural visualization for{" "}
                    {brief.projectName}
                  </span>
                  <span>{visualization.promptSummary}</span>
                </figcaption>
              </figure>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onGenerateImage}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#1B3B2B] bg-white px-5 py-2.5 text-sm font-medium text-[#1B3B2B] transition-colors hover:bg-[#ECF1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Again</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Image</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Assumptions & Clarifications (when applicable) */}
        {hasAssumptions && (
          <section
            aria-labelledby="section-assumptions"
            className="rounded-2xl border border-[#DDD5C7] bg-[#EFE8DC] p-6 sm:p-8"
          >
            <h2
              id="section-assumptions"
              className="font-serif text-xl font-medium text-[#18221C]"
            >
              Studio Assumptions &amp; Clarifications
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10">
              {concept.assumptionsAndClarifications.assumptions.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#5E6A62]">
                    Working Assumptions
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {concept.assumptionsAndClarifications.assumptions.map(
                      (item, idx) => (
                        <li
                          key={idx}
                          className="flex items-baseline gap-2 text-sm leading-relaxed text-[#344038]"
                        >
                          <span className="font-mono text-xs text-[#2F5A42]">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

              {concept.assumptionsAndClarifications.clarificationQuestions
                .length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#5E6A62]">
                    Questions to Refine Your Next Iteration
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {concept.assumptionsAndClarifications.clarificationQuestions.map(
                      (q, idx) => (
                        <li
                          key={idx}
                          className="flex items-baseline gap-2 text-sm leading-relaxed text-[#344038]"
                        >
                          <span className="font-mono text-xs text-[#2F5A42]">
                            —
                          </span>
                          <span>{q}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Academic Disclaimer */}
      <p className="mt-8 border-t border-[#DDD5C7] pt-6 text-xs leading-relaxed text-[#5E6A62]">
        Studio Note: UrbanEcoAI provides conceptual educational guidance for
        architecture coursework and does not replace professional architectural
        calculations, structural engineering, local building codes, or licensed
        expert review.
      </p>
    </div>
  );
};
