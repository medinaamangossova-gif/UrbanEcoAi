import React from "react";
import { CheckCircle2, Pencil, Plus, RefreshCw } from "lucide-react";
import type {
  TerritoryAnalysisInput,
  TerritoryAnalysisResponse,
} from "../types";

interface TerritoryResultsProps {
  input: TerritoryAnalysisInput;
  analysis: TerritoryAnalysisResponse;
  showSuccessNotice: boolean;
  onAnalyzeAgain: () => void;
  onEditInput: () => void;
  onStartNewAnalysis: () => void;
}

export const TerritoryResults: React.FC<TerritoryResultsProps> = ({
  input,
  analysis,
  showSuccessNotice,
  onAnalyzeAgain,
  onEditInput,
  onStartNewAnalysis,
}) => {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      {showSuccessNotice && (
        <div
          role="status"
          className="mb-8 flex items-center gap-3 rounded-xl border border-[#2F5A42]/30 bg-[#EEF3EE] px-4 py-3.5 text-sm text-[#1B3B2B]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2F5A42]" aria-hidden="true" />
          <span>
            Analysis complete — preliminary sustainable improvement
            recommendations generated from your photograph and area description.
          </span>
        </div>
      )}

      {/* Territory Summary Header */}
      <div className="border-b border-[#DDD5C7] pb-8">
        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="text-xs font-medium text-[#2F5A42]">
              Urban Territory Analysis Results
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl">
              {input.areaLocation.trim() || "Urban Space Assessment"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#48544C]">
              {input.areaDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onAnalyzeAgain}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Analyze Again</span>
              </button>

              <button
                type="button"
                onClick={onEditInput}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-5 py-2.5 text-sm font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Edit Photo &amp; Description</span>
              </button>

              <button
                type="button"
                onClick={onStartNewAnalysis}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-transparent px-5 py-2.5 text-sm font-medium text-[#48544C] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New Analysis</span>
              </button>
            </div>
          </div>

          {input.imageDataUrl && (
            <div className="md:col-span-4">
              <figure>
                <div className="overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFE8DC]">
                  <img
                    src={input.imageDataUrl}
                    alt="Analyzed urban territory photograph"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-2 truncate font-serif text-xs italic text-[#5E6A62]">
                  {input.fileName || "Uploaded site photograph"}
                </figcaption>
              </figure>
            </div>
          )}
        </div>
      </div>

      {/* Eight Structured Analysis Sections */}
      <div className="mt-10 space-y-6">
        {/* 1. General Overview */}
        <section
          aria-labelledby="sec-overview"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              01.
            </span>
            <h2
              id="sec-overview"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              General Overview
            </h2>
          </div>

          <p className="mt-5 max-w-prose text-base leading-relaxed text-[#253029]">
            {analysis.generalOverview.summary}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#ECE6DA] pt-6 sm:grid-cols-2 sm:gap-10">
            <div>
              <h3 className="text-xs font-semibold text-[#2F5A42]">
                Clearly Visible in Photograph
              </h3>
              <ul className="mt-3 space-y-2.5">
                {analysis.generalOverview.visibleObservations.map((item, idx) => (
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

            <div>
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Assumptions (Cannot Be Confirmed from Photo)
              </h3>
              <ul className="mt-3 space-y-2.5">
                {analysis.generalOverview.unconfirmedAssumptions.map(
                  (item, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#48544C]"
                    >
                      <span className="font-mono text-xs text-[#8E938B]">—</span>
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Identified Problems */}
        <section
          aria-labelledby="sec-problems"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              02.
            </span>
            <h2
              id="sec-problems"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Identified Problems
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10">
            <div>
              <h3 className="text-xs font-semibold text-[#2F5A42]">
                Visible Urban Environment Issues
              </h3>
              <ul className="mt-3 space-y-2.5">
                {analysis.identifiedProblems.visibleIssues.map((issue, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#5E6A62]">
                Unconfirmed or Context-Dependent Concerns
              </h3>
              <ul className="mt-3 space-y-2.5">
                {analysis.identifiedProblems.assumedOrUnconfirmedIssues.map(
                  (issue, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#48544C]"
                    >
                      <span className="font-mono text-xs text-[#8E938B]">—</span>
                      <span>{issue}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. Possible Risks */}
        <section
          aria-labelledby="sec-risks"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              03.
            </span>
            <h2
              id="sec-risks"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Possible Risks
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.possibleRisks.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.possibleRisks.risks.map((risk, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-2.5 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs text-[#2F5A42]">—</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Green Solutions */}
        <section
          aria-labelledby="sec-green"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              04.
            </span>
            <h2
              id="sec-green"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Green Solutions
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.greenSolutions.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.greenSolutions.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 5. Lighting Solutions */}
        <section
          aria-labelledby="sec-lighting"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              05.
            </span>
            <h2
              id="sec-lighting"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Lighting Solutions
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.lightingSolutions.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.lightingSolutions.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. Pedestrian Routes */}
        <section
          aria-labelledby="sec-pedestrian"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              06.
            </span>
            <h2
              id="sec-pedestrian"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Pedestrian Routes
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.pedestrianRoutes.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.pedestrianRoutes.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 7. Recreation Areas */}
        <section
          aria-labelledby="sec-recreation"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              07.
            </span>
            <h2
              id="sec-recreation"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Recreation Areas
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.recreationAreas.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.recreationAreas.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline gap-3 text-sm leading-relaxed text-[#344038]"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. Eco-friendly Materials */}
        <section
          aria-labelledby="sec-materials"
          className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-8"
        >
          <div className="flex items-baseline gap-3 border-b border-[#ECE6DA] pb-4">
            <span className="font-mono text-sm font-medium tabular-nums text-[#2F5A42]">
              08.
            </span>
            <h2
              id="sec-materials"
              className="font-serif text-2xl font-medium text-[#18221C]"
            >
              Eco-friendly Materials
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="max-w-prose text-base leading-relaxed text-[#253029]">
                {analysis.ecoFriendlyMaterials.summary}
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="space-y-2.5 border-t border-[#ECE6DA] pt-3 lg:border-t-0 lg:pt-0">
                {analysis.ecoFriendlyMaterials.recommendations.map(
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
      </div>

      {/* Preliminary Assessment Disclaimer */}
      <p className="mt-8 border-t border-[#DDD5C7] pt-6 text-xs leading-relaxed text-[#5E6A62]">
        Preliminary Assessment Notice: UrbanEcoAI provides preliminary
        conceptual recommendations based on the uploaded photograph and user
        description. These outputs are not professional engineering expertise,
        exact technical calculations, municipal code compliance checks, or
        guaranteed safety assessments.
      </p>
    </div>
  );
};
