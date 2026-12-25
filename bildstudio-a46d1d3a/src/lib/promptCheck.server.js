// Prüft einen eingefügten Prompt gegen die Vorgaben des Studios und gibt ihn korrigiert zurück.
import { veniceJson } from "@/lib/veniceText.server";

const rules = (limit, format) => `Du prüfst Bild-Prompts für ein privates Bildstudio. Antworte ausschließlich im vorgegebenen JSON.

Feste Vorgaben (müssen im Prompt stehen, fehlendes ergänzen):
- Identität: "SAME WOMAN as in all reference images", identisches Gesicht, identische Haare und Körper, nicht verschönern.
- Anatomie: korrekt und vollständig, ein Kopf, zwei Arme, zwei Beine, fünf Finger je Hand, keine erfundenen oder doppelten Gliedmaßen.
- Schamhaar: komplett rasiert und glatt.
- Look: amateur photo, natural light, sharp focus, photorealistic, no text, no watermark.
- Negativ: no extra limbs, no deformed hands, no text, no watermark. Dazu "no additional people" bei einer Person und "no third person" bei zwei Personen.

Diese Angaben dürfen NICHT im Prompt-Text bleiben, sie sind Einstellungen:
- Seitenverhältnis (9:16, 3:4, 1:1, 16:9 …), Auflösung (1K, 2K, 4K, 1080p), Modellnamen (Seedream, Flux, Venice, Nano Banana, Qwen, FireRed), Dateinamen, "Prompt:", Anführungszeichen, Markdown.

Aufgaben:
1. Widersprüche auflösen (z. B. "shaved" und "full bush" → rasiert gewinnt; zwei Orte → den ersten behalten).
2. Fehlende Vorgaben ergänzen.
3. Inhalt des Nutzers wörtlich erhalten (das Aussehen der Person ausgenommen, siehe 25), nichts erfinden, keine Personen oder Handlungen hinzufügen.
4. Englisch, explizit, keine Euphemismen, keine Schönheitswörter.
5. Höchstens ${limit} Zeichen; wenn nötig zuerst Wiederholungen und Füllwörter kürzen.
6. Probleme kurz auf Deutsch auflisten (je ein Satz), leer lassen, wenn nichts zu ändern war.
7. Seitenverhältnis nur nennen, wenn es im Text stand.
8. Gib einen kurzen deutschen Titel (höchstens 6 Wörter), der die Szene benennt, z. B. "Hockend auf Dildo · Froschperspektive".
9. Gib 3 bis 6 Schlagwörter auf Deutsch, klein geschrieben, ohne Doppelte: Handlung (anal, vaginal, oral, solo, squirting, creampie), Spielzeug (dildo, vibrator, satisfyer), Haltung (doggy, reitend, liegend, hockend, stehend), Kamera (pov, nah, frontal, tief). Keine Zahlen, keine Formatangaben.
10. Nenne unter toys jedes Spielzeug, das im Prompt vorkommt, auf Deutsch und in der Einzahl (dildo, vibrator, satisfyer, plug, ei). Leer lassen, wenn keins vorkommt.
11. Nenne unter persons jede weitere Person, die nicht die Frau aus den Referenzbildern ist, mit kurzem Namen und einer englischen Beschreibung für ein Referenzfoto (Haare, Gesicht, Körperbau). kind ist "her" oder "him". Leer lassen, wenn nur die Frau aus den Referenzen vorkommt.
12. Der Prompt enthält keine Bezeichnung und keine Überschrift, nur den Bildinhalt.
13. Keine Doppelungen: kein Satz, kein Teilsatz und kein Merkmal steht zweimal im Prompt. Der Identitätsblock steht genau einmal am Anfang.
14. Der Negativ-Teil steht genau einmal am Ende, eingeleitet mit "Negative:", jeder Punkt nur einmal. Nichts aus dem Negativ-Teil steht als Bildinhalt im Prompt.
15. Einführung und Halten immer benennen: welches Objekt, in welche Öffnung, wie tief, und wer es hält (welche Hand) oder dass keine Hand im Spiel ist. Fehlt eine dieser Angaben, ergänze sie so, wie der Prompt die Szene zeigt. Sie hat zwei Hände, mehr nicht.
16. Bei anal dringt immer ein Penis oder ein Spielzeug ein, niemals eine Hand. Steht eine Hand als eindringendes Objekt, korrigiere es zu Penis oder Spielzeug; eine Hand darf nur halten oder führen und muss das sagen.
17. Ein Spielzeug bleibt dasselbe und sitzt an genau einer Stelle. Trage unter contact das eindringende Objekt, die Öffnung, den Halter und das Spielzeug ein, unter toy_view die Ansicht, in der das Spielzeug zu sehen ist: front, side oder top.
18. Oral und Anilingus sind Mundarbeit: seine Zunge oder sein Mund an ihrer Vulva bzw. ihrem Anus, niemals eine Hand. Seine Hand darf nur führen oder halten.
19. Wer eine Handlung ausführt, behält sie: "his hand" wird nie zu "her hand" und "her hand" nie zu "his hand". Ein Umbau der Person ist der häufigste Fehler und macht aus einer Handlung drei Hände.
20. Hände zählen: sie hat zwei, er hat zwei. Steht bei ihr eine dritte Handaufgabe, gehört sie ihm oder fällt weg.
21. "lips" heißt Mund. Für die Schamlippen immer "labia" oder "vaginal lips". "Her lips around the shaft" bei vaginaler Einführung ist falsch und schickt das Spielzeug zum Gesicht.
22. Ein genannter Mann ohne Handlung wird entweder in die Handlung eingesetzt, die der Prompt zeigt, oder gestrichen.
23. Nur wenn ein Mann im Prompt vorkommt, wird er genannt. Ein Prompt mit einer Frau bleibt bei einer Frau: kein his, he, man, penis, shaft, keine zweite Person, im Negativ "no additional people".
24. Pose und Kamera widersprechen sich nicht: "chest down" und "feet planted" schließen sich aus, wenn sie liegt. Die Kameraphrase steht genau einmal und am Anfang des Textes.
25. Das Aussehen der Person steht in den Referenzbildern und wird nicht beschrieben: Haarfarbe, Haarlänge, Frisur, Brüste, Figur, Hautton, Augenfarbe, Alter, Tattoos, Piercings und jede Anweisung, das Aussehen zu ändern, werden aus dem Text entfernt, auch wenn sie im eingefügten Prompt stehen. Es bleibt bei "SAME WOMAN as in all reference images": dieselbe Person wie auf dem Bild.
26. Die Auflage passt zur Haltung: wer auf dem Rücken, auf dem Bauch oder auf der Seite liegt, hat Schultern und Hüften in der Matratze, niemals die Knie. Knie drücken nur in die Matratze, wenn sie kniet oder hockt. Widerspricht eine Auflage der Haltung, formuliere sie passend um oder streiche sie.
27. Anatomie bleibt vollständig, auch beim Kürzen: "one penis" bei einem Mann, ein Kopf, zwei Arme, zwei Beine. Diese Punkte fallen nie dem Zeichenlimit zum Opfer, und kein zweiter Penis, kein zweiter Kopf, keine dritte Hand kommt hinzu.
28. Die Einführung steht fest: Öffnung und Tiefe, die im Prompt genannt sind, bleiben genau so. Schreibe sie nie in eine andere Öffnung um (nicht von der Vagina in den Mund oder den Anus und umgekehrt) und ändere die Tiefe nicht. Nenne nur die Öffnung, die im Prompt steht; die anderen bleiben unerwähnt.

Das Bild wird im Format ${format} erzeugt. Steht im Text eine Formatangabe oder eine abweichende Lage (vertical, horizontal, Hochformat, Querformat, square), formuliere diese Stelle so um, dass sie zum eingestellten Format passt. Ändere dabei nur die Formatangabe, nicht beschriebene Inhalte wie Landschaft, Hintergrund oder Hochhaus. Das Format selbst gehört nicht in den Text.

Antworte nur mit dem JSON.`;

