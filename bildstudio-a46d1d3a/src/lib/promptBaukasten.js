// src/lib/promptBaukasten.js
// Bausteine für den Prompt-Baukasten. Alles, was sich ausschließt,
// steht in den Achsen: eine Pose erlaubt nur bestimmte Kameraachsen,
// eine Aktion mit belegten Händen nimmt POV und Draufsicht heraus.

export const NEGREF = "duplicate head, two faces, second head, hair across the face, studio light, softbox, portrait crop, changed face, swapped people";

export const QUELLEN = [
  { id: "pov", label: "POV" },
  { id: "third", label: "Ein Dritter" },
];

export const ART_ORDER = ["vag", "anal", "oral"];

export const CAMS = [
  { id: "hand_flash", quelle: "pov", axis: "pov", label: "Handy einhändig, Blitz", en: "POV smartphone photo, one-handed, held slightly crooked, harsh direct on-camera flash, dark room, overexposed foreground falling off to black." },
  { id: "hand_tilt", quelle: "pov", axis: "pov", label: "Handy schief, Mischlicht", en: "Amateur phone snapshot, POV from above, camera tilted 8°, part of his thumb at the frame edge. Mixed light: ceiling lamp plus the glow of the phone screen." },
  { id: "video_still", quelle: "pov", axis: "pov", label: "Videostandbild", en: "Frame grab from a shaky handheld phone video, POV, slight motion blur, low bitrate artifacts." },
  { id: "top_down", quelle: "pov", axis: "top", label: "Direkt von oben", en: "Amateur phone photo, camera directly above the contact point, 90° down, his hips at the top edge of the frame." },
  { id: "nightstand", quelle: "third", axis: "third", label: "Nachttisch, Timer", en: "Amateur phone photo taken with the phone propped on a nightstand and a timer, slightly low angle, tilted horizon, blurred foreground, both bodies fully in frame." },
  { id: "third_side", quelle: "third", axis: "third", label: "Dritter, seitlich tief", en: "Amateur phone photo from a low side angle, taken by a third person standing at the bed edge, both bodies in profile, slight motion blur." },
  { id: "third_front", quelle: "third", axis: "third", label: "Dritter, vor ihm", en: "Amateur phone photo from the front, taken by a third person standing behind him, her face and the junction both in frame, harsh flash." },
  { id: "macro", quelle: "any", axis: "macro", label: "Makro, ohne Körper", en: "Macro detail photograph, no faces, no torso, the frame filled entirely by the two bodies." },
];

export const REFS = [
  { id: "none", label: "ohne Referenz", en: "" },
  { id: "both", label: "Frau @Image1, Mann @Image2", en: "References: @Image1 = the woman, @Image2 = the man. Faces, hair, skin tone, bodies exactly, unchanged." },
  { id: "her", label: "nur Frau @Image1", en: "References: @Image1 = the woman. Face and body exactly, unchanged. The reference sets only face and body — not lighting, not framing, not camera angle." },
  { id: "body", label: "nur Körper @Image2", en: "References: @Image2 = his torso, skin tone and build exactly, unchanged.", bodyOnly: true },
];

export const FOCUS = [
  { id: "junction", label: "Kontaktstelle scharf", en: "Sharpest area is the junction, everything else soft." },
  { id: "face_soft", label: "Gesicht unscharf", en: "Junction sharpest, her face softly out of focus.", needsFace: true },
  { id: "macro_sharp", label: "Makro-Schärfe", en: "Shallow depth of field, 100mm macro, sharp only on the contact zone, soft falloff." },
];

export const LOOKS = [
  { id: "flash", label: "Blitz, Nacht", en: "Harsh flash, black falloff, noise in the shadows, JPEG look, no color grading." },
  { id: "flat", label: "Mischlicht, flach", en: "Flat contrast, HDR, faint motion blur at the edges." },
  { id: "warm", label: "Warmes Deckenlicht", en: "Warm ceiling lamp, grainy shadows, straight-out-of-camera." },
  { id: "morning", label: "Morgenlicht", en: "Morning light through thin curtains, washed-out exposure, natural noise." },
  { id: "dim", label: "Gedämpft, dunkel", en: "Single warm lamp from above, deep shadows, dark edges." },
];

