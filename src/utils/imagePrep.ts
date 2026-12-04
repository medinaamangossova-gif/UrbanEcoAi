const MAX_DIMENSION = 1600;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export type SupportedAspectRatio = "1:1" | "4:3" | "3:4" | "16:9" | "9:16";

export interface PreparedImageResult {
  imageDataUrl: string;
  imageBase64: string;
  mimeType: string;
  dimensionsLabel: string;
  aspectRatio: SupportedAspectRatio;
}

function getClosestAspectRatio(width: number, height: number): SupportedAspectRatio {
  const ratio = width / Math.max(1, height);
  const candidates: { label: SupportedAspectRatio; value: number }[] = [
    { label: "1:1", value: 1 },
    { label: "4:3", value: 4 / 3 },
    { label: "3:4", value: 3 / 4 },
    { label: "16:9", value: 16 / 9 },
    { label: "9:16", value: 9 / 16 },
  ];

  let best = candidates[1];
  let smallestDiff = Infinity;
  for (const candidate of candidates) {
    const diff = Math.abs(ratio - candidate.value);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      best = candidate;
    }
  }
  return best.label;
}

export async function prepareImageFile(file: File): Promise<PreparedImageResult> {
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
  const aspectRatio = getClosestAspectRatio(origW, origH);

  // Compress/resize on canvas if larger than MAX_DIMENSION or >1.4MB to stay well within Vercel 4.5MB payload limit
  const needsResize =
    origW > MAX_DIMENSION || origH > MAX_DIMENSION || file.size > 1_400_000;

  if (!needsResize && ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    const base64 = rawDataUrl.split(",")[1] ?? "";
    return {
      imageDataUrl: rawDataUrl,
      imageBase64: base64,
      mimeType: file.type === "image/jpg" ? "image/jpeg" : file.type,
      dimensionsLabel: `${origW} × ${origH} px`,
      aspectRatio,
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
      aspectRatio,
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
    aspectRatio,
  };
}