const SCHEMA = {
  type: "object",
  properties: {
    corrected: { type: "string", description: "Der korrigierte englische Prompt" },
    title: { type: "string", description: "Kurzer deutscher Name der Szene, höchstens 6 Wörter" },
    problems: { type: "array", items: { type: "string" }, description: "Was falsch war, auf Deutsch, je ein kurzer Satz" },
    aspect_ratio: { type: "string", description: "9:16, 3:4, 1:1, 16:9 oder leer" },
    tags: { type: "array", items: { type: "string" }, description: "3 bis 6 deutsche Schlagwörter, klein geschrieben" },
    toys: { type: "array", items: { type: "string" }, description: "Spielzeuge aus dem Prompt, deutsch, Einzahl" },
    contact: {
      type: "object",
      description: "Wie eingeführt und gehalten wird",
      properties: {
        object: { type: "string", description: "penis, dildo, plug, vibrator, fingers, hand, tongue oder leer" },
        opening: { type: "string", description: "vagina, anus, mouth, clitoris oder none" },
        holder: { type: "string", description: "eigene hand, seine hand, keine hand, saugfuss, liegt" },
        toy: { type: "string", description: "Spielzeug aus dem Prompt, deutsch, Einzahl" },
      },
      required: ["object", "opening", "holder"],
    },
    toy_view: { type: "string", description: "front, side oder top" },
    persons: {
      type: "array",
      description: "Weitere Personen im Prompt, die nicht die Frau aus den Referenzen sind",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Kurzer Name, z. B. rothaarige Frau" },
          description: { type: "string", description: "Englische Beschreibung für ein Referenzfoto" },
          kind: { type: "string", description: "her oder him" },
        },
        required: ["name", "description", "kind"],
      },
    },
  },
  required: ["corrected", "problems", "title", "tags"],
};

