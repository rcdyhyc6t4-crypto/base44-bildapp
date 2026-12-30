// Prueft einen fertigen Prompt gegen die bekannten Fehlerbilder
export const pruefePrompt = (prompt, neg, wahl) => {
  const p = String(prompt || "").toLowerCase();
  const n = String(neg || "").toLowerCase();
  const hinweise = [];
  const akt = wahl?.akt;

  if (!prompt) hinweise.push("Prompt ist leer");

  if ((akt === "penis_v" || akt === "penis_a") && wahl?.tiefe > 0) {
    if (!/half|all the way|inside her|inside to the base/.test(p)) hinweise.push("Kein Satz zur Tiefe im Prompt");
    if (!n.includes("shaft lying flat on her belly")) hinweise.push("Negativ gegen Schaft auf dem Bauch fehlt");
  }

  if (akt && (akt.startsWith("fingern") || akt.startsWith("er_fingert"))) {
    if (!p.includes("finger")) hinweise.push("Keine Fingerangabe im Prompt");
    if (!n.includes("no fingers in her mouth")) hinweise.push("Negativ gegen Finger im Mund fehlt");
  }

  if (akt === "neunundsechzig") {
    if (!p.includes("vulva")) hinweise.push("Mundziel fehlt, Gefahr von Küssen");
    if (!n.includes("no second head")) hinweise.push("Negativ gegen zweiten Kopf fehlt");
    if (!n.includes("no kissing mouths")) hinweise.push("Kussverbot fehlt");
  }

  if (akt === "lecken" && !p.includes("vulva")) hinweise.push("Mundziel fehlt");

  if ((akt === "toy_v" || akt === "toy_a") && !wahl?.toy) hinweise.push("Toy nicht gewählt");

  if (!p.includes("one woman and one man")) hinweise.push("Personenzahl nicht genannt");
  if (!n.includes("no second man")) hinweise.push("Negativ gegen zweiten Mann fehlt");

  if (wahl?.haltung && wahl?.cam) {
    const nah = wahl.cam === "ich_nah";
    if (!nah && !p.includes("face:")) hinweise.push("Gesichtslage nicht genannt");
  }

  if (prompt.length > 900) hinweise.push("Prompt nahe der Grenze");
  if (neg.length > 520) hinweise.push("Negativ nahe der Grenze");

  return hinweise;
};

export default pruefePrompt;