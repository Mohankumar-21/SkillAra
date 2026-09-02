const MAX_LOGO_BYTES = 600 * 1024; // ~600KB raw → stays under API JSON limit after base64
const MAX_DIMENSION = 512;

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the image file."));
    img.src = dataUrl;
  });
}

/**
 * Resize/compress logo images so create-tenant payloads stay within the API body limit.
 * SVGs are kept as-is when small enough.
 */
export async function prepareLogoFile(file) {
  if (!file) return null;
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("Logo must be an image file (PNG, JPG, or SVG).");
  }

  if (file.type === "image/svg+xml") {
    if (file.size > MAX_LOGO_BYTES) {
      throw new Error("SVG logo must be under 600KB.");
    }
    const dataUrl = await readFileAsDataUrl(file);
    return {
      name: file.name,
      mimeType: file.type,
      dataUrl,
      preview: dataUrl,
    };
  }

  const originalDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(originalDataUrl);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.85;
  let blob = await canvasToBlob(canvas, "image/jpeg", quality);
  while (blob && blob.size > MAX_LOGO_BYTES && quality > 0.45) {
    quality -= 0.1;
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
  }

  if (!blob || blob.size > MAX_LOGO_BYTES) {
    throw new Error("Logo is too large. Use a smaller image (under ~600KB).");
  }

  const dataUrl = await readFileAsDataUrl(blob);
  return {
    name: file.name.replace(/\.\w+$/, "") + ".jpg",
    mimeType: "image/jpeg",
    dataUrl,
    preview: dataUrl,
  };
}
