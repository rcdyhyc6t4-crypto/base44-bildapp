const MAX_EDGE = 2048;

// Shrinks a picked photo in the browser (also turns iPhone formats into JPEG) and returns a data URL.
export async function prepareImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(img, 0, 0, width, height);
    let dataUrl = file.type === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.92);
    if (dataUrl.length > 6_000_000) dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    return { key: crypto.randomUUID(), dataUrl, url: dataUrl, width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}
