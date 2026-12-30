// Feldnamen-Auflösung für ImageAsset und IdentitySet.
// Nichts wird geraten: Kandidatenliste, dann verschachtelte Knoten,
// dann Diagnose der echten Schlüssel im UI.

const CDN = (import.meta.env?.VITE_ASSET_BASE || "").replace(/\/$/, "");

export const BILD_FELDER = [
  "file_url",
  "fileUrl",
  "url",
  "image_url",
  "imageUrl",
  "src",
  "data_url",
  "dataUrl",
  "public_url",
  "publicUrl",
  "signed_url",
  "signedUrl",
  "download_url",
  "downloadUrl",
  "asset_url",
  "assetUrl",
  "thumbnail_url",
  "thumbnailUrl",
  "thumb_url",
  "path",
  "file_path",
  "storage_path",
  "key",
];

export const BILD_KNOTEN = [
  "file",
  "image",
  "asset",
  "original",
  "full",
  "large",
  "medium",
  "small",
  "thumbnail",
  "thumb",
  "urls",
  "variants",
  "data",
  "meta",
];

export const NAME_FELDER = [
  "name",
  "titel",
  "title",
  "label",
  "bezeichnung",
  "kurzname",
  "anzeigename",
  "display_name",
  "displayName",
  "person",
  "figur",
];

export const TEXT_FELDER = [
  "beschreibung",
  "description",
  "text",
  "prompt",
  "inhalt",
  "content",
  "notiz",
  "notes",
  "body",
  "koerper",
  "gesicht",
  "face",
];

function istUrl(w) {
  return (
    typeof w === "string" &&
    (/^https?:\/\//i.test(w) || /^data:image\//i.test(w) || /^blob:/i.test(w))
  );
}

function vollstaendig(w) {
  if (istUrl(w)) return w;
  if (typeof w === "string" && w && !/^[a-z]+:\/\//i.test(w)) {
    if (CDN) return `${CDN}/${w.replace(/^\//, "")}`;
    return w.startsWith("/") ? w : null;
  }
  return null;
}

function sucheBild(wert, tiefe, gesehen) {
  if (!wert || tiefe > 4) return null;
  if (typeof wert === "string") return vollstaendig(wert);
  if (typeof wert !== "object") return null;
  if (gesehen.has(wert)) return null;
  gesehen.add(wert);

  for (const feld of BILD_FELDER) {
    const treffer = vollstaendig(wert[feld]);
    if (treffer) return treffer;
  }
  for (const knoten of BILD_KNOTEN) {
    if (wert[knoten]) {
      const treffer = sucheBild(wert[knoten], tiefe + 1, gesehen);
      if (treffer) return treffer;
    }
  }
  for (const schluessel of Object.keys(wert)) {
    const kind = wert[schluessel];
    if (kind && typeof kind === "object") {
      const treffer = sucheBild(kind, tiefe + 1, gesehen);
      if (treffer) return treffer;
    }
  }
  return null;
}

export function bildWert(datensatz) {
  return sucheBild(datensatz, 0, new Set());
}

function ersterString(datensatz, felder) {
  if (!datensatz || typeof datensatz !== "object") return "";
  for (const feld of felder) {
    const wert = datensatz[feld];
    if (typeof wert === "string" && wert.trim()) return wert.trim();
  }
  return "";
}

export function textWert(datensatz, ersatz = "") {
  const direkt = ersterString(datensatz, TEXT_FELDER);
  if (direkt) return direkt;
  for (const knoten of BILD_KNOTEN) {
    const kind = datensatz?.[knoten];
    if (kind && typeof kind === "object") {
      const tief = ersterString(kind, TEXT_FELDER);
      if (tief) return tief;
    }
  }
  return ersatz;
}

export function nameWert(datensatz) {
  const direkt = ersterString(datensatz, NAME_FELDER);
  if (direkt) return direkt;

  const text = textWert(datensatz);
  if (text) {
    const ersteZeile = text.split(/\r?\n/)[0].trim();
    if (ersteZeile) {
      return ersteZeile.length > 34 ? `${ersteZeile.slice(0, 34)}…` : ersteZeile;
    }
  }

  const kennung = String(datensatz?.id || "").slice(0, 6);
  return kennung ? `Person ${kennung}` : "Ohne Namen";
}

export function initialen(datensatz) {
  const name = nameWert(datensatz);
  const teile = name.split(/\s+/).filter(Boolean);
  if (!teile.length) return "?";
  if (teile.length === 1) return teile[0].slice(0, 2).toUpperCase();
  return (teile[0][0] + teile[1][0]).toUpperCase();
}

export function feldDiagnose(datensatz) {
  if (!datensatz || typeof datensatz !== "object") {
    return { schluessel: [], bild: null, text: null, name: null, gefunden: null };
  }
  const schluessel = Object.keys(datensatz);
  return {
    schluessel,
    bild: BILD_FELDER.find((f) => typeof datensatz[f] === "string" && datensatz[f]) || null,
    text: TEXT_FELDER.find((f) => typeof datensatz[f] === "string" && datensatz[f]) || null,
    name: NAME_FELDER.find((f) => typeof datensatz[f] === "string" && datensatz[f]) || null,
    gefunden: bildWert(datensatz) ? "Bild aufgelöst" : "kein Bildfeld erkannt",
  };
}
