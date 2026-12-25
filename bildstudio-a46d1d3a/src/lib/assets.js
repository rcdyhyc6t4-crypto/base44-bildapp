import { base44 } from "@/api/base44Client";
import { prepareImage } from "@/lib/prepareImage";

const PROMPT_KEY = "bildstudio:prompt";

const dataUrlToFile = (dataUrl, name) => {
  const [meta, base64] = dataUrl.split(",");
  const type = meta.slice(meta.indexOf(":") + 1, meta.indexOf(";")) || "image/png";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], name, { type });
};

// 400 px thumbnail as a JPEG data URL.
const thumbnailOf = (dataUrl) => new Promise((resolve) => {
  const image = new Image();
  image.onload = () => {
    const scale = Math.min(1, 400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL("image/jpeg", 0.82));
  };
  image.onerror = () => resolve(null);
  image.src = dataUrl;
});

// SHA-256 of the picture bytes, so the same picture can be recognized again.
const hashOf = async (dataUrl) => {
  try {
    const bytes = dataUrlToFile(dataUrl, "hash.png").arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", await bytes);
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
};

// Stores a picture privately and records it as an ImageAsset.
export async function uploadAsset({ dataUrl, width, height, kind, extra = {} }) {
  const main = await base44.integrations.Core.UploadPrivateFile({ file: dataUrlToFile(dataUrl, `bild-${Date.now()}.png`) });
  const thumbData = await thumbnailOf(dataUrl);
  const thumb = thumbData
    ? await base44.integrations.Core.UploadPrivateFile({ file: dataUrlToFile(thumbData, `thumb-${Date.now()}.jpg`) })
    : null;
  const asset = await base44.entities.ImageAsset.create({
    file_url: main.file_uri,
    thumbnail_url: thumb?.file_uri ?? main.file_uri,
    width, height, kind, hash: await hashOf(dataUrl), ...extra, created_at: new Date().toISOString(),
  });
  return { ...asset, dataUrl, preview: dataUrl, thumbnail: thumbData ?? dataUrl };
}

// Picked file: shrink to 2048 px, upload, record the asset.
export async function uploadFile(file, kind = "upload") {
  const source = await prepareImage(file);
  const asset = await uploadAsset({ dataUrl: source.dataUrl, width: source.width, height: source.height, kind });
  return { ...asset, preview: source.dataUrl };
}

// Saved asset in the shape the editor works with.
export async function assetForEditor(asset) {
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 3600 });
  const blob = await (await fetch(signed_url)).blob();
  const source = await prepareImage(new File([blob], "bild.png", { type: blob.type || "image/png" }));
  return { id: asset.id, kind: asset.kind ?? "upload", hash: asset.hash ?? "", preview: source.dataUrl, dataUrl: source.dataUrl, width: source.width, height: source.height };
}

// Hands a prompt over to the editor page.
export const stashPrompt = (payload) => {
  try {
    sessionStorage.setItem(PROMPT_KEY, JSON.stringify(payload));
  } catch {
    // storage can be blocked; the editor simply opens without the text
  }
};

export const takePrompt = () => {
  try {
    const raw = sessionStorage.getItem(PROMPT_KEY);
    sessionStorage.removeItem(PROMPT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};