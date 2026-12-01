import React, { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { TerritoryAnalysisInput } from "../types";

interface TerritoryAnalyzerFormProps {
  initialValues: TerritoryAnalysisInput;
  apiError: string | null;
  onSubmit: (values: TerritoryAnalysisInput) => void;
  onBackHome: () => void;
  onReset: () => void;
}

const MAX_DIMENSION = 1600;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

async function prepareImageFile(file: File): Promise<{
  imageDataUrl: string;
  imageBase64: string;
  mimeType: string;
  dimensionsLabel: string;
}> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image file."));
    image.src = rawDataUrl;
  });

  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  // Compress/resize on canvas if larger than MAX_DIMENSION or >1.5MB to stay well within Vercel 4.5MB payload limit
  const needsResize =
    origW > MAX_DIMENSION || origH > MAX_DIMENSION || file.size > 1_400_000;

  if (!needsResize && ACCEPTED_TYPES.includes(file.type)) {
    const base64 = rawDataUrl.split(",")[1] ?? "";
    return {
      imageDataUrl: rawDataUrl,
      imageBase64: base64,
      mimeType: file.type === "image/jpg" ? "image/jpeg" : file.type,
      dimensionsLabel: `${origW} × ${origH} px`,
    };
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(origW, origH));
  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const base64 = rawDataUrl.split(",")[1] ?? "";
    return {
      imageDataUrl: rawDataUrl,
      imageBase64: base64,
      mimeType: file.type || "image/jpeg",
      dimensionsLabel: `${origW} × ${origH} px`,
    };
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);
  const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
  const base64 = compressedDataUrl.split(",")[1] ?? "";

  return {
    imageDataUrl: compressedDataUrl,
    imageBase64: base64,
    mimeType: "image/jpeg",
    dimensionsLabel: `${targetW} × ${targetH} px`,
  };
}

export const TerritoryAnalyzerForm: React.FC<TerritoryAnalyzerFormProps> = ({
  initialValues,
  apiError,
  onSubmit,
  onBackHome,
  onReset,
}) => {
  const [values, setValues] = useState<TerritoryAnalysisInput>(initialValues);
  const [dimensionsLabel, setDimensionsLabel] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);

    if (!file.type.startsWith("image/") || !ACCEPTED_TYPES.includes(file.type)) {
      setPhotoError("Please upload a JPG, PNG, or WebP photograph.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setPhotoError("Image is too large (max 20 MB). Please choose a smaller photo.");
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
      }));
      setDimensionsLabel(prepared.dimensionsLabel);
    } catch {
      setPhotoError("Unable to read this image file. Please try another photo.");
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
      setPhotoError("Please upload a photograph of the urban territory to analyze.");
      hasError = true;
    }

    if (!values.areaDescription.trim() || values.areaDescription.trim().length < 10) {
      setDescriptionError(
        "Please describe the area's location, condition, problems, and improvement goals (at least 10 characters)."
      );
      hasError = true;
    }

    if (hasError) return;
    onSubmit(values);
  };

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

        {(values.imageDataUrl || values.areaDescription || values.areaLocation) && (
          <button
            type="button"
            onClick={() => {
              handleRemoveImage();
              setValues({
                imageDataUrl: "",
                imageBase64: "",
                mimeType: "",
                fileName: "",
                areaLocation: "",
                areaDescription: "",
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

      <div className="rounded-2xl border border-[#DDD5C7] bg-white p-6 sm:p-10">
        <div className="border-b border-[#ECE6DA] pb-6">
          <p className="text-xs font-medium text-[#2F5A42]">
            Urban Territory Evaluation
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#18221C] sm:text-4xl">
            Upload a site photo and describe the space
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#48544C]">
            UrbanEcoAI inspects your photograph together with your notes to
            identify environmental, lighting, pedestrian, and accessibility
            deficits—and propose sustainable public space improvements.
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
              <p className="font-medium">Analysis failed</p>
              <p className="mt-0.5 text-[#7F1D1D]">{apiError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
          {/* Step 1: Upload a Photo */}
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor="territory-photo-input"
                className="block text-sm font-medium text-[#18221C]"
              >
                01. Upload Territory Photograph{" "}
                <span className="text-[#2F5A42]">*</span>
              </label>
              <span className="text-xs text-[#5E6A62]">JPG, PNG, or WebP</span>
            </div>

            <input
              ref={fileInputRef}
              id="territory-photo-input"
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
                    : "Click to upload or drag and drop a photo"}
                </p>
                <p className="mt-1 max-w-md text-xs text-[#5E6A62]">
                  Streetscapes, residential courtyards, parks, squares, or
                  pedestrian walkways work best.
                </p>
              </div>
            ) : (
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#F7F3EC]">
                <div className="relative bg-[#EFE8DC]">
                  <img
                    src={values.imageDataUrl}
                    alt={
                      values.fileName
                        ? `Uploaded urban territory preview: ${values.fileName}`
                        : "Uploaded urban territory preview"
                    }
                    className="max-h-[420px] w-full object-contain"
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

          {/* Step 2: Describe the Area */}
          <div className="space-y-5 border-t border-[#ECE6DA] pt-7">
            <div>
              <label
                htmlFor="areaLocation"
                className="block text-sm font-medium text-[#18221C]"
              >
                02. Location &amp; Territory Type{" "}
                <span className="font-normal text-[#5E6A62]">(optional)</span>
              </label>
              <input
                id="areaLocation"
                name="areaLocation"
                type="text"
                value={values.areaLocation}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, areaLocation: e.target.value }))
                }
                placeholder="e.g., Residential courtyard in Almaty, downtown pedestrian alley, neighborhood plaza"
                className="mt-2 w-full rounded-xl border border-[#D6CEBE] bg-[#F7F3EC]/60 px-4 py-3 text-sm text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:border-[#1B3B2B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
              />
            </div>

            <div>
              <label
                htmlFor="areaDescription"
                className="block text-sm font-medium text-[#18221C]"
              >
                Describe the Area, Current Problems &amp; Improvement Ideas{" "}
                <span className="text-[#2F5A42]">*</span>
              </label>
              <p className="mt-1 text-xs text-[#5E6A62]">
                Include the type of area, its current condition, main problems
                (e.g., lack of shade, poor night lighting, uneven sidewalks), and
                your preferences for improvement.
              </p>
              <textarea
                id="areaDescription"
                name="areaDescription"
                rows={5}
                required
                value={values.areaDescription}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    areaDescription: e.target.value,
                  }));
                  if (descriptionError) setDescriptionError(null);
                }}
                placeholder="Example: This is a residential courtyard between 5-story apartment blocks. Most of the space is occupied by asphalt with cracked sidewalks, almost no trees or benches, and very dim lighting at night. Residents want shaded seating, safe pedestrian paths accessible for strollers and elderly residents, and eco-friendly greenery..."
                aria-invalid={Boolean(descriptionError)}
                className={`mt-2 w-full rounded-xl border bg-[#F7F3EC]/60 px-4 py-3 text-sm leading-relaxed text-[#18221C] placeholder:text-[#8E938B] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15 ${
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
          </div>

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#ECE6DA] pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#5E6A62]">
              Preliminary AI assessment only · Does not replace engineering review
            </p>
            <button
              type="submit"
              disabled={isProcessingImage}
              className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#1B3B2B] px-8 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#142D20] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
            >
              <span>Analyze Territory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
