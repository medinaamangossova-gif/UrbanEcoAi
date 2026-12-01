import React, { useState } from "react";
import { ArrowRight, Compass } from "lucide-react";

interface HomePageProps {
  onStartDesigning: () => void;
}

const STUDIO_STEPS = [
  {
    index: "01",
    title: "Project Brief & Site Inputs",
    description:
      "Define building typology, site location, plot area in square meters, floor count, and sustainable spatial requirements.",
  },
  {
    index: "02",
    title: "AI Architectural Synthesis",
    description:
      "Gemini evaluates site conditions, passive daylighting, material ecology, and programmatic zoning tailored to your brief.",
  },
  {
    index: "03",
    title: "Concept & AI Visualization",
    description:
      "Review six structured architectural sections and generate a bespoke exterior architectural visualization from your design.",
  },
];

const OUTPUT_DIMENSIONS = [
  { num: "01", label: "Architectural Concept", detail: "Core parti & spatial thesis" },
  { num: "02", label: "Functional Zoning", detail: "Adjacencies & floor distribution" },
  { num: "03", label: "Architectural Style", detail: "Tectonic direction & rationale" },
  { num: "04", label: "Recommended Materials", detail: "Low-carbon & tactile palette" },
  { num: "05", label: "Design Recommendations", detail: "Practical studio improvements" },
  { num: "06", label: "Site Considerations", detail: "Microclimate, solar & access factors" },
];

export const HomePage: React.FC<HomePageProps> = ({ onStartDesigning }) => {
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
                AI Assistant for Sustainable Architectural Concept Development
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-[#18221C] sm:text-5xl lg:text-[3.35rem]">
                Sustainable architecture, structured from site to form.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#48544C] sm:text-lg">
                Turn your architectural ideas into structured design concepts with
                AI assistance.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onStartDesigning}
                  className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#1B3B2B] px-7 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                >
                  <span>Start Designing</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#methodology"
                  className="shrink-0 whitespace-nowrap text-sm font-medium text-[#3E4C43] underline decoration-[#BFCAB9] underline-offset-4 transition-colors hover:text-[#1B3B2B] hover:decoration-[#1B3B2B]"
                >
                  How it works
                </a>
              </div>
            </div>

            <div className="mt-12 border-t border-[#DDD5C7] pt-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E6A62]">
                <span>University Studio Prototype</span>
                <span aria-hidden="true">·</span>
                <span>Six-Part Concept Analysis</span>
                <span aria-hidden="true">·</span>
                <span>AI Architectural Visualization</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="flex h-full flex-col">
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#EFE8DC]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_urbaneco_studio_1796134227484.jpg"
                    alt="Mass timber and matte white sustainable architectural scale model with planted green roof terraces on a travertine drafting table"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover lg:h-full lg:aspect-auto"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFE8DC] to-[#DCE5DC] p-8 text-center lg:h-full">
                    <Compass className="h-10 w-10 text-[#1B3B2B]" aria-hidden="true" />
                    <p className="mt-3 font-serif text-lg text-[#18221C]">
                      UrbanEcoAI Studio Study
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-serif text-xs italic text-[#5E6A62]">
                Fig. 01 — Mass timber and planted terrace scale study model in natural studio daylight.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Studio Workflow Section */}
      <section
        id="methodology"
        className="border-t border-[#DDD5C7] py-14 sm:py-16 lg:py-20"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {STUDIO_STEPS.map((step) => (
            <div key={step.index} className="flex flex-col">
              <span className="font-mono text-xs font-medium tabular-nums text-[#2F5A42]">
                {step.index}.
              </span>
              <h2 className="mt-2 font-serif text-xl font-medium text-[#18221C]">
                {step.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#48544C]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Concept Structure Preview */}
        <div className="mt-14 grid grid-cols-1 items-stretch gap-10 rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <figure className="flex h-full flex-col">
              <div className="relative flex-1 overflow-hidden rounded-xl border border-[#E5DEC9] bg-[#EFE8DC]">
                {!detailImgFailed ? (
                  <img
                    src="/src/assets/images/detail_urbaneco_massing_1796134227802.jpg"
                    alt="Birch wood and natural cork sustainable architectural courtyard massing model with passive solar overhangs and green terraces"
                    referrerPolicy="no-referrer"
                    onError={() => setDetailImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover lg:h-full lg:aspect-auto"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#EFE8DC] p-6 text-center lg:h-full">
                    <Compass className="h-8 w-8 text-[#1B3B2B]" aria-hidden="true" />
                    <p className="mt-2 font-serif text-base text-[#18221C]">
                      Sustainable Massing Study
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 font-serif text-xs italic text-[#5E6A62]">
                Fig. 02 — Passive solar courtyard massing and green roof terrace study.
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#2F5A42]">
                Structured Studio Output
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#18221C] sm:text-3xl">
                Six architectural pillars plus AI visual concepting
              </h2>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#48544C]">
                Built for architecture students exploring sustainable spatial
                strategies—translating project constraints into structured design
                recommendations and bespoke concept imagery.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#ECE6DA] pt-6 sm:grid-cols-2">
                {OUTPUT_DIMENSIONS.map((item) => (
                  <div key={item.num} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#2F5A42]">
                      {item.num}.
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#18221C]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#5E6A62]">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-2">
              <button
                type="button"
                onClick={onStartDesigning}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#1B3B2B] bg-transparent px-6 py-2.5 text-sm font-medium text-[#1B3B2B] transition-colors hover:bg-[#1B3B2B] hover:text-[#FAF8F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
              >
                <span>Open Project Brief</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
