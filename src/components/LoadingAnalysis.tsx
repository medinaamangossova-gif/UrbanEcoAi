import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { ProjectBriefInput } from "../types";

interface LoadingAnalysisProps {
  brief: ProjectBriefInput;
}

const ANALYSIS_STAGES = [
  "Evaluating site parameters and passive environmental context",
  "Structuring functional zoning and spatial circulation",
  "Selecting sustainable material palette and structural systems",
  "Formulating studio design recommendations",
];

export const LoadingAnalysis: React.FC<LoadingAnalysisProps> = ({ brief }) => {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % ANALYSIS_STAGES.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-5 py-16 text-center sm:px-8"
    >
      {/* Architectural Axonometric Wireframe Animation */}
      <div className="relative flex h-28 w-28 items-center justify-center rounded-2xl border border-[#DDD5C7] bg-white">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="text-[#1B3B2B]"
        >
          <path
            d="M32 10L54 22V42L32 54L10 42V22L32 10Z"
            stroke="#CBD6CC"
            strokeWidth="1.25"
          />
          <motion.path
            d="M32 10L54 22L32 34L10 22L32 10Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            initial={{ pathLength: 0.2, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
          />
          <motion.path
            d="M10 22V42L32 54V34M54 22V42L32 54"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            initial={{ pathLength: 0.15, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: 1.8,
              delay: 0.3,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
          />
        </svg>
      </div>

      <p className="mt-7 text-xs font-medium text-[#2F5A42]">
        UrbanEcoAI Architectural Synthesis
      </p>
      <h2 className="mt-2 font-serif text-2xl font-medium text-[#18221C] sm:text-3xl">
        Developing concept for {brief.projectName || "your project"}
      </h2>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#5E6A62]">
        <span className="capitalize">{brief.buildingType}</span>
        <span aria-hidden="true">·</span>
        <span>{brief.siteLocation}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{brief.siteArea} m²</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{brief.floors} Floors</span>
      </div>

      <p className="mt-7 text-sm text-[#48544C]">
        {ANALYSIS_STAGES[stageIndex]}
      </p>

      <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-[#DDD5C7]">
        <motion.div
          className="h-full w-1/2 rounded-full bg-[#1B3B2B]"
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
    </div>
  );
};
