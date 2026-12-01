import React from "react";

export type AppView = "home" | "form" | "results";

interface HeaderProps {
  currentView: AppView;
  hasResults: boolean;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  hasResults,
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD5C7] bg-[#F7F3EC]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-4 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#1B3B2B]"
          >
            <path
              d="M3.5 20V9.5L12 3.5L20.5 9.5V20"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path
              d="M12 20V11.5M12 11.5C12 9 14.2 7.5 16.5 7.5C16.5 10 14.8 11.5 12 11.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M2 20H22" stroke="currentColor" strokeWidth="1.65" />
          </svg>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#18221C]">
            UrbanEcoAI
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#48544C] md:flex"
        >
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className={`shrink-0 whitespace-nowrap transition-colors hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B] ${
              currentView === "home"
                ? "text-[#1B3B2B] underline decoration-[#2F5A42] underline-offset-8"
                : ""
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home", "methodology")}
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B]"
          >
            Methodology
          </button>
          <button
            type="button"
            onClick={() => onNavigate("form")}
            className={`shrink-0 whitespace-nowrap transition-colors hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B] ${
              currentView === "form"
                ? "text-[#1B3B2B] underline decoration-[#2F5A42] underline-offset-8"
                : ""
            }`}
          >
            Project Brief
          </button>
          {hasResults && (
            <button
              type="button"
              onClick={() => onNavigate("results")}
              className={`shrink-0 whitespace-nowrap transition-colors hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B] ${
                currentView === "results"
                  ? "text-[#1B3B2B] underline decoration-[#2F5A42] underline-offset-8"
                  : ""
              }`}
            >
              Concept Results
            </button>
          )}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("form")}
            className="shrink-0 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
          >
            Start Designing
          </button>
        </div>
      </div>
    </header>
  );
};