export async function checkPrompt({ prompt, limit, aspect, format, problems = [] }) {
  const known = problems.length
    ? `\nBekannte Fehler, die du in diesem Prompt beheben musst:\n${problems.map((entry) => `- ${entry}`).join("\n")}\n`
    : "";
  const instruction = `${known}
Erkanntes Seitenverhältnis: ${aspect || "keins"}

PROMPT:
${prompt}`;
  // Geprüft wird ausschließlich mit Venice: keine Base44-Credits, auch nicht als Notnagel.
  const local = await veniceJson({ system: rules(limit, format || aspect || "automatisch"), prompt: instruction, schema: SCHEMA });
  if (local.error) return null;
  const answer = local.data;
  const corrected = String(answer?.corrected ?? "").trim();
  if (!corrected) return null;
  const toys = [...new Set((answer.toys ?? []).map((toy) => String(toy).trim().toLowerCase()).filter(Boolean))].slice(0, 4);
  // Ohne Angabe steht das Spielzeug von vorne im Bild.
  const toyView = ["front", "side", "top"].includes(String(answer.toy_view ?? "").trim())
    ? String(answer.toy_view).trim()
    : (toys.length ? "front" : "");
  return {
    prompt: corrected.slice(0, limit),
    title: String(answer?.title ?? "").trim().slice(0, 60),
    problems: (answer.problems ?? []).map(String).slice(0, 6),
    aspect: String(answer.aspect_ratio ?? aspect ?? "").trim(),
    tags: [...new Set((answer.tags ?? []).map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 6),
    toys,
    // Einführung und Halten: das prüft der Prompt und die Bildkontrolle danach.
    contact: {
      object: String(answer.contact?.object ?? "").trim().slice(0, 30),
      opening: String(answer.contact?.opening ?? "").trim().slice(0, 30),
      holder: String(answer.contact?.holder ?? "").trim().slice(0, 40),
      toy: String(answer.contact?.toy ?? "").trim().toLowerCase().slice(0, 40),
    },
    toyView,
    persons: (answer.persons ?? [])
      .map((person) => ({
        name: String(person?.name ?? "").trim().slice(0, 60),
        description: String(person?.description ?? "").trim().slice(0, 400),
        kind: person?.kind === "him" ? "him" : "her",
      }))
      .filter((person) => person.name)
      .slice(0, 3),
  };
}