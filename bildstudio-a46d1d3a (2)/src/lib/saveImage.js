import { signedUrl } from "@/lib/signedUrl";

// iPhone/Android: opens the share sheet ("Bild sichern"). Computer: downloads the file.
export async function saveImage(image) {
  const url = await signedUrl(image.file_uri);
  try {
    const blob = await (await fetch(url)).blob();
    const name = `bildstudio-${image.id}.${image.media_type === "image/png" ? "png" : "jpg"}`;
    const file = new File([blob], name, { type: image.media_type || blob.type });
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  } catch (error) {
    if (error.name !== "AbortError") window.location.assign(url);
  }
}