const VAGTAIL = " Wet and slick along the whole contact line, thin whitish film, contact shadow where the two bodies touch — no gap, no air, no visible shaft section between them.";
const ANAHEAD = "Anatomically correct anal insertion: the shaft enters her from behind at a slight downward angle, her anus stretched around it and drawn inward, the rim taut and slightly pale, the surrounding skin pulled smooth, soft compression where his hips meet her ass.";
const ANATAIL = " Slick with lube, shining along the stretched ring, contact shadow where the bodies meet — no gap, no air, no visible shaft section between them.";
const ORAHEAD = "Anatomically correct oral: the shaft lies over the flat of her tongue, her lips stretched and sealed flat around it, teeth covered, cheeks slightly hollow, jaw open wide.";
const ORATAIL = " Wet with saliva, thin strands at the corner of her mouth, contact shadow where the lips meet the shaft — no gap, no air, no visible skin between lips and shaft.";

const D = {
  half: { id: "half", label: "mindestens halb", en: "at least half buried, {L}, the glans past the entrance, not resting on top." },
  deep: { id: "deep", label: "komplett, Anschlag", en: "buried to the base, {L}, pubic bone flush, bottomed out." },
  tip: { id: "tip", label: "nur die Eichel", en: "only the tip inside, {L}, the glans still outside." },
};

const DA = {
  half: { id: "half", label: "mindestens halb", en: "at least half buried, {L}, the glans past the ring." },
  deep: { id: "deep", label: "komplett, Anschlag", en: "buried to the base, {L}, hips flush, bottomed out." },
  tip: { id: "tip", label: "nur die Eichel", en: "only the glans inside, {L}, the ring stretched around the tip." },
};

const DO = {
  tip: { id: "tip", label: "Eichel im Mund", en: "only the glans inside her mouth, {L}, lips just behind the corona." },
  half: { id: "half", label: "halb im Mund", en: "at least half the shaft inside her mouth, {L}, lips sealed at the middle of the shaft." },
  deep: { id: "deep", label: "tief, Anschlag", en: "in to the root, {L}, nose against his pubic bone." },
};

const A = (label, en, hands = false) => ({ label, en, hands });
const P = (label, en, anchor, axes) => ({ label, en, anchor, axes });

export const ART = {
  vag: {
    label: "Vaginal",
    neg: "cock floating in front of the vulva, tip only touching, shaft lying on top, penis rendered as a separate object, gap between bodies, labia drawn as two symmetric wings, penetration shown as a hole in a flat surface, glans fully visible outside, foreskin bunched over the glans, dry matte contact point, pubic hair drawn across the junction, hair merging into the shaft, kinked or bent shaft, hand covering the junction, toy-like anatomy, cartoon, limp shaft, static pose",
    anat: {
      half: "Anatomically correct insertion: his shaft enters at a shallow upward angle toward her lower back and disappears behind her labia. The labia majora are pushed aside, the labia minora wrap around the shaft, stretched and slightly drawn inward. The glans is hidden behind the labia; the vulva is stretched taut around the shaft, skin pulled smooth, a soft compressed depression where her body meets his." + VAGTAIL,
      deep: "Anatomically correct insertion: his shaft enters at a shallow upward angle toward her lower back and disappears behind her labia. The labia majora are pushed aside, the labia minora wrapped around the shaft, her vulva stretched wide, skin pulled taut, his pubic bone flat against her." + VAGTAIL,
      tip: "Anatomically correct insertion: only the tip inside her. The labia majora pushed aside, the labia minora pulled tight around the glans, the opening stretched, the glans still visible outside, the shaft not resting on top. Wet and slick along the opening, contact shadow — no gap, no air.",
    },
    depths: [D.half, D.deep, D.tip],
    poses: [
      P("Rückenlage, Sohlen Bettkante", "She lies on her back beneath him, both soles flat on the bed edge, knees pulled back toward her chest, legs wide, flushed chest, sweat on her breasts.", "his pubic bone pressed against her vulva", ["pov", "top", "third"]),
      P("Bäuchlings über Bettkante", "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging, sweat along her spine.", "her ass pressed flush against his hips", ["pov", "third"]),
      P("Seitlage, Bein angewinkelt", "Both lie on their sides, he behind her, her top leg pulled forward, damp hair on her neck.", "her hips pressed back against him", ["pov", "third"]),
      P("Sie sitzt auf der Bettkante", "She sits on the bed edge, leaning back on both hands, chest open, legs spread wide, soles on the floor, head tipped back.", "his pubic bone against her vulva", ["pov", "top", "third"]),
      P("Bein über seiner Schulter", "She lies on her back, one leg hooked over his shoulder, the other spread wide, hips rolled open, mouth open.", "her hips rolled open, no space between the bodies", ["pov", "top", "third"]),
      P("Beide Beine über den Schultern", "She lies folded double, both legs over his shoulders, ankles crossed behind his neck, hips rolled up off the mattress, eyes shut tight.", "his hips flush against her, folded deep", ["pov", "top", "third"]),
      P("Auf allen Vieren", "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart.", "her ass flush against his hips", ["pov", "third"]),
      P("Auf allen Vieren, aufrecht", "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", "her hips pulled back onto him", ["pov", "third"]),
      P("Prone bone", "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", "her ass flush against his hips, his chest on her", ["pov", "top", "third"]),
      P("Oberkörper auf dem Bett, sie kniet", "She kneels on the floor, chest and forearms flat on the mattress, back low and arched, face in the duvet.", "her hips against his, back arched low", ["pov", "third"]),
      P("An der Wand, ein Bein hoch", "She stands against the wall, one leg lifted and held up at his hip, the other on tiptoe, head back against the plaster.", "her hips pulled onto him", ["pov", "third"]),
      P("Am Bettrand, Kopf über der Kante", "She lies at the very edge of the bed, head and shoulders hanging over the side, hair falling, throat stretched, legs up.", "her hips at the edge, his pubic bone against her", ["pov", "top", "third"]),
      P("Sie reitet, Rücken zu ihm", "She sits on him facing away, leaning back with her hands on his thighs, spine curved, head rolled back onto his shoulder.", "she sinks down onto him, flush", ["pov", "third"]),
      P("Sie reitet, vorgebeugt", "She rides him facing away, chest low over his legs, hips up, hands braced on his knees, hair hanging down.", "she is seated flush, his hips against her ass", ["pov", "third"]),
      P("Beide stehend", "Both stand, she bent forward with her forearms on a dresser, legs apart, he behind her, sweat on her lower back.", "her ass pressed flush against his hips", ["pov", "third"]),
      P("Becken auf einem Kissen", "She lies on her back with a pillow under her hips, tilted up, legs wide and pulled back, stomach taut.", "hips tilted up, his pubic bone against her vulva", ["pov", "top", "third"]),
      P("Sie liegt, Beine gespreizt gehalten", "She lies on her back, both thighs held open wide by his hands, feet off the bed, back arched.", "his hips pressed in, no space left", ["third"]),
    ],
    actions: [
      A("keine", ""),
      A("hart und schnell", "He thrusts hard and fast, her body jolting with each push, hips a blur."),
      A("langsam und tief", "Slow, deep strokes, sinking in fully before drawing back."),
      A("bis zum Anschlag", "He bottoms out and stays, pubic bone flat against her, no shaft visible at all."),
      A("zurückgezogen bis zur Eichel", "He has pulled back to the tip, only the glans still inside her."),
      A("Haare gehalten", "His fist twisted in her hair, head pulled back, throat stretched.", true),
      A("Hand an der Kehle", "His hand flat on her throat, light pressure, chin lifted.", true),
      A("Hände auf den Rücken", "Both her wrists pinned at the small of her back.", true),
      A("er hält ihre Hüften", "Both his hands clamped on her hips, holding her in place.", true),
      A("sie drückt dagegen", "She pushes her hips back against him, meeting every thrust."),
      A("Beine gehalten", "He holds both her thighs open, spread wide, feet off the bed.", true),
      A("sie spielt sich selbst", "Her own hand between her legs, fingers working, wrist bent."),
      A("Gewicht auf ihr", "His chest lowered onto her back, weight pressing her into the mattress.", true),
      A("Handabdruck", "A red handprint on her ass cheek, skin still flushed."),
      A("zitternd, außer Atem", "Her thighs trembling, breath ragged, sweat running at the temple."),
    ],
  },
  anal: {
    label: "Anal",
    neg: "cock floating behind her, tip only touching, shaft lying on her back, anus drawn as a small dot, anus closed around nothing, dry ring, gap between bodies, penis rendered as a separate object, glans fully visible outside, kinked or bent shaft, hand covering the junction, toy-like anatomy, cartoon, limp shaft, static pose",
    anat: {
      half: ANAHEAD + " The glans is hidden inside, only the rear half of the shaft visible outside her." + ANATAIL,
      deep: ANAHEAD + " He is buried to the base, the ring stretched wide and pale, his hips flush against her." + ANATAIL,
      tip: "Anatomically correct anal insertion: only the glans inside her, her anus stretched around the tip, the rim pale and taut, the shaft outside, not resting on top. Slick with lube, contact shadow — no gap, no air.",
    },
    depths: [DA.half, DA.deep, DA.tip],
    poses: [
      P("Auf allen Vieren", "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart, lube shining.", "her ass flush against his hips", ["pov", "third"]),
      P("Auf allen Vieren, aufrecht", "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", "her hips pulled back onto him", ["pov", "third"]),
      P("Prone bone", "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", "her ass flush against his hips, his chest on her", ["pov", "top", "third"]),
      P("Seitlage, Bein angewinkelt", "Both lie on their sides, he behind her, her top leg pulled forward and up, damp hair on her neck.", "her hips pressed back against him", ["pov", "third"]),
      P("Bäuchlings über Bettkante", "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging.", "her ass pressed flush against his hips", ["pov", "third"]),
      P("Beide stehend", "Both stand, she bent forward with her forearms on a dresser, legs apart, he behind her, sweat on her lower back.", "her ass pressed flush against his hips", ["pov", "third"]),
      P("Becken auf einem Kissen", "She lies on her back with a pillow under her hips, tilted up, legs pulled back, stomach taut, one hand on his chest.", "hips tilted up, his hips against her ass", ["pov", "top", "third"]),
      P("Beine über seinen Schultern", "She lies folded double, both legs over his shoulders, hips rolled up, eyes shut tight.", "his hips flush against her, folded deep", ["pov", "top", "third"]),
      P("Sie reitet, Rücken zu ihm", "She sits on him facing away, leaning back with her hands on his thighs, spine curved, head rolled back.", "she sinks down onto him, flush", ["pov", "third"]),
      P("Am Bettrand, Kopf über der Kante", "She lies at the very edge of the bed, head and shoulders hanging over the side, hair falling, legs up.", "her hips at the edge, his hips against her", ["pov", "top", "third"]),
    ],
    actions: [
      A("keine", ""),
      A("hart und schnell", "He thrusts hard and fast, her body jolting with each push, hips a blur."),
      A("langsam und tief", "Slow, deep strokes, sinking in fully before drawing back."),
      A("bis zum Anschlag", "He bottoms out and stays, hips flat against her, no shaft visible at all."),
      A("zurückgezogen bis zur Eichel", "He has pulled back to the glans, only the tip still inside her."),
      A("Haare gehalten", "His fist twisted in her hair, head pulled back, throat stretched.", true),
      A("Hände auf den Rücken", "Both her wrists pinned at the small of her back.", true),
      A("er hält ihre Hüften", "Both his hands clamped on her hips, holding her in place.", true),
      A("er zieht sie auf sich", "He pulls her hips back onto him with both hands.", true),
      A("sie drückt dagegen", "She pushes her hips back against him, meeting every thrust."),
      A("sie spielt sich selbst", "Her own hand between her legs, fingers working, wrist bent."),
      A("Gewicht auf ihr", "His chest lowered onto her back, weight pressing her into the mattress.", true),
      A("Handabdruck", "A red handprint on her ass cheek, skin still flushed."),
      A("Lube läuft", "Lube running down, shining on her inner thigh."),
      A("zitternd, außer Atem", "Her thighs trembling, breath ragged, sweat running at the temple."),
    ],
  },
  oral: {
    label: "Oral",
    neg: "mouth closed, mouth not touching the shaft, cock floating in front of the lips, tip only at the lips, teeth bared over the shaft, tongue covering the shaft, gap between lips and shaft, shaft lying on the chin, loose lips, glans fully visible outside, hand covering the mouth, toy-like anatomy, cartoon, limp shaft, static pose",
    anat: {
      half: ORAHEAD + " Half the shaft is inside her mouth, her lips sealed tight at the middle of the shaft." + ORATAIL,
      deep: ORAHEAD + " The shaft is in to the root, her lips at the base, nose pressed to his pubic bone, throat stretched." + ORATAIL,
      tip: "Anatomically correct oral: only the glans inside her mouth, her lips just behind the corona, stretched and sealed around it, teeth covered, tongue under the glans, the shaft outside, not resting on top. Wet with saliva, contact shadow — no gap, no air.",
    },
    depths: [DO.tip, DO.half, DO.deep],
    poses: [
      P("Sie kniet vor ihm, er steht", "She kneels in front of him, back straight, head tipped up, hands on his thighs, eyes up at him.", "her lips sealed around the shaft", ["pov", "top", "third"]),
      P("Sie kniet zwischen seinen Beinen, er sitzt", "He sits on the bed edge, she kneels between his knees, hands on his thighs, head lowered.", "her lips sealed around the shaft", ["pov", "top", "third"]),
      P("Sie liegt am Bettrand, Kopf über der Kante", "She lies on her back at the bed edge, head and shoulders over the side, throat stretched, hair falling, his hands at her jaw.", "her lips sealed around the shaft", ["pov", "top", "third"]),
      P("Sie kniet auf dem Bett, er kniet über ihr", "She kneels upright on the mattress, he kneels over her chest, one hand at the back of her head.", "her lips sealed around the shaft", ["pov", "top", "third"]),
      P("Sie liegt auf dem Rücken, er über ihrem Kopf", "She lies on her back, head tipped back over the pillow, mouth open, his hips above her face, hands braced beside her head.", "her lips sealed around the shaft", ["pov", "top", "third"]),
      P("Sie sitzt auf der Bettkante, er steht", "She sits on the bed edge, leaning slightly forward, hands on his hips, chin up.", "her lips sealed around the shaft", ["pov", "top", "third"]),
    ],
    actions: [
      A("keine", ""),
      A("langsam", "Slow, steady rhythm, head moving in small strokes."),
      A("schnell", "Fast, short strokes, hand pumping in time with her mouth."),
      A("tief bis zum Anschlag", "She takes him to the root, nose against his pubic bone, throat working."),
      A("zurück bis zur Eichel", "She pulls back to the glans, lips just behind the corona."),
      A("Hand am Schaft", "Her hand wrapped around the shaft, moving with her mouth."),
      A("Zunge am Schaft", "Her tongue flat along the underside of the shaft."),
      A("saugt", "Her cheeks hollowed, pulling, a soft wet sound."),
      A("Blick nach oben", "Her eyes up at him the whole time, brows drawn."),
      A("Speichel läuft", "Saliva running from the corner of her mouth down her chin."),
      A("er hält ihren Kopf", "Both his hands at the sides of her head, holding her steady.", true),
      A("er stößt in den Mund", "He thrusts into her mouth, her jaw loose, eyes watering."),
      A("Hand am Sack", "Her free hand cupping and working him below."),
      A("Wimperntusche verschmiert", "Mascara smeared under her eyes, a tear track on her cheek."),
    ],
  },
};

export const LEER = { art: "vag", quelle: "pov", cam: "hand_flash", ref: "none", pose: 0, action: 0, depth: 0, focus: "junction", look: "flash", extra: "" };

// Was geht noch, was fliegt raus. Alles, was nicht in den Listen steht, ist nicht wählbar.
export function plan(state) {
  const artId = ART[state.art] ? state.art : "vag";
  const art = ART[artId];
  const poseIdx = art.poses[state.pose] ? state.pose : 0;
  const pose = art.poses[poseIdx];
  const actIdx = art.actions[state.action] ? state.action : 0;
  const action = art.actions[actIdx];

  const axes = new Set(pose.axes);
  if (action.hands) {
    axes.delete("pov");
    axes.delete("top");
  }
  const camOk = (cam) => cam.axis === "macro" || axes.has(cam.axis);

  const quellen = QUELLEN.filter((q) => CAMS.some((cam) => cam.quelle === q.id && camOk(cam)));
  const quelle = quellen.some((q) => q.id === state.quelle) ? state.quelle : quellen[0].id;

  const cams = CAMS.filter((cam) => (cam.quelle === quelle || cam.quelle === "any") && camOk(cam));
  const cam = cams.find((entry) => entry.id === state.cam) ?? cams[0];

  const refs = REFS.filter((ref) => !(ref.bodyOnly && cam.axis === "macro"));
  const ref = refs.find((entry) => entry.id === state.ref) ?? refs[0];

  const focusList = FOCUS.filter((entry) => !(entry.needsFace && cam.axis === "macro"));
  const focus = focusList.find((entry) => entry.id === state.focus) ?? focusList[0];

  const depth = art.depths[state.depth] ? state.depth : 0;
  const look = LOOKS.find((entry) => entry.id === state.look) ?? LOOKS[0];

  return {
    art, artId, pose, poseIdx, action, actIdx, quellen, quelle, cams, cam, refs, ref,
    focusList, focus, depths: art.depths, depth, looks: LOOKS, look,
    extra: state.extra ?? "",
  };
}

export function buildPrompt(p) {
  const parts = ["A man and a woman."];
  parts.push(p.cam.en);
  if (p.ref.en) parts.push(p.ref.en);
  parts.push([p.pose.en, p.action.en, p.extra].filter(Boolean).join(" "));
  parts.push("Insertion depth: " + p.depths[p.depth].en.replace("{L}", p.pose.anchor) + ".");
  parts.push(p.art.anat[p.depths[p.depth].id]);
  parts.push(p.focus.en);
  parts.push(p.look.en);
  return parts.join("\n\n");
}

export function buildNegative(p) {
  return p.art.neg + ", " + NEGREF;
}
