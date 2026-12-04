import React, { useState } from "react";
import { ArrowRight, Compass } from "lucide-react";

interface HomePageProps {
  onStartAnalysis: () => void;
  onOpenVisualRedesign: () => void;
  onOpenConceptStudio: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    index: "01",
    title: "Upload Territory Photo",
    description:
      "Upload a photograph of any urban courtyard, street, transit corridor, or public space and preview it directly before analysis.",
  },
  {
    index: "02",
    title: "Describe the Area",
    description:
      "Share the location, current condition, observed deficits, and your ideas for greenery, lighting, seating, or accessibility.",
  },
  {
    index: "03",
    title: "AI Urban Evaluation",
    description:
      "Gemini inspects the image alongside your notes to separate visible issues from assumptions and generate eight actionable improvement sections.",
  },
];

const PLATFORM_BENEFITS = [
  {
    num: "01",
    audience: "City Residents & Communities",
    detail:
      "Translate everyday neighborhood concerns—dark walkways, lack of shade, or broken pavements—into clear, structured improvement proposals.",
  },
  {
    num: "02",
    audience: "Architects & Urban Planners",
    detail:
      "Run rapid preliminary site diagnostics across greenery, lighting, circulation, and eco-materials before detailed field surveys.",
  },
  {
    num: "03",
    audience: "Architecture Students",
    detail:
      "Connect real site photography with sustainable spatial thinking, accessibility standards, and ecological material strategies.",
  },
  {
    num: "04",
    audience: "Municipalities & Civic Groups",
    detail:
      "Identify preliminary environmental and mobility risks early and prioritize high-impact public space interventions.",
  },
];

const ANALYSIS_PILLARS = [
  "01. General Overview",
  "02. Identified Problems",
  "03. Possible Risks",
  "04. Green Solutions",
  "05. Lighting Solutions",
  "06. Pedestrian Routes",
  "07. Recreation Areas",
  "08. Eco-friendly Materials",
];

export const HomePage: React.FC<HomePageProps> = ({
  onStartAnalysis,
  onOpenVisualRedesign,
  onOpenConceptStudio,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [detailImgFailed, setDetailImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-[#2F5A42]">
                AI Assistant for Sustainable Urban Territory Analysis
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-[#18221C] sm:text-5xl lg:text-[3.3rem]">
                Identify urban challenges and design greener public spaces.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#48544C] sm:text-lg">
                UrbanEcoAI analyzes photographs and descriptions of urban areas
                to uncover missing greenery, lighting, pedestrian comfort, and
                accessibility—delivering structured ecological recommendations.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartAnalysis}
                  className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#1B3B2B] px-7 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                >
                  <span>Start Analysis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenVisualRedesign}
                  className="shrink-0 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-6 py-3.5 text-sm font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                >
                  AI Visual Redesign
                </button>
                <button
                  type="button"
                  onClick={onOpenConceptStudio}
                  className="shrink-0 whitespace-nowrap text-sm font-medium text-[#2F5A42] underline decoration-[#BFCAB9] underline-offset-4 transition-colors hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B]"
                >
                  Architectural Concept Studio
                </button>
              </div>
            </div>

            <div className="mt-12 border-t border-[#DDD5C7] pt-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E6A62]">
                <span>Territory Photo Analysis</span>
                <span aria-hidden="true">·</span>
                <span>AI Visual Redesign</span>
                <span aria-hidden="true">·</span>
                <span>Architectural Concept Studio</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="flex h-full flex-col">
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#EFE8DC]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_urbaneco_studio_1796134227484.jpg"
                    alt="Sustainable architectural and landscape scale model with green terraces on a travertine table in natural studio light"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover lg:h-full lg:aspect-auto"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFE8DC] to-[#DCE5DC] p-8 text-center lg:h-full">
                    <Compass className="h-10 w-10 text-[#1B3B2B]" aria-hidden="true" />
                    <p className="mt-3 font-serif text-lg text-[#18221C]">
                      UrbanEcoAI Studio
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-serif text-xs italic text-[#5E6A62]">
                Fig. 01 — Sustainable urban massing and planted public terrace study.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="border-t border-[#DDD5C7] py-14 sm:py-16 lg:py-20"
      >
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium text-[#2F5A42]">How It Works</p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl">
            From site photograph to actionable urban improvements
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.index}
              className="flex flex-col rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-7"
            >
              <span className="font-mono text-xs font-medium tabular-nums text-[#2F5A42]">
                {step.index}.
              </span>
              <h3 className="mt-2.5 font-serif text-xl font-medium text-[#18221C]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#48544C]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits & Analysis Output Section */}
      <section
        id="benefits"
        className="border-t border-[#DDD5C7] py-14 sm:py-16 lg:py-20"
      >
        <div className="grid grid-cols-1 items-stretch gap-10 rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <figure className="flex h-full flex-col">
              <div className="relative flex-1 overflow-hidden rounded-xl border border-[#E5DEC9] bg-[#EFE8DC]">
                {!detailImgFailed ? (
                  <img
                    src="/src/assets/images/detail_urbaneco_massing_1796134227802.jpg"
                    alt="Sustainable courtyard and pedestrian pathway architectural study model with greenery and warm natural cork topography"
                    referrerPolicy="no-referrer"
                    onError={() => setDetailImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover lg:h-full lg:aspect-auto"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#EFE8DC] p-6 text-center lg:h-full">
                    <Compass className="h-8 w-8 text-[#1B3B2B]" aria-hidden="true" />
                    <p className="mt-2 font-serif text-base text-[#18221C]">
                      Urban Territory Assessment
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-serif text-xs italic text-[#5E6A62]">
                Fig. 02 — Accessible courtyard circulation and planted canopy study.
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#2F5A42]">
                Platform Benefits
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#18221C] sm:text-3xl">
                Built for everyone shaping healthier cities
              </h2>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#48544C]">
                Every analysis distinguishes clearly between issues directly
                observed in your photograph and assumptions requiring field
                verification, organizing guidance across eight urban pillars.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[#ECE6DA] pt-6 sm:grid-cols-2">
                {PLATFORM_BENEFITS.map((benefit) => (
                  <div key={benefit.num} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {benefit.num}.
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#18221C]">
                        {benefit.audience}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5E6A62]">
                        {benefit.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 border-t border-[#ECE6DA] pt-5">
                <p className="text-xs font-medium text-[#48544C]">
                  Every territory evaluation covers:
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-[#5E6A62] sm:grid-cols-4">
                  {ANALYSIS_PILLARS.map((pillar) => (
                    <span key={pillar}>{pillar}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartAnalysis}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <span>Start Analysis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenVisualRedesign}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-5 py-2.5 text-sm font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC]"
              >
                <span>AI Visual Redesign</span>
              </button>
              <button
                type="button"
                onClick={onOpenConceptStudio}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-[#2F5A42] underline decoration-[#BFCAB9] underline-offset-4 transition-colors hover:text-[#1B3B2B]"
              >
                <span>Architectural Concept Studio</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
