import React, { useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { BuildingType, ProjectBriefInput } from "../types";

interface ProjectFormProps {
  initialValues: ProjectBriefInput;
  apiError: string | null;
  onSubmit: (values: ProjectBriefInput) => void;
  onBackHome: () => void;
  onReset: () => void;
}

const BUILDING_TYPES: { value: BuildingType; label: string }[] = [
  { value: "residential", label: "Residential" },
  { value: "educational", label: "Educational" },
  { value: "cultural", label: "Cultural" },
  { value: "commercial", label: "Commercial" },
  { value: "public", label: "Public" },
  { value: "other", label: "Other" },
];

type FormErrors = Partial<Record<keyof ProjectBriefInput, string>>;

export const ProjectForm: React.FC<ProjectFormProps> = ({
  initialValues,
  apiError,
  onSubmit,
  onBackHome,
  onReset,
}) => {
  const [values, setValues] = useState<ProjectBriefInput>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof ProjectBriefInput>(
    field: K,
    value: ProjectBriefInput[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!values.projectName.trim()) {
      nextErrors.projectName = "Please enter a project name.";
    }
    if (!values.buildingType) {
      nextErrors.buildingType = "Please select a building type.";
    }
    if (!values.projectDescription.trim() || values.projectDescription.trim().length < 15) {
      nextErrors.projectDescription =
        "Please provide a brief project description (at least 15 characters).";
    }
    if (!values.siteLocation.trim()) {
      nextErrors.siteLocation = "Please specify the site location.";
    }

    const areaNum = Number(values.siteArea);
    if (!values.siteArea.trim() || !Number.isFinite(areaNum) || areaNum <= 0) {
      nextErrors.siteArea = "Enter a valid site area greater than 0 m².";
    }

    const floorsNum = Number(values.floors);
    if (
      !values.floors.trim() ||
      !Number.isInteger(floorsNum) ||
      floorsNum < 1 ||
      floorsNum > 200
    ) {
      nextErrors.floors = "Enter a whole number of floors (1 or more).";
    }

    if (!values.mainRequirements.trim()) {
      nextErrors.mainRequirements =
        "Please list your main design requirements or spatial needs.";
    }

    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(values);
  };

  const handleReset = () => {
    const cleared: ProjectBriefInput = {
      projectName: "",
      buildingType: "cultural",
      projectDescription: "",
      siteLocation: "",
      siteArea: "",
      floors: "",
      mainRequirements: "",
      preferredStyle: "",
    };
    setValues(cleared);
    setErrors({});
    onReset();
  };

  const hasValidationErrors = Object.keys(errors).length > 0;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#48544C] transition-colors hover:text-[#1B3B2B]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6A62] transition-colors hover:text-[#1B3B2B]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear Form</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-10">
        <div className="border-b border-[#ECE6DA] pb-6">
          <p className="text-xs font-medium text-[#2F5A42]">
            Project Brief Input
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl">
            Define your architectural assignment
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#48544C]">
            Provide your project parameters, sustainability goals, and site
            conditions below. UrbanEcoAI will synthesize a tailored concept
            based on your exact inputs.
          </p>
        </div>

        {apiError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">Generation failed</p>
              <p className="mt-0.5 text-[#7F1D1D]">{apiError}</p>
            </div>
          </div>
        )}

        {hasValidationErrors && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-[#B45309]/25 bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <p>Please review and complete the highlighted required fields below.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-7">
          {/* Project Name */}
          <div>
            <label
              htmlFor="projectName"
              className="block text-sm font-medium text-[#18221C]"
            >
              Project Name <span className="text-[#2F5A42]">*</span>
            </label>
            <input
              id="projectName"
              name="projectName"
              type="text"
              required
              value={values.projectName}
              onChange={(e) => updateField("projectName", e.target.value)}
              placeholder="e.g., Harborfront Timber Civic Library"
              aria-invalid={Boolean(errors.projectName)}
              className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                errors.projectName
                  ? "border-[#B91C1C] focus:border-[#B91C1C]"
                  : "border-[#D6CEBE] focus:border-[#1B3B2B]"
              }`}
            />
            {errors.projectName && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.projectName}</span>
              </p>
            )}
          </div>

          {/* Building Type */}
          <div>
            <span className="block text-sm font-medium text-[#18221C]">
              Building Type <span className="text-[#2F5A42]">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Building Type"
              className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
            >
              {BUILDING_TYPES.map((type) => {
                const isSelected = values.buildingType === type.value;
                return (
                  <button
                    key={type.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => updateField("buildingType", type.value)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] ${
                      isSelected
                        ? "border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF8F4]"
                        : "border-[#D6CEBE] bg-[#F7F3EC]/60 text-[#344038] hover:border-[#9CA89E] hover:bg-[#EFE8DC]"
                    }`}
                  >
                    {type.label}
                  </button>
                );
              })}
            </div>
            {errors.buildingType && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.buildingType}</span>
              </p>
            )}
          </div>

          {/* Site Location, Area, Floors */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label
                htmlFor="siteLocation"
                className="block text-sm font-medium text-[#18221C]"
              >
                Site Location <span className="text-[#2F5A42]">*</span>
              </label>
              <input
                id="siteLocation"
                name="siteLocation"
                type="text"
                required
                value={values.siteLocation}
                onChange={(e) => updateField("siteLocation", e.target.value)}
                placeholder="e.g., Oslo Waterfront, Norway"
                aria-invalid={Boolean(errors.siteLocation)}
                className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                  errors.siteLocation
                    ? "border-[#B91C1C] focus:border-[#B91C1C]"
                    : "border-[#D6CEBE] focus:border-[#1B3B2B]"
                }`}
              />
              {errors.siteLocation && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.siteLocation}</span>
                </p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="siteArea"
                className="block text-sm font-medium text-[#18221C]"
              >
                Site Area (m²) <span className="text-[#2F5A42]">*</span>
              </label>
              <div className="relative mt-2">
                <input
                  id="siteArea"
                  name="siteArea"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={values.siteArea}
                  onChange={(e) => updateField("siteArea", e.target.value)}
                  placeholder="1800"
                  aria-invalid={Boolean(errors.siteArea)}
                  className={`w-full rounded-xl border bg-[#F7F3EC]/60 py-3 pl-4 pr-11 font-mono text-sm tabular-nums text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                    errors.siteArea
                      ? "border-[#B91C1C] focus:border-[#B91C1C]"
                      : "border-[#D6CEBE] focus:border-[#1B3B2B]"
                  }`}
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#5E6A62]">
                  m²
                </span>
              </div>
              {errors.siteArea && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.siteArea}</span>
                </p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="floors"
                className="block text-sm font-medium text-[#18221C]"
              >
                Number of Floors <span className="text-[#2F5A42]">*</span>
              </label>
              <input
                id="floors"
                name="floors"
                type="number"
                min="1"
                step="1"
                required
                value={values.floors}
                onChange={(e) => updateField("floors", e.target.value)}
                placeholder="3"
                aria-invalid={Boolean(errors.floors)}
                className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 font-mono text-sm tabular-nums text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                  errors.floors
                    ? "border-[#B91C1C] focus:border-[#B91C1C]"
                    : "border-[#D6CEBE] focus:border-[#1B3B2B]"
                }`}
              />
              {errors.floors && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.floors}</span>
                </p>
              )}
            </div>
          </div>

          {/* Project Description */}
          <div>
            <label
              htmlFor="projectDescription"
              className="block text-sm font-medium text-[#18221C]"
            >
              Project Description <span className="text-[#2F5A42]">*</span>
            </label>
            <textarea
              id="projectDescription"
              name="projectDescription"
              rows={4}
              required
              value={values.projectDescription}
              onChange={(e) => updateField("projectDescription", e.target.value)}
              placeholder="Describe the purpose of the building, target users, spatial atmosphere, and assignment goals..."
              aria-invalid={Boolean(errors.projectDescription)}
              className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm leading-relaxed text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                errors.projectDescription
                  ? "border-[#B91C1C] focus:border-[#B91C1C]"
                  : "border-[#D6CEBE] focus:border-[#1B3B2B]"
              }`}
            />
            {errors.projectDescription && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.projectDescription}</span>
              </p>
            )}
          </div>

          {/* Main Design Requirements */}
          <div>
            <label
              htmlFor="mainRequirements"
              className="block text-sm font-medium text-[#18221C]"
            >
              Main Design Requirements <span className="text-[#2F5A42]">*</span>
            </label>
            <textarea
              id="mainRequirements"
              name="mainRequirements"
              rows={4}
              required
              value={values.mainRequirements}
              onChange={(e) => updateField("mainRequirements", e.target.value)}
              placeholder="List required rooms, public/private separation, daylighting goals, accessibility, sustainability targets (e.g., passive solar, rainwater harvesting, timber), or structural constraints..."
              aria-invalid={Boolean(errors.mainRequirements)}
              className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm leading-relaxed text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                errors.mainRequirements
                  ? "border-[#B91C1C] focus:border-[#B91C1C]"
                  : "border-[#D6CEBE] focus:border-[#1B3B2B]"
              }`}
            />
            {errors.mainRequirements && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.mainRequirements}</span>
              </p>
            )}
          </div>

          {/* Preferred Architectural Style (Optional) */}
          <div>
            <label
              htmlFor="preferredStyle"
              className="block text-sm font-medium text-[#18221C]"
            >
              Preferred Architectural Style{" "}
              <span className="font-normal text-[#5E6A62]">(optional)</span>
            </label>
            <input
              id="preferredStyle"
              name="preferredStyle"
              type="text"
              value={values.preferredStyle}
              onChange={(e) => updateField("preferredStyle", e.target.value)}
              placeholder="e.g., Contemporary Nordic, Biophilic Minimalism, Mass Timber Modernism (or leave blank)"
              className="mt-2 w-full rounded-xl border border-[#D6CEBE] bg-[#F7F3EC]/60 px-4 py-3 text-sm text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:border-[#1B3B2B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
            />
          </div>

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#ECE6DA] pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#5E6A62]">
              Required fields marked with <span className="text-[#2F5A42]">*</span>
            </p>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#1B3B2B] px-8 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
            >
              <span>Generate Concept</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
