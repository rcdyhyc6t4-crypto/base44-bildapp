import { prepareImage } from "@/lib/prepareImage";

// Loads a picture from an upload or a URL and shrinks it to 2048 px.
export async function loadSource(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return await prepareImage(new File([blob], "bild.png", { type: blob.type || "image/png" }));
  } catch {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { key: crypto.randomUUID(), url, width: image.naturalWidth, height: image.naturalHeight };
  }
}

export async function imageSize(dataUrl) {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  return { width: image.naturalWidth, height: image.naturalHeight };
}

export function downloadImage(dataUrl, name = "bearbeitet.png") {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = name;
  link.click();
}

// White area over vulva and the sheet below her, used by "Flüssigkeit nachsetzen".
export function fluidMask(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.56, width * 0.3, height * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.82, width * 0.42, height * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  return canvas.toDataURL("image/png");
}

// Inverse of headMask: everything may change except the head (R68 face protection).
export function protectHeadMask(width, height, { detail = false } = {}) {
  // Block 5: Detailaufnahmen zeigen den Kopf größer und tiefer.
  const [cx, cy, rx, ry] = detail ? [0.5, 0.45, 0.42, 0.42] : [0.5, 0.22, 0.28, 0.26];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.ellipse(width * cx, height * cy, width * rx, height * ry, 0, 0, Math.PI * 2);
  ctx.fill();
  return canvas.toDataURL("image/png");
}

// White ellipse over the head area, used by "Gesicht nachziehen".
export function headMask(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.26, width * 0.24, height * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  return canvas.toDataURL("image/png");
}