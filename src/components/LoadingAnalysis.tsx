import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface LoadingAnalysisProps {
  mode: "territory" | "concept";
  title: string;
  subtitle?: string;
}

const TERRITORY_STAGES = [
  "Inspecting photograph for vegetation, surfaces, and spatial context",
  "Evaluating pedestrian circulation, lighting, and mobility accessibility",
  "Separating directly visible issues from unconfirmed site assumptions",
  "Formulating green, lighting, seating, and eco-material recommendations",
];

const CONCEPT_STAGES = [
  "Evaluating site parameters and passive environmental context",
  "Structuring functional zoning and spatial circulation",
  "Selecting sustainable material palette and structural systems",
  "Formulating studio design recommendations",
];

export const LoadingAnalysis: React.FC<LoadingAnalysisProps> = ({
  mode,
  title,
  subtitle,
}) => {
  const [stageIndex, setStageIndex] = useState(0);
  const stages = mode === "territory" ? TERRITORY_STAGES : CONCEPT_STAGES;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % stages.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [stages.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-5 py-16 text-center sm:px-8"
    >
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
        {mode === "territory"
          ? "UrbanEcoAI Territory Vision Analysis"
          : "UrbanEcoAI Architectural Synthesis"}
      </p>
      <h2 className="mt-2 font-serif text-2xl font-medium text-[#18221C] sm:text-3xl">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-3 text-xs text-[#5E6A62]">{subtitle}</p>
      )}

      <p className="mt-7 text-sm text-[#48544C]">{stages[stageIndex]}</p>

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
