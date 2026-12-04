import React, { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Columns2,
  Download,
  ImagePlus,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  RedesignStyle,
  VisualRedesignInput,
  VisualRedesignResult,
} from "../types";
import { ACCEPTED_IMAGE_TYPES, prepareImageFile } from "../utils/imagePrep";

interface VisualRedesignProps {
  initialValues: VisualRedesignInput;
  result: VisualRedesignResult | null;
  isGenerating: boolean;
  apiError: string | null;
  onGenerate: (values: VisualRedesignInput) => void;
  onBackHome: () => void;
  onReset: () => void;
}

const DESIGN_STYLES: { value: RedesignStyle; summary: string }[] = [
  {
    value: "Eco-Friendly",
    summary: "Permeable paving, rain gardens, solar LEDs, recycled timber",
  },
  {
    value: "Modern Minimalist",
    summary: "Crisp geometry, stone walkways, slender lighting, clean seating",
  },
  {
    value: "Nature-Inspired",
    summary: "Lush canopy trees, pollinator beds, organic paths, wood pergolas",
  },
  {
    value: "Urban Contemporary",
    summary: "Multi-use promenade, textured stone, integrated planter seating",
  },
];

export const VisualRedesign: React.FC<VisualRedesignProps> = ({
  initialValues,
  result,
  isGenerating,
  apiError,
  onGenerate,
  onBackHome,
  onReset,
}) => {
  const [values, setValues] = useState<VisualRedesignInput>(initialValues);
  const [dimensionsLabel, setDimensionsLabel] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<"side-by-side" | "slider">(
    "side-by-side"
  );
  const [sliderPercent, setSliderPercent] = useState<number>(50);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const comparisonRef = useRef<HTMLElement | null>(null);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);

    if (
      !file.type.startsWith("image/") ||
      !ACCEPTED_IMAGE_TYPES.includes(file.type)
    ) {
      setPhotoError("Please upload a JPG, PNG, or WebP photograph.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setPhotoError(
        "Image is too large (max 20 MB). Please choose a smaller photograph."
      );
      return;
    }

    setIsProcessingImage(true);
    try {
      const prepared = await prepareImageFile(file);
      setValues((prev) => ({
        ...prev,
        imageDataUrl: prepared.imageDataUrl,
        imageBase64: prepared.imageBase64,
        mimeType: prepared.mimeType,
        fileName: file.name,
        aspectRatio: prepared.aspectRatio,
      }));
      setDimensionsLabel(prepared.dimensionsLabel);
    } catch {
      setPhotoError(
        "Unable to read this image file. Please try another photograph."
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setValues((prev) => ({
      ...prev,
      imageDataUrl: "",
      imageBase64: "",
      mimeType: "",
      fileName: "",
      aspectRatio: "4:3",
    }));
    setDimensionsLabel("");
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    if (!values.imageBase64) {
      setPhotoError(
        "Please upload a photograph of an existing urban space to redesign."
      );
      hasError = true;
    }

    if (
      !values.improvementsDescription.trim() ||
      values.improvementsDescription.trim().length < 8
    ) {
      setDescriptionError(
        "Please describe the improvements you want (at least 8 characters)."
      );
      hasError = true;
    }

    if (hasError) return;
    onGenerate(values);
    window.setTimeout(() => {
      comparisonRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleDownloadRedesign = () => {
    if (!result?.redesignedImageUrl) return;
    const baseName = (values.fileName || "urban-space")
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const extension = result.redesignedImageUrl.startsWith("data:image/jpeg")
      ? "jpg"
      : "png";
    const link = document.createElement("a");
    link.href = result.redesignedImageUrl;
    link.download = `${baseName || "urban"}-redesign.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#48544C] transition-colors hover:text-[#1B3B2B]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        {(values.imageDataUrl || values.improvementsDescription) && (
          <button
            type="button"
            onClick={() => {
              handleRemoveImage();
              setValues({
                imageDataUrl: "",
                imageBase64: "",
                mimeType: "",
                fileName: "",
                aspectRatio: "4:3",
                style: "Eco-Friendly",
                improvementsDescription: "",
              });
              setDescriptionError(null);
              onReset();
            }}
            className="text-xs font-medium text-[#5E6A62] transition-colors hover:text-[#1B3B2B]"
          >
            Clear All Inputs
          </button>
        )}
      </div>

      {/* Main Input Card */}
      <div className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-10">
        <div className="border-b border-[#ECE6DA] pb-6">
          <p className="text-xs font-medium text-[#2F5A42]">
            Urban Space Transformation
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl">
            AI Visual Redesign
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#48544C]">
            Upload a photograph of an existing street, park, square, courtyard,
            or pedestrian area. UrbanEcoAI preserves the original perspective and
            landmarks while visualizing greenery, lighting, paths, seating, and
            sustainable upgrades.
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
              <p className="font-medium">Redesign generation failed</p>
              <p className="mt-0.5 text-[#7F1D1D]">{apiError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
          {/* Image Upload */}
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor="redesign-photo-input"
                className="block text-sm font-medium text-[#18221C]"
              >
                01. Upload Urban Space Photograph{" "}
                <span className="text-[#2F5A42]">*</span>
              </label>
              <span className="text-xs text-[#5E6A62]">JPG, PNG, or WebP</span>
            </div>

            <input
              ref={fileInputRef}
              id="redesign-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                void handleFileSelected(e.target.files?.[0]);
              }}
              className="sr-only"
            />

            {!values.imageDataUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFileSelected(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`mt-2.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] ${
                  isDragging
                    ? "border-[#1B3B2B] bg-[#ECF1EC]"
                    : photoError
                    ? "border-[#B91C1C] bg-[#FEF2F2]/40"
                    : "border-[#C6BEB0] bg-[#F7F3EC]/70 hover:border-[#1B3B2B] hover:bg-[#EFE8DC]/60"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D6CEBE] bg-white text-[#1B3B2B]">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-4 text-sm font-medium text-[#18221C]">
                  {isProcessingImage
                    ? "Preparing photograph..."
                    : "Click to upload or drag and drop an existing site photo"}
                </p>
                <p className="mt-1 max-w-md text-xs text-[#5E6A62]">
                  Works with streets, parks, squares, residential courtyards,
                  and pedestrian walkways.
                </p>
              </div>
            ) : (
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#F7F3EC]">
                <div className="relative bg-[#EFE8DC]">
                  <img
                    src={values.imageDataUrl}
                    alt={
                      values.fileName
                        ? `Original urban space preview: ${values.fileName}`
                        : "Original urban space preview"
                    }
                    className="max-h-[400px] w-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD5C7] bg-white px-4 py-3.5 sm:px-5">
                  <div className="min-w-0 text-xs text-[#48544C]">
                    <p className="truncate font-medium text-[#18221C]">
                      {values.fileName || "Uploaded photograph"}
                    </p>
                    {dimensionsLabel && (
                      <p className="mt-0.5 font-mono tabular-nums text-[#5E6A62]">
                        {dimensionsLabel}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C6BEB0] bg-white px-4 py-2 text-xs font-medium text-[#18221C] transition-colors hover:border-[#1B3B2B] hover:bg-[#EFE8DC]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Replace Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5C6C6] bg-white px-4 py-2 text-xs font-medium text-[#991B1B] transition-colors hover:border-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {photoError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{photoError}</span>
              </p>
            )}
          </div>

          {/* Design Style Options */}
          <div className="border-t border-[#ECE6DA] pt-7">
            <span className="block text-sm font-medium text-[#18221C]">
              02. Select Redesign Style <span className="text-[#2F5A42]">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Design Style"
              className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {DESIGN_STYLES.map((styleOption) => {
                const isSelected = values.style === styleOption.value;
                return (
                  <button
                    key={styleOption.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      setValues((prev) => ({
                        ...prev,
                        style: styleOption.value,
                      }))
                    }
                    className={`rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] ${
                      isSelected
                        ? "border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF8F4]"
                        : "border-[#D6CEBE] bg-[#F7F3EC]/60 text-[#18221C] hover:border-[#9CA89E] hover:bg-[#EFE8DC]"
                    }`}
                  >
                    <p className="text-sm font-semibold">{styleOption.value}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        isSelected ? "text-[#DCE5DC]" : "text-[#5E6A62]"
                      }`}
                    >
                      {styleOption.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desired Improvements Description */}
          <div className="border-t border-[#ECE6DA] pt-7">
            <label
              htmlFor="improvementsDescription"
              className="block text-sm font-medium text-[#18221C]"
            >
              03. Describe Desired Improvements{" "}
              <span className="text-[#2F5A42]">*</span>
            </label>
            <p className="mt-1 text-xs text-[#5E6A62]">
              Specify what you want transformed—for example, adding shade trees
              and flower beds, widening pedestrian paths, installing warm LED
              street lighting, adding wooden benches, or replacing cracked
              asphalt with permeable stone paving.
            </p>
            <textarea
              id="improvementsDescription"
              name="improvementsDescription"
              rows={4}
              required
              value={values.improvementsDescription}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  improvementsDescription: e.target.value,
                }));
                if (descriptionError) setDescriptionError(null);
              }}
              placeholder="Example: Keep the existing buildings and street layout, replace the empty concrete strip with permeable stone walkways, add leafy trees, flowering native planters, warm LED pedestrian lighting poles, and comfortable timber benches..."
              aria-invalid={Boolean(descriptionError)}
              className={`mt-2.5 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm leading-relaxed text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
                descriptionError
                  ? "border-[#B91C1C] focus:border-[#B91C1C]"
                  : "border-[#D6CEBE] focus:border-[#1B3B2B]"
              }`}
            />
            {descriptionError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{descriptionError}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#ECE6DA] pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#5E6A62]">
              Preserves the original spatial layout, perspective, and context
            </p>
            <button
              type="submit"
              disabled={isProcessingImage || isGenerating}
              className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#1B3B2B] px-8 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isGenerating ? "Generating Redesign..." : "Generate Redesign"}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Loading & Before / After Comparison Output */}
      {(isGenerating || result) && (
        <section
          ref={comparisonRef}
          aria-labelledby="section-before-after"
          className="mt-8 rounded-2xl border border-[#C8D4C9] bg-white p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE6DA] pb-5">
            <div>
              <p className="text-xs font-medium text-[#2F5A42]">
                Before / After Comparison
              </p>
              <h2
                id="section-before-after"
                className="mt-1 font-serif text-2xl font-medium text-[#18221C] sm:text-3xl"
              >
                Urban Space Transformation
              </h2>
            </div>

            {result && !isGenerating && (
              <div className="flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-[#F7F3EC] p-1">
                <button
                  type="button"
                  onClick={() => setCompareMode("side-by-side")}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    compareMode === "side-by-side"
                      ? "bg-[#1B3B2B] text-[#FAF8F4]"
                      : "text-[#48544C] hover:text-[#18221C]"
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Side by Side</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("slider")}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    compareMode === "slider"
                      ? "bg-[#1B3B2B] text-[#FAF8F4]"
                      : "text-[#48544C] hover:text-[#18221C]"
                  }`}
                >
                  <SlidersHorizontal
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <span>Split Slider</span>
                </button>
              </div>
            )}
          </div>

          {isGenerating && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[#DCE5DC] bg-[#F4F6F2] p-8 text-center"
            >
              <Loader2
                className="h-8 w-8 animate-spin text-[#1B3B2B]"
                aria-hidden="true"
              />
              <p className="mt-4 font-serif text-xl font-medium text-[#18221C]">
                Generating {values.style} redesign
              </p>
              <p className="mt-1.5 max-w-md text-sm text-[#48544C]">
                Preserving the existing streetscape and perspective while adding
                sustainable greenery, lighting, pathways, and seating...
              </p>
            </div>
          )}

          {result && !isGenerating && (
            <div className="mt-6">
              {compareMode === "side-by-side" ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <figure>
                    <div className="overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFE8DC]">
                      <img
                        src={values.imageDataUrl}
                        alt="Before: original uploaded urban space photograph"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[#5E6A62]">
                      <span className="font-semibold text-[#18221C]">
                        Before — Original Location
                      </span>
                      <span className="truncate">{values.fileName}</span>
                    </figcaption>
                  </figure>

                  <figure>
                    <div className="overflow-hidden rounded-xl border border-[#2F5A42]/40 bg-[#EFE8DC]">
                      <img
                        src={result.redesignedImageUrl}
                        alt={`After: AI-generated ${result.appliedStyle} redesign of the urban space`}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[#5E6A62]">
                      <span className="font-semibold text-[#1B3B2B]">
                        After — {result.appliedStyle} Redesign
                      </span>
                      <span>AI-Generated Transformation</span>
                    </figcaption>
                  </figure>
                </div>
              ) : (
                <div>
                  <div className="relative overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFE8DC] select-none">
                    <img
                      src={result.redesignedImageUrl}
                      alt={`After: AI-generated ${result.appliedStyle} redesign`}
                      referrerPolicy="no-referrer"
                      className="block max-h-[520px] w-full object-cover"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{
                        clipPath: `inset(0 ${100 - sliderPercent}% 0 0)`,
                      }}
                    >
                      <img
                        src={values.imageDataUrl}
                        alt="Before: original uploaded photograph"
                        className="block h-full w-full object-cover"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                      style={{ left: `${sliderPercent}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <span className="text-xs font-medium text-[#48544C]">
                      Before
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderPercent}
                      onChange={(e) => setSliderPercent(Number(e.target.value))}
                      aria-label="Before and after comparison slider"
                      className="w-full accent-[#1B3B2B]"
                    />
                    <span className="text-xs font-medium text-[#1B3B2B]">
                      After
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECE6DA] pt-6">
                <p className="text-xs text-[#5E6A62]">{result.summaryNote}</p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onGenerate(values)}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#1B3B2B] bg-white px-5 py-2.5 text-sm font-medium text-[#1B3B2B] transition-colors hover:bg-[#ECF1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Generate Again</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadRedesign}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Redesign</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
