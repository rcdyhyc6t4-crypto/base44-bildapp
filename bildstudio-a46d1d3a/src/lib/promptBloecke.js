// src/lib/promptBloecke.js
// Daten des Baukastens: Spielarten, Werkzeuge, Anatomie, Tiefen, Negativ, Posen, Handlungen.
//
// Drei Schichten, strikt getrennt:
//   1. Geometrie — steht hier, kamerfrei. Gilt aus jedem Winkel.
//   2. Blickwinkel — steht an der Kamera in promptBaukasten.js.
//   3. Länge — als Maß in Handbreiten, ebenfalls in der Geometrie.
//
// Jedes Werkzeug verankert seine Wurzel an dem Körper, der tatsächlich dahinter sitzt:
// Penis an seiner Schambeingegend, Dildo an ihrer Hand, Finger an seiner Handfläche,
// Zunge an seinem Mund. Ohne Anker schwebt das Objekt vor der Vulva.
//
// Pose: id, gruppe (Stellung für Sortierung und Negativ), text, contact, axes, neg.
// Aktion: id, label, text, hands, braucht; optional werkzeuge, stellungen, cam.
// braucht: "beide" heißt, die Handlung setzt seinen Körper voraus und fällt bei „nur sie" weg.
// {L} in den Tiefentexten wird durch contact der gewählten Pose ersetzt.

export const ART_ORDER = ["vag", "anal", "oral", "solo", "handjob", "fingering", "brust", "schenkel"];

// Feste Reihenfolge der Stellungen im Auswahlfeld und in der Übersicht.
export const STELLUNGEN = [
  "Rückenlage",
  "Seitlage",
  "Bäuchlings",
  "Kniend",
  "Sitzend",
  "Reitend",
  "Stehend",
  "Vornüber",
];

// --- Tiefenstufen je Werkzeug. Eigene Beschriftungen, damit Penis und Dildo sich unterscheiden.
const D_PENIS = [
  ["nur die Eichel", "tip", "only the glans inside, {L}, the rest of the shaft outside at a shallow angle"],
  ["halb", "half", "halfway in, {L}, the rear half of the shaft still outside, no more than a hand's width visible"],
  ["komplett, Anschlag", "deep", "buried to the base, {L}, the base flat against her, no shaft section visible"],
];

const D_DILDO = [
  ["nur die Spitze", "tip", "only the tip of the dildo inside, {L}, the shaft outside at a shallow angle"],
  ["halb", "half", "halfway in, {L}, the rear half of the dildo still outside, no more than a hand's width visible"],
  ["komplett", "deep", "pushed in to the base, {L}, the base at her opening, nothing of the shaft visible"],
];

const D_FINGER = [
  ["Fingerspitzen am Eingang", "rim", "fingertips at her opening, {L}, the hand outside"],
  ["zwei Finger drin", "inside", "two fingers inside to the second knuckle, {L}, the palm outside"],
  ["Handfläche an der Vulva", "palm", "his palm flat on her, fingers buried, {L}"],
];

const D_ZUNGE = [
  ["Zungenspitze", "rim", "the tip of his tongue at her opening, {L}, his mouth just outside"],
  ["Zunge drin", "inside", "his tongue inside her, {L}, his mouth against her"],
  ["Zunge tief", "deep", "his tongue pushed in as far as it reaches, {L}, his mouth pressed flat on her"],
];

const D_ORAL = [
  ["Lippen", "lips", "only the glans between her lips, {L}, the shaft outside"],
  ["Eichel", "head", "the glans in her mouth, {L}, no more than a hand's width of shaft outside her lips"],
  ["halb", "half", "halfway in her mouth, {L}, the hand's width mark at her lips"],
  ["komplett, Anschlag", "deep", "buried to the base, {L}, her nose at his body, nothing of the shaft visible"],
];

const D_BRUST = [
  ["Schaft zwischen den Brüsten", "press", "the shaft pressed flat in the fold between her breasts, {L}, the glans just above them"],
  ["Eichel zwischen den Lippen", "lips", "the glans pushed up between her breasts to her lips, {L}, her mouth on it"],
];

const D_SCHENKEL = [
  ["Schaft zwischen den Schenkeln", "press", "the shaft flat in the fold of her closed thighs, {L}, the glans just in front"],
  ["Eichel an der Vulva", "slip", "the shaft between her thighs, the glans slipping at her opening, {L}"],
  ["Eichel zwischen den Lippen", "lips", "the shaft between her thighs, the glans held between her labia, {L}"],
];

export const BLOECKE = {
  vag: {
    label: "Vaginal",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "half",
        depths: D_PENIS,
        anat: {
          half: "Anatomically correct insertion: the glans and the first third are inside, hidden behind her labia, the base of the shaft outside at her opening with his body right behind it, nothing floating. The labia majora pushed aside, the labia minora gripped around the shaft, the scrotum against her perineum. The free part of the shaft stays short, no more than a hand's width visible. Wet and slick at the opening, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion: he is buried to the base, the base of the shaft flat at her opening, his pubic bone against her, nothing visible between the bodies. The labia majora pushed aside, the labia minora stretched around the shaft, the scrotum pressed flat. Wet and slick, contact shadow — no gap, no air, no visible shaft section.",
          tip: "Anatomically correct insertion: only the glans inside, just behind her labia, the rest of the shaft outside at a shallow upward angle, the base at his body, nothing floating. The labia minora parted around the glans. Wet at the opening, contact shadow — no gap, no air.",
        },
        neg: "cock floating in front of her, shaft lying on her belly, gap between bodies, glans fully visible outside, anus drawn as a dot, kinked shaft, toy-like anatomy, cartoon, limp shaft, static pose",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct insertion with a dildo: the tip and the first third are inside, hidden behind her labia, her own hand at the base of the toy, her arm coming from below, nothing floating. The labia minora gripped around the toy. Wet and slick at the opening, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with a dildo: pushed in to the base, the base flat at her opening, her hand closed around it, her knuckles at her pubis. The labia minora stretched around the toy. Wet and slick, contact shadow — no gap, no air.",
          tip: "Anatomically correct insertion with a dildo: only the tip inside, just behind her labia, the shaft outside at a shallow angle, her hand on the base, nothing floating. Wet at the opening, contact shadow — no gap, no air.",
        },
        neg: "penis instead of dildo, dildo floating, dildo without a hand, dildo bent, toy colors, plastic shine, second person's hand, shaft lying on her belly",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her opening, his palm just outside, his wrist running to his forearm, nothing floating. The labia minora parted by the fingertips. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside to the second knuckle, his palm against her opening, his wrist outside. The labia minora wrapped around the fingers. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat on her vulva, fingers buried, the heel of his hand at her perineum, his wrist outside. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, dildo, fingers merged, six fingers, blob hand, floating hand, hand without forearm",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch with the tongue: the tip of his tongue at her opening, his mouth just outside, her chin above, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue inside her, his mouth flat against her vulva, his nose at her pubis. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue pushed in as far as it reaches, his mouth pressed flat on her, his nose buried at her pubis. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching her, mouth closed, floating tongue, tongue too long",
      },
    ],
    poses: [
      { id: "ruecken_bettkante", gruppe: "Rückenlage", text: "She lies on her back beneath him, both soles flat on the bed edge, knees pulled back toward her chest, legs wide, flushed chest, sweat on her breasts.", contact: "his pubic bone pressed against her vulva", axes: ["pov", "side", "front", "macro"], neg: "flat lighting from the front, bodies in profile silhouette" },
      { id: "ruecken_kissen", gruppe: "Rückenlage", text: "She lies on her back on a folded pillow, hips tilted up, legs wide and slack, one arm over her eyes.", contact: "his hips tilted into her, her pelvis raised", axes: ["pov", "side", "front", "macro"], neg: "pelvis flat on the mattress, no tilt visible" },
      { id: "ruecken_beine_hoch", gruppe: "Rückenlage", text: "She lies on her back, both legs lifted and held apart by the ankles, back flat, mouth open.", contact: "his hips against her, her legs held high", axes: ["side", "front", "macro"], neg: "legs on the mattress, knees bent to the sides" },
      { id: "seit_bettrand", gruppe: "Seitlage", text: "She lies on her side at the bed edge, he stands beside the bed, one knee on the mattress.", contact: "his hips at her from below, her top leg lifted", axes: ["side", "macro"], neg: "both bodies on the mattress, camera high" },
      { id: "seit_loeffelchen", gruppe: "Seitlage", text: "Both lie on their sides, he behind her, her top leg pulled forward, damp hair on her neck.", contact: "her hips pressed back against him", axes: ["behind", "side", "macro"], neg: "both flat on the back, no leg lifted" },
      { id: "seit_sheet", gruppe: "Seitlage", text: "Both lie on their sides under the sheet, he pressed along her back, her hand over his on her hip.", contact: "his hips against her, her back to his chest", axes: ["behind", "side"], neg: "sheet over the heads, bodies hidden" },
      { id: "bauch_bettkante", gruppe: "Bäuchlings", text: "She lies face down over the bed edge, cheek on the mattress, back arched, legs spread and hanging, sweat along her spine.", contact: "her ass pressed flush against his hips", axes: ["behind", "side", "macro"], neg: "legs on the mattress, hips flat" },
      { id: "bauch_prone", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs together and slightly apart, arms above her head, cheek turned sideways, his weight on her back.", contact: "her ass flush against his hips, his chest on her", axes: ["behind", "macro"], neg: "hips raised, back hollow" },
      { id: "knie_allfours", gruppe: "Kniend", text: "She is on all fours, face turned into the pillow, back deeply arched, hips high, knees apart.", contact: "her ass flush against his hips", axes: ["behind", "side", "macro"], neg: "back flat, hips low, elbows straight" },
      { id: "knie_allfours_aufrecht", gruppe: "Kniend", text: "She kneels upright on the mattress, back arched against him, head tipped back on his shoulder, knees wide.", contact: "her hips pulled back onto him", axes: ["behind", "side", "pov"], neg: "upper body bent forward, chest down" },
      { id: "sitz_bettkante", gruppe: "Sitzend", text: "She sits on the bed edge, leaning back on both hands, chest open, legs spread wide, soles on the floor, head tipped back.", contact: "his pubic bone against her vulva", axes: ["pov", "front", "side"], neg: "feet on the bed, sitting far back" },
      { id: "sitz_schoss", gruppe: "Sitzend", text: "He sits on the bed edge, she on his lap facing him, arms around his neck, foreheads almost touching.", contact: "she sits down flush, chest to chest", axes: ["pov", "front", "side"], neg: "space between the chests, heads apart" },
      { id: "sitz_boden_wand", gruppe: "Sitzend", text: "She sits on the floor with her back to the wall, legs open, he kneels between them.", contact: "his hips between her thighs, deep against her", axes: ["front", "side", "pov"], neg: "she lies down, no wall behind her" },
      { id: "sitz_waschmaschine", gruppe: "Sitzend", text: "She sits on the washer, he stands between her knees, her ankles crossed behind his thighs.", contact: "his hips between her knees, flush against her", axes: ["front", "side", "pov"], neg: "both standing, no appliance under her" },
      { id: "reit_aufrecht", gruppe: "Reitend", text: "She straddles him, upright, both hands on his chest, back arched, hair falling forward, thighs wide.", contact: "she sits down onto him, hips flush", axes: ["pov", "front", "side"], neg: "she leans down on him, chest to chest" },
      { id: "reit_vorgebeugt", gruppe: "Reitend", text: "She leans forward over him, forearms on the mattress beside his head, hair hanging, breasts swinging.", contact: "she rocks back onto him, hips flush", axes: ["pov", "side", "front"], neg: "upright, arms straight" },
      { id: "reit_ruecken", gruppe: "Reitend", text: "She sits on him facing away, hands on his knees, back long and arched, head turned over her shoulder.", contact: "she sits back onto him, her ass against his hips", axes: ["behind", "side", "pov"], neg: "facing him, chest to chest" },
      { id: "stand_wand", gruppe: "Stehend", text: "She stands facing the wall, both palms flat on it, feet apart, cheek to the plaster.", contact: "her ass pressed back against his hips", axes: ["behind", "side", "macro"], neg: "lying down, wall not visible" },
      { id: "stand_haengend", gruppe: "Stehend", text: "He stands holding her up, her arms around his neck, legs locked around his waist, her back at the wall.", contact: "his hips under her, her legs locked around him", axes: ["side", "front", "macro"], neg: "feet on the floor, no lift" },
      { id: "vornueber_schulter", gruppe: "Vornüber", text: "She lies on her back, one leg hooked over his shoulder, the other spread wide, hips rolled open, mouth open.", contact: "her hips rolled open, no space between the bodies", axes: ["side", "front", "macro"], neg: "both legs on the mattress, hips flat" },
      { id: "vornueber_beide_schultern", gruppe: "Vornüber", text: "She lies folded double, both legs over his shoulders, ankles crossed behind his neck, hips rolled up off the mattress, eyes shut tight.", contact: "his hips flush against her, folded deep", axes: ["side", "front"], neg: "legs hanging down, hips low" },
      { id: "vornueber_kommode", gruppe: "Vornüber", text: "She bends over the dresser, forearms on the wood, hair fallen forward, heels lifted.", contact: "her hips pushed back to him, arch in her back", axes: ["behind", "side"], neg: "upright, hands on the hips" },
      { id: "vornueber_sofa", gruppe: "Vornüber", text: "She lies bent over the sofa armrest, upper body hanging, toes off the floor, cushion under her hips.", contact: "her ass at his hips, hips over the edge", axes: ["behind", "side", "macro"], neg: "sitting on the sofa, back straight" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Both his hands on her hips, fingers denting the skin.", hands: false, braucht: "beide" },
      { id: "haare", label: "Haare gehalten", text: "His fist twisted in her hair, head pulled back, throat stretched.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "hals", label: "Hand an der Kehle", text: "His hand flat on her throat, light pressure, chin lifted.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "handgelenke", label: "Hände auf den Rücken", text: "Both her wrists pinned at the small of her back.", hands: false, stellungen: ["Kniend", "Bäuchlings"] },
      { id: "hueften", label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her in place.", hands: true, braucht: "beide" },
      { id: "dagegen", label: "sie drückt dagegen", text: "She pushes her hips back against him, meeting every thrust.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "beine", label: "Beine gehalten", text: "He holds both her thighs open, spread wide, feet off the bed.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"], stellungen: ["Rückenlage", "Sitzend"] },
      { id: "selbst", label: "sie spielt sich selbst", text: "Her own hand between her legs, fingers working, wrist bent.", hands: false, werkzeuge: ["penis", "dildo"] },
      { id: "gewicht", label: "Gewicht auf ihr", text: "His chest lowered onto her back, weight pressing her into the mattress.", hands: false, braucht: "beide", stellungen: ["Bäuchlings"] },
      { id: "abdruck", label: "Handabdruck", text: "A red handprint on her ass cheek, skin still flushed.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes open, straight into the lens, mouth slack.", hands: false, cam: ["front", "pov", "macro"] },
      { id: "zittern", label: "zitternd, außer Atem", text: "Her thighs trembling, breath ragged, sweat running at the temple.", hands: false },
      { id: "hand_haelt", label: "sie hält seine Hand", text: "Her hand over his, fingers laced, pressing it in.", hands: false, braucht: "beide", werkzeuge: ["finger", "zunge"] },
      { id: "kopf_hebt", label: "Kopf gehoben", text: "She lifts her head off the mattress, chin up, throat long.", hands: false, stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
    ],
  },

  anal: {
    label: "Anal",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "half",
        depths: D_PENIS,
        anat: {
          half: "Anatomically correct anal insertion: the glans and the first third are inside, the ring stretched around the shaft, pale and taut, the base of the shaft outside with his body right behind it, nothing floating. The free part of the shaft stays short, no more than a hand's width visible. Lube shining along the contact line, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion: he is buried to the base, the base of the shaft flat at her, his hips flush against her, nothing between the bodies. The ring stretched wide and pale around the shaft. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion: only the glans inside, her anus stretched around the tip, the rim pale and taut, the shaft outside at a shallow angle, the base at his body, nothing floating. Lube at the contact, contact shadow — no gap, no air.",
        },
        neg: "cock floating behind her, tip only touching, shaft lying on her back, anus drawn as a small dot, anus closed around nothing, dry ring, gap between bodies, glans fully visible outside, kinked shaft, toy-like anatomy",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct anal insertion with a dildo: the tip and the first third are inside, the ring stretched around the toy, her own hand at the base, her arm from below, nothing floating. Lube at the contact, contact shadow — no gap, no air.",
          deep: "Anatomically correct anal insertion with a dildo: pushed in to the base, the base flat at her, her hand closed around it, her knuckles at her sacrum. The ring stretched wide. Lube, contact shadow — no gap, no air.",
          tip: "Anatomically correct anal insertion with a dildo: only the tip inside, the ring taut around it, the shaft outside, her hand on the base, nothing floating. Lube, contact shadow — no gap, no air.",
        },
        neg: "penis instead of dildo, dildo floating, dildo without a hand, anus closed around nothing, dry ring, gap between bodies",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertip at her anus, the ring taut, his palm outside, his forearm running down, nothing floating. Lube, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside, his palm against her, his wrist outside. The ring stretched around the knuckles. Lube, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat over her, fingers buried, the heel of his hand at her tailbone. Lube, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, dildo, fingers merged, six fingers, blob hand, floating hand, dry ring",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch with the tongue: the tip of his tongue at her anus, the ring taut, his mouth just outside, her chin above. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue inside her, his mouth flat on her, his nose at her tailbone. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue pushed in as far as it reaches, his mouth pressed flat, his nose buried. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouth closed, floating tongue",
      },
    ],
    poses: [
      { id: "knie_allfours", gruppe: "Kniend", text: "She is on all fours, back deeply arched, hips high, face in the pillow, knees apart.", contact: "her ass flush against his hips", axes: ["behind", "side", "macro"], neg: "back flat, hips low, elbows straight" },
      { id: "knie_kopf_tief", gruppe: "Kniend", text: "She is on all fours with her chest lowered to the mattress, forehead down, hips the highest point.", contact: "her ass pushed up to his hips", axes: ["behind", "side", "macro"], neg: "chest lifted, back hollow" },
      { id: "knie_oberkoerper_tief", gruppe: "Kniend", text: "She kneels with her chest on the mattress, arms stretched forward, hips raised.", contact: "her ass up at his hips", axes: ["behind", "macro"], neg: "upright kneeling, arms bent" },
      { id: "bauch_prone", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs together, arms above her head, cheek sideways, his weight on her back.", contact: "her ass flush against his hips", axes: ["behind", "macro"], neg: "hips raised, back hollow" },
      { id: "bauch_bettkante", gruppe: "Bäuchlings", text: "She lies over the bed edge, cheek on the mattress, legs hanging, back arched.", contact: "her ass pressed against his hips", axes: ["behind", "side"], neg: "legs on the mattress, hips flat" },
      { id: "seit_loeffelchen", gruppe: "Seitlage", text: "Both on their sides, her top leg pulled far forward, her back against his chest.", contact: "her hips pressed back onto him", axes: ["behind", "side"], neg: "both on the back, no leg lifted" },
      { id: "seit_langsam", gruppe: "Seitlage", text: "Both lie on their sides, barely moving, his hand flat on her belly.", contact: "his hips held still against her", axes: ["behind", "side", "macro"], neg: "fast motion blur, dynamic pose" },
      { id: "seit_bettrand", gruppe: "Seitlage", text: "She lies on her side at the edge, he stands beside the bed, one knee up on the mattress.", contact: "his hips at her from below, her top leg lifted", axes: ["side", "macro"], neg: "both on the mattress, camera high" },
      { id: "ruecken_beine_hoch", gruppe: "Rückenlage", text: "She lies on her back, legs pushed up and apart, hips tilted, cushion under her hips.", contact: "his hips against her, tilted up", axes: ["side", "front", "macro"], neg: "legs down, pelvis flat" },
      { id: "ruecken_kissen", gruppe: "Rückenlage", text: "She lies on her back on a folded pillow, knees to her chest, holding her own thighs.", contact: "his hips into her raised pelvis", axes: ["side", "front", "macro"], neg: "no pillow, hips low" },
      { id: "reit_ruecken", gruppe: "Reitend", text: "She sits on him facing away, hands braced on his thighs, back arched, head down.", contact: "she sits back onto him, slow", axes: ["behind", "pov", "side"], neg: "facing him, chest to chest" },
      { id: "sitz_schoss_ruecken", gruppe: "Sitzend", text: "He sits on the bed edge, she on his lap with her back to his chest, his arm around her waist.", contact: "she sits down onto him, her back against him", axes: ["behind", "pov", "side"], neg: "facing each other, space between" },
      { id: "stand_wand", gruppe: "Stehend", text: "She stands facing the wall, forearms against it, feet apart, forehead to the plaster.", contact: "her ass pressed back to his hips", axes: ["behind", "side", "macro"], neg: "lying down, wall not visible" },
      { id: "vornueber_sofa", gruppe: "Vornüber", text: "She lies bent over the sofa armrest, hips over the edge, toes off the floor.", contact: "her ass at his hips, hips over the edge", axes: ["behind", "side"], neg: "sitting upright on the sofa" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Both his hands on her hips.", hands: false, braucht: "beide" },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head pulled back.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "dagegen", label: "sie drückt dagegen", text: "She pushes back against him, slow and deliberate.", hands: false, stellungen: ["Kniend", "Bäuchlings", "Vornüber"] },
      { id: "hueften", label: "er hält ihre Hüften", text: "Both his hands clamped on her hips, holding her still.", hands: true, braucht: "beide" },
      { id: "selbst", label: "Spielzeug dazu", text: "Her own hand between her legs, fingers on her clit.", hands: false, werkzeuge: ["penis", "dildo"] },
      { id: "ruecken_druck", label: "Hand auf dem Rücken", text: "His palm flat between her shoulder blades, pressing her down.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"], stellungen: ["Bäuchlings", "Kniend"] },
      { id: "blick_schulter", label: "Blick über die Schulter", text: "Her face turned, eyes back to him or the lens.", hands: false, cam: ["behind", "macro"] },
      { id: "zittern", label: "zitternd", text: "Her thighs trembling, knuckles white in the sheet.", hands: false },
      { id: "kopf_hebt", label: "Kopf gehoben", text: "She lifts her head off the mattress, chin up, throat long.", hands: false, stellungen: ["Bäuchlings", "Kniend", "Vornüber"] },
      { id: "hand_haelt", label: "sie hält seine Hand", text: "Her hand over his, fingers laced, pressing it in.", hands: false, braucht: "beide", werkzeuge: ["finger", "zunge"] },
    ],
  },

  oral: {
    label: "Oral",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis",
        depthDefault: "head",
        depths: D_ORAL,
        anat: {
          lips: "Anatomically correct oral contact: only the glans between her lips, her lips sealed behind the corona, the shaft outside at a slight downward angle, the base at his body below her chin, nothing floating. Wet, contact shadow — no gap, no air.",
          head: "Anatomically correct oral insertion: the glans in her mouth, her lips sealed behind the corona, no more than a hand's width of shaft outside her lips, the base at his body, nothing floating. Her cheeks slightly hollowed. Wet, contact shadow — no gap, no air.",
          half: "Anatomically correct oral insertion: halfway in her mouth, her lips stretched around the shaft at the hand's width mark, the base at his body, his hand at her jaw. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct oral insertion: buried to the base, her nose at his body, her lips at his pubic bone, nothing of the shaft visible, his hand on the back of her head. Wet, contact shadow — no gap, no air.",
        },
        neg: "cock floating in front of her face, shaft not touching her lips, gap between lips and shaft, penis bent, glans outside her mouth while claimed deep, toy-like anatomy",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "head",
        depths: D_ORAL,
        anat: {
          lips: "Anatomically correct oral contact with a dildo: only the tip between her lips, the shaft outside, her own hand on the base below her chin, nothing floating. Wet, contact shadow — no gap, no air.",
          head: "Anatomically correct oral insertion with a dildo: the tip in her mouth, her lips sealed behind it, her hand on the base at her chin. Wet, contact shadow — no gap, no air.",
          half: "Anatomically correct oral insertion with a dildo: halfway in her mouth, her lips stretched, her hand on the base, her knuckles at her chin. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct oral insertion with a dildo: pushed to the base, her lips at her own fist, her nose near it, nothing of the shaft visible. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis instead of dildo, dildo floating, dildo without a hand, gap between lips and toy, toy colors, plastic shine",
      },
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her lips, her mouth open, his palm below, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers in her mouth, her lips around them, his palm at her chin. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm over her mouth, fingers in, her lips pressed to his hand. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, dildo, fingers merged, six fingers, blob hand",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge",
        depthDefault: "rim",
        depths: D_ZUNGE,
        anat: {
          rim: "Anatomically correct touch: the tip of his tongue at her lips, his mouth just outside, her chin below. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with the tongue: his tongue between her lips, his mouth on hers, his nose at her cheek. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with the tongue: his tongue as deep as it reaches, his mouth pressed flat on hers, his nose denting her cheek. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouths apart, floating tongue",
      },
    ],
    poses: [
      { id: "knie_vor_ihm", gruppe: "Kniend", text: "She kneels in front of him, thighs apart on her heels, hands on his hips, chin lifted.", contact: "her lips at the shaft, her nose near his body", axes: ["pov", "side", "front"], neg: "she stands, head level with his chest" },
      { id: "knie_haende_schenkel", gruppe: "Kniend", text: "She kneels upright, hands flat on her own thighs, back straight, chin up.", contact: "her lips at the shaft, throat long", axes: ["pov", "side", "front"], neg: "she leans forward, back rounded" },
      { id: "knie_sofa", gruppe: "Kniend", text: "She kneels on the cushion, forearms on the backrest, he stands in front of her.", contact: "her lips at the shaft, head tipped back", axes: ["pov", "side"], neg: "she sits on the sofa, no cushion under the knees" },
      { id: "knie_ueber_ihm", gruppe: "Kniend", text: "He lies on his back, she kneels above his hips and leans down over him.", contact: "her lips at the shaft from above", axes: ["side", "front"], neg: "he sits, she kneels on the floor" },
      { id: "sitz_vor_ihm", gruppe: "Sitzend", text: "She sits on the bed edge in front of him, back straight, one hand around the base.", contact: "her mouth at the shaft, the base in her hand", axes: ["pov", "side", "front"], neg: "she kneels, hips low" },
      { id: "sitz_zwischen_beinen", gruppe: "Sitzend", text: "He sits on the bed edge, she sits on the floor between his knees, hands on his thighs.", contact: "her lips at the shaft, looking up", axes: ["pov", "side", "front"], neg: "she kneels upright, head high" },
      { id: "sitz_zwischen_knien", gruppe: "Sitzend", text: "He sits leaning back on both hands, she kneels forward between his knees, back arched.", contact: "her mouth at the shaft, hands on his thighs", axes: ["pov", "side"], neg: "she sits back on her heels, chest down" },
      { id: "sitz_bettkante_er_steht", gruppe: "Sitzend", text: "He stands, she sits on the bed edge, head tipped back, throat long.", contact: "her lips at the shaft, her throat stretched", axes: ["pov", "side"], neg: "he sits, she stands" },
      { id: "ruecken_kante", gruppe: "Rückenlage", text: "She lies on her back, head tipped back over the bed edge, throat open, hair hanging.", contact: "her lips at the shaft, upside down", axes: ["side", "front"], neg: "head propped on a pillow, throat closed" },
      { id: "seit_neben_ihm", gruppe: "Seitlage", text: "She lies on her side, head turned to him, he kneels at her head.", contact: "her lips at the shaft, cheek hollow", axes: ["side", "macro"], neg: "she sits, both upright" },
      { id: "seit_69_oben", gruppe: "Seitlage", text: "She lies over him the other way round, her hips above his face, elbows on the mattress.", contact: "her lips at the shaft, hips lowered over him", axes: ["behind", "side", "macro"], neg: "hips raised away from his face" },
      { id: "seit_69_unten", gruppe: "Seitlage", text: "He lies over her the other way round, weight on his forearms, her hands at his hips.", contact: "her lips at the shaft from below, hips up", axes: ["side", "front"], neg: "hips lowered, no arch" },
      { id: "stand_vor_ihr", gruppe: "Stehend", text: "He stands in front of her, one knee on the bed, her head tipped back.", contact: "her lips at the shaft, her chin up", axes: ["pov", "side", "front"], neg: "he sits or kneels, head low" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Her hands on his thighs.", hands: false, braucht: "beide" },
      { id: "hand_schaft", label: "Hand am Schaft", text: "Her own hand wrapped around the base, moving with her mouth.", hands: false, werkzeuge: ["penis", "dildo"] },
      { id: "kopf_gehalten", label: "er hält ihren Kopf", text: "Both his hands on the sides of her head, holding her steady.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head held at his hip.", hands: true, braucht: "beide", werkzeuge: ["penis", "dildo"] },
      { id: "blick_oben", label: "Blick nach oben", text: "Her eyes rolled up to the lens while her mouth works.", hands: false, cam: ["pov", "front", "macro"] },
      { id: "speichel", label: "Speichel", text: "Saliva running at the corner of her mouth, chin wet.", hands: false },
      { id: "hand_haelt", label: "Hand in seiner", text: "Her free hand holding his, fingers laced.", hands: false, braucht: "beide", stellungen: ["Stehend", "Sitzend"] },
      { id: "stirn_huefte", label: "Stirn an seiner Hüfte", text: "Her forehead resting at his hip, eyes down.", hands: false, stellungen: ["Kniend", "Seitlage"] },
    ],
  },

  solo: {
    label: "Selbstbefriedigung",
    personen: "her",
    werkzeuge: [
      {
        id: "finger",
        label: "mit ihren Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch, one person only, no penis in frame: her own fingertips at her opening, her palm outside, her wrist running to her forearm, nothing floating. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion, one person only, no penis in frame: two of her fingers inside to the second knuckle, her palm against her opening, her wrist outside. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch, one person only, no penis in frame: her palm flat on her vulva, fingers buried, the heel of her hand at her perineum. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inside her, penis in frame, second person's hand, fingers merged, six fingers, blob hand, floating hand",
      },
      {
        id: "dildo",
        label: "mit einem Dildo",
        depthDefault: "half",
        depths: D_DILDO,
        anat: {
          half: "Anatomically correct insertion with a dildo, one person only, no penis in frame: the tip and the first third inside, hidden behind her labia, her own hand at the base, her arm from below, nothing floating. The labia minora gripped around the toy. Wet, contact shadow — no gap, no air.",
          deep: "Anatomically correct insertion with a dildo, one person only, no penis in frame: pushed to the base, the base flat at her opening, her hand closed around it, her knuckles at her pubis. Wet, contact shadow — no gap, no air.",
          tip: "Anatomically correct insertion with a dildo, one person only, no penis in frame: only the tip inside, the shaft outside, her hand on the base, nothing floating. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inside her, second person's hand, dildo floating, dildo without a hand, toy colors, plastic shine",
      },
    ],
    poses: [
      { id: "ruecken_bein_gestellt", gruppe: "Rückenlage", text: "She lies on her back, one knee up and fallen outward, the other leg long, free hand on her breast.", contact: "her hand between her legs, wrist at her thigh", axes: ["front", "side", "macro"], neg: "both legs flat, no knee up" },
      { id: "ruecken_beide_weit", gruppe: "Rückenlage", text: "She lies on her back, both knees up and wide, soles on the mattress, hips tilted.", contact: "her hand at her opening, wrist inside her thighs", axes: ["front", "macro"], neg: "legs closed, knees together" },
      { id: "ruecken_kissen", gruppe: "Rückenlage", text: "She lies on a folded pillow, hips raised, one leg hooked over the armrest of the bed.", contact: "her hand at her opening, wrist over her hip", axes: ["front", "side", "macro"], neg: "no pillow, hips low" },
      { id: "seit_oben", gruppe: "Seitlage", text: "She lies on her side, top leg pulled high, head on her arm.", contact: "her hand between her thighs, wrist at the hip", axes: ["side", "macro"], neg: "on her back, both legs down" },
      { id: "bauch_becken_hoch", gruppe: "Bäuchlings", text: "She lies on her stomach, hips lifted, one arm under her cheek, the other reaching back.", contact: "her hand from behind, wrist at her ass", axes: ["behind", "side", "macro"], neg: "hips flat, arm in front" },
      { id: "knie_weit", gruppe: "Kniend", text: "She kneels upright, knees wide, back arched, free hand in her hair.", contact: "her hand below her belly", axes: ["front", "macro"], neg: "she sits on her heels, back rounded" },
      { id: "knie_stirn_laken", gruppe: "Kniend", text: "She kneels with her forehead down on the mattress, hips high, arm reaching back.", contact: "her hand from behind, forearm along her thigh", axes: ["behind", "side", "macro"], neg: "upright, chest lifted" },
      { id: "sitz_angelehnt", gruppe: "Sitzend", text: "She sits leaning back against the headboard, knees up and apart, chin down.", contact: "her hand between her thighs", axes: ["front", "side", "macro"], neg: "lying down, no headboard" },
      { id: "sitz_boden_wand", gruppe: "Sitzend", text: "She sits on the floor with her back to the wall, legs open, one knee fallen out.", contact: "her hand low between her legs", axes: ["front", "macro"], neg: "on a bed, no wall" },
      { id: "sitz_sessel", gruppe: "Sitzend", text: "She sits deep in an armchair, one leg over the armrest, the other wide.", contact: "her hand between her legs, wrist at the seat", axes: ["front", "macro"], neg: "on the floor, no chair" },
      { id: "stand_fuss_bettkante", gruppe: "Stehend", text: "She stands with one foot up on the bed edge, back at the wall, hips pushed forward.", contact: "her hand from below, wrist at her thigh", axes: ["front", "side", "macro"], neg: "sitting, weight off the feet" },
      { id: "vornueber_bett", gruppe: "Vornüber", text: "She bends forward at the waist, palms on the bed, hair hanging, feet apart.", contact: "her hand reaching back between her legs", axes: ["behind", "side", "macro"], neg: "upright, hands on the hips" },
    ],
    actions: [
      { id: "hand_frei", label: "Hand frei", text: "Her free hand flat on her stomach.", hands: false },
      { id: "hand_brust", label: "Hand an der Brust", text: "Her free hand cupping her own breast, thumb at the nipple.", hands: false },
      { id: "hand_haar", label: "Hand im Haar", text: "Her free hand twisted into her hair.", hands: false, stellungen: ["Kniend", "Rückenlage", "Sitzend"] },
      { id: "hand_schenkel", label: "Hand am Oberschenkel", text: "Her free hand gripping her own thigh, fingers denting.", hands: false },
      { id: "hand_hals", label: "Hand am Hals", text: "Her free hand flat on her own throat.", hands: false, stellungen: ["Rückenlage", "Kniend", "Sitzend"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes open, straight into the lens.", hands: false, cam: ["front", "macro"] },
      { id: "augen_zu", label: "Augen zu", text: "Her eyes shut, mouth open, breath caught.", hands: false },
      { id: "mund_offen", label: "Mund offen", text: "Her lips parted, breath visible, no sound.", hands: false, cam: ["front", "macro"] },
    ],
  },

  handjob: {
    label: "Handarbeit",
    personen: "both",
    werkzeuge: [
      {
        id: "hand",
        label: "mit seiner Hand",
        depthDefault: "hand",
        depths: [],
        anat: {
          hand: "Anatomically correct grip: her fist closed around the shaft, the glans free above her thumb and index, the base of the shaft at his body, nothing floating. No more than a hand's width of shaft outside her fist. Lube or pre-cum shining at the glans, contact shadow — no gap, no air.",
        },
        neg: "cock floating, shaft not in her fist, hand without forearm, fingers merged, glans covered while claimed free, toy-like anatomy",
      },
    ],
    poses: [
      { id: "knie_vor_ihm", gruppe: "Kniend", text: "She kneels in front of him, thighs on her heels, looking up.", contact: "her fist at the shaft, her wrist at his hip", axes: ["pov", "side", "front"], neg: "she stands, head at his chest" },
      { id: "knie_ueber_ihm", gruppe: "Kniend", text: "He lies on his back, she kneels above his thighs, weight back on her heels.", contact: "her fist at the shaft from above, wrist straight", axes: ["side", "front", "macro"], neg: "he sits, she kneels on the floor" },
      { id: "seit_neben_ihm", gruppe: "Seitlage", text: "She sits beside him, shoulder to shoulder, leaning in.", contact: "her fist at the shaft, her forearm across his thigh", axes: ["side", "front", "macro"], neg: "she kneels in front, far away" },
      { id: "seit_kopf_huefte", gruppe: "Seitlage", text: "She lies on her side beside him, head resting at his hip, one arm across his thigh.", contact: "her fist at the shaft, her cheek at his hip", axes: ["side", "macro"], neg: "she sits upright beside him" },
      { id: "sitz_zwischen_beinen", gruppe: "Sitzend", text: "He sits leaning back, she sits between his knees, cheek near his thigh.", contact: "her fist at the shaft, looking up", axes: ["pov", "side"], neg: "she stands in front of him" },
      { id: "sitz_hinter_ihm", gruppe: "Sitzend", text: "He sits on the floor between her knees, she sits on the sofa behind him, arms around him.", contact: "her fist at the shaft from behind, her chin at his shoulder", axes: ["front", "side"], neg: "she sits in front of him" },
      { id: "stand_vor_ihm", gruppe: "Stehend", text: "He sits on the bed edge, she stands between his knees, looking down.", contact: "her fist at the shaft, her wrist at his hip", axes: ["side", "front", "pov"], neg: "she kneels, head low" },
      { id: "vornueber_ueber_ihm", gruppe: "Vornüber", text: "He lies on his back, she is propped on one elbow above him, hair falling.", contact: "her fist at the shaft from above", axes: ["side", "front", "macro"], neg: "she sits back, arms straight" },
    ],
    actions: [
      { id: "blick_oben", label: "Blick nach oben", text: "Her eyes up to him or the lens while her hand moves.", hands: false, cam: ["pov", "front", "macro"] },
      { id: "zweite_hand", label: "Hand am Schaft", text: "Her second hand on the base, both hands working.", hands: false },
      { id: "speichel", label: "Speichel", text: "Saliva on the glans, wet shine.", hands: false },
      { id: "er_fuehrt", label: "er hält ihre Hand", text: "His hand over hers, guiding the pace.", hands: false, braucht: "beide" },
      { id: "hand_bauch", label: "Hand an seinem Bauch", text: "Her free hand flat on his stomach, fingers spread.", hands: false, braucht: "beide" },
      { id: "stirn_huefte", label: "Stirn an seiner Hüfte", text: "Her forehead resting at his hip, eyes down.", hands: false, stellungen: ["Seitlage", "Kniend"] },
    ],
  },

  fingering: {
    label: "Fingern",
    personen: "both",
    werkzeuge: [
      {
        id: "finger",
        label: "mit seinen Fingern",
        depthDefault: "inside",
        depths: D_FINGER,
        anat: {
          rim: "Anatomically correct touch: his fingertips at her opening, his palm outside, his wrist running to his forearm, nothing floating. Her labia minora parted by the fingertips. Wet, contact shadow — no gap, no air.",
          inside: "Anatomically correct insertion with fingers: two fingers inside to the second knuckle, his palm against her opening, his wrist outside. Wet, contact shadow — no gap, no air.",
          palm: "Anatomically correct touch: his palm flat on her vulva, fingers buried, the heel of his hand at her perineum. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis inserted, penis in frame, dildo, fingers merged, six fingers, blob hand, floating hand",
      },
    ],
    poses: [
      { id: "seit_neben_ihr", gruppe: "Seitlage", text: "She lies on her back, he propped on one elbow beside her, her near leg pulled over his.", contact: "his hand between her thighs", axes: ["side", "front", "macro"], neg: "he sits, far from her" },
      { id: "seit_beine_schulter", gruppe: "Seitlage", text: "She lies on her back, both legs over his shoulder, he kneels beside the bed.", contact: "his hand between her thighs, wrist at her hip", axes: ["side", "macro"], neg: "legs down on the mattress" },
      { id: "bauch_neben_ihr", gruppe: "Bäuchlings", text: "She lies on her stomach, hips lifted, cheek turned to him, one knee drawn up.", contact: "his hand from behind, wrist at her ass", axes: ["behind", "side", "macro"], neg: "on her back, hand from the front" },
      { id: "knie_hinter_ihr", gruppe: "Kniend", text: "She kneels upright, back arched, he kneels close behind, chin at her shoulder.", contact: "his hand from behind, over her hip", axes: ["behind", "side", "macro"], neg: "he kneels in front of her" },
      { id: "sitz_zwischen_seinen_beinen", gruppe: "Sitzend", text: "She sits back against his chest, both facing the same way, her legs over his.", contact: "his hand from behind, over her hip", axes: ["front", "side", "macro"], neg: "facing each other, chest to chest" },
      { id: "sitz_schoss", gruppe: "Sitzend", text: "He sits on the bed edge, she sits between his knees facing away, his chin at her shoulder.", contact: "his hand from behind, below her belly", axes: ["front", "side", "macro"], neg: "she faces him, his hand from the front" },
      { id: "sitz_bettkante", gruppe: "Sitzend", text: "She sits on the bed edge, knees apart, leaning back on both hands, he kneels in front.", contact: "his hand from below, wrist at the edge", axes: ["front", "side", "macro"], neg: "she lies down, no edge" },
      { id: "sitz_sessel", gruppe: "Sitzend", text: "She sits deep in an armchair, one leg over the armrest, he kneels in front of her.", contact: "his hand from below, her leg over his shoulder", axes: ["front", "macro"], neg: "on the bed, no chair" },
      { id: "stand_hinter_ihr", gruppe: "Stehend", text: "She stands, he behind her, her back against his chest, one hand on her breast.", contact: "his hand from behind, below her belly", axes: ["front", "side", "macro"], neg: "lying down, no standing" },
      { id: "stand_wand", gruppe: "Stehend", text: "She leans back at the wall, one foot up on the skirting, he stands close in front.", contact: "his hand from below, her thigh over his wrist", axes: ["front", "side", "macro"], neg: "she sits, wall not visible" },
    ],
    actions: [
      { id: "hand_frei", label: "Hand frei", text: "His other hand on her hip.", hands: true, braucht: "beide" },
      { id: "hand_brust", label: "Hand an der Brust", text: "His other hand cupping her breast.", hands: true, braucht: "beide" },
      { id: "hand_hals", label: "Hand an der Kehle", text: "His other hand flat on her throat.", hands: true, braucht: "beide" },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes into the lens, mouth open.", hands: true, cam: ["front", "macro"] },
      { id: "haelt_ihn", label: "sie hält seine Hand", text: "Her hand over his, pressing it in.", hands: true, braucht: "beide" },
      { id: "stirn_schlaele", label: "Stirn an seiner Schläfe", text: "Her forehead against his temple, eyes shut.", hands: true, braucht: "beide", stellungen: ["Seitlage", "Kniend", "Sitzend"] },
    ],
  },

  brust: {
    label: "Brüste",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis zwischen den Brüsten",
        depthDefault: "press",
        depths: D_BRUST,
        anat: {
          press: "Anatomically correct contact: the shaft pressed flat in the fold between her breasts, her hands pushing both breasts together around it, the glans just above them, the base of the shaft at his body below her ribs, nothing floating. No insertion. Lube shining on the shaft, contact shadow — no gap, no air.",
          lips: "Anatomically correct contact: the shaft in the fold between her breasts, the glans pushed up to her lips, her mouth open on it, her hands holding her breasts together, the base at his body below her ribs. Lube, contact shadow — no gap, no air.",
        },
        neg: "cock floating above her chest, shaft not between the breasts, breasts not held, gap between shaft and skin, penis rendered as a separate object, toy-like anatomy",
      },
      {
        id: "finger",
        label: "mit seinen Fingern an den Warzen",
        depthDefault: "tip",
        depths: [
          ["Fingerspitzen", "tip", "his fingertips on her nipples, {L}, the hand outside"],
          ["gekniffen", "pinch", "her nipples pinched between thumb and index, {L}, the hand outside"],
        ],
        anat: {
          tip: "Anatomically correct touch: his fingertips on her nipples, the breast lifted slightly, his palm above, his wrist outside, nothing floating. The areola drawn tight. Contact shadow — no gap, no air.",
          pinch: "Anatomically correct touch: her nipple pinched between thumb and index, pulled a little, the areola drawn into a point, his hand outside. Contact shadow — no gap, no air.",
        },
        neg: "penis, third hand, fingers merged, six fingers, blob hand, floating hand",
      },
      {
        id: "zunge",
        label: "mit seiner Zunge an den Warzen",
        depthDefault: "tip",
        depths: [
          ["Zungenspitze", "tip", "the tip of his tongue on her nipple, {L}, his mouth just outside"],
          ["Zunge breit", "flat", "his tongue flat over the areola, {L}, his mouth pressed on"],
        ],
        anat: {
          tip: "Anatomically correct touch with the tongue: the tip of his tongue on her nipple, the areola drawn tight, his mouth just outside, her chin below. Wet, contact shadow — no gap, no air.",
          flat: "Anatomically correct touch with the tongue: his tongue flat over the areola, the breast pushed up by his mouth, his nose at her skin. Wet, contact shadow — no gap, no air.",
        },
        neg: "penis, fingers, tongue not touching, mouth closed, floating tongue",
      },
    ],
    poses: [
      { id: "ruecken_arme_oben", gruppe: "Rückenlage", text: "She lies on her back, both arms above her head, chest open, breasts fallen to the sides.", contact: "his body over her chest, her breasts lifted by his weight", axes: ["pov", "side", "front", "macro"], neg: "breasts flattened to the sides, chest caved in, arms at her body" },
      { id: "ruecken_kissen", gruppe: "Rückenlage", text: "She lies on a folded pillow, shoulders raised, chest arched, hands in his hair.", contact: "his mouth at her chest, her breast lifted", axes: ["pov", "side", "macro"], neg: "shoulders flat, chest sunk, hands at her sides" },
      { id: "seit_oben", gruppe: "Seitlage", text: "She lies on her side, the upper breast fallen forward, one arm above her head.", contact: "his mouth at the hanging breast", axes: ["side", "macro"], neg: "upper breast not falling forward, chest turned up" },
      { id: "knie_aufrecht", gruppe: "Kniend", text: "She kneels upright, back arched, breasts pushed forward, hands behind her neck.", contact: "his hands on her breasts, lifting them", axes: ["pov", "front", "side"], neg: "slouched back, breasts fallen together, chest closed" },
      { id: "sitz_angelehnt", gruppe: "Sitzend", text: "She sits leaning back on both hands, chest open, head tipped back.", contact: "his mouth at her chest from above", axes: ["pov", "front", "side"], neg: "chest closed, shoulders rolled forward, head down" },
      { id: "sitz_auf_ihm", gruppe: "Sitzend", text: "He sits, she straddles his lap, breasts at his face, hands on his shoulders.", contact: "her breasts at his mouth, pressed to him", axes: ["pov", "front", "side", "macro"], neg: "space between her chest and his face" },
      { id: "vornueber_bett", gruppe: "Vornüber", text: "She bends over the bed edge, breasts hanging, hair down, toes lifted.", contact: "his hands under her breasts, holding them up", axes: ["behind", "side", "macro"], neg: "breasts not hanging, chest lifted, standing upright" },
      { id: "vornueber_schoss", gruppe: "Vornüber", text: "She lies over his lap on the sofa, chest hanging, one arm on the floor.", contact: "his hand under her breast, the shaft against her chest", axes: ["side", "macro"], neg: "sitting upright on his lap, chest up" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "Her hands in his hair.", hands: false },
      { id: "sie_drueckt", label: "sie drückt zusammen", text: "Both her hands pushing her breasts together around it.", hands: false, werkzeuge: ["penis"] },
      { id: "er_drueckt", label: "er drückt zusammen", text: "Both his hands pushing her breasts together, fingers spread.", hands: true, braucht: "beide", werkzeuge: ["penis"] },
      { id: "blick", label: "Blick in die Kamera", text: "Her eyes into the lens, mouth open.", hands: false, cam: ["front", "pov", "macro"] },
      { id: "haare", label: "Hand im Haar", text: "Her hand twisted into her own hair.", hands: false },
      { id: "speichel", label: "Speichel", text: "Saliva on the glans, running down the shaft.", hands: false, werkzeuge: ["penis"] },
      { id: "stoehnen", label: "Mund offen", text: "Her lips parted, breath hard, eyes shut.", hands: false },
    ],
  },

  schenkel: {
    label: "Schenkel",
    personen: "both",
    werkzeuge: [
      {
        id: "penis",
        label: "mit seinem Penis zwischen den Schenkeln",
        depthDefault: "press",
        depths: D_SCHENKEL,
        anat: {
          press: "Anatomically correct contact: the shaft pressed flat in the fold of her closed thighs, both legs together, the glans just in front of her, the base of the shaft at his body behind her, nothing floating. No insertion. Wet shine along the shaft, contact shadow — no gap, no air.",
          slip: "Anatomically correct contact: the shaft between her closed thighs, the glans slipping at her opening without entering, the labia parted by the tip, the base at his body behind her. Wet, contact shadow — no gap, no air.",
          lips: "Anatomically correct contact: the shaft between her thighs, the glans held between her labia without going deeper, the labia closed around the corona, the base at his body. Wet, contact shadow — no gap, no air.",
        },
        neg: "cock floating between the legs, shaft not between the thighs, thighs apart, gap between shaft and skin, penis rendered as a separate object, toy-like anatomy",
      },
    ],
    poses: [
      { id: "seit_beine_geschlossen", gruppe: "Seitlage", text: "Both lie on their sides, he behind her, her legs pressed together and pulled back, his hand on her hip.", contact: "his hips at her ass, the shaft in the fold of her thighs", axes: ["behind", "side", "macro"], neg: "thighs apart, gap between the legs, top leg lifted high" },
      { id: "ruecken_beine_zu", gruppe: "Rückenlage", text: "She lies on her back, both legs closed and lifted, ankles together, he kneels over her thighs.", contact: "his hips above her closed thighs, the shaft in the fold", axes: ["side", "front", "macro"], neg: "legs falling open, knees apart, ankles crossed" },
      { id: "bauch_beine_zu", gruppe: "Bäuchlings", text: "She lies flat on her stomach, legs pressed together, hips lifted slightly, face in the pillow.", contact: "his hips on her closed thighs, weight low", axes: ["behind", "macro"], neg: "hips too high, thighs spread, back hollow" },
      { id: "knie_beine_zu", gruppe: "Kniend", text: "She kneels upright with her knees together, back arched against him, his arm across her chest.", contact: "her thighs closed around the shaft, his hips behind", axes: ["behind", "side", "pov"], neg: "knees apart, thighs open, back rounded" },
      { id: "vornueber_bettkante", gruppe: "Vornüber", text: "She bends over the bed edge, legs straight and together, hair hanging, heels lifted.", contact: "her thighs closed, his hips behind her", axes: ["behind", "side", "macro"], neg: "legs apart, heels flat, standing upright" },
      { id: "stand_wand_beine_zu", gruppe: "Stehend", text: "She stands at the wall, legs together, cheek to the plaster, his hand on her belly.", contact: "his hips at her ass, her thighs closed", axes: ["behind", "side", "macro"], neg: "legs apart, feet wide, sitting down" },
    ],
    actions: [
      { id: "haende_frei", label: "Hände frei", text: "His hands on her hips.", hands: false, braucht: "beide" },
      { id: "hand_bauch", label: "Hand auf dem Bauch", text: "His palm flat on her belly, holding her back against him.", hands: true, braucht: "beide" },
      { id: "sie_drueckt", label: "sie presst die Beine", text: "She presses her thighs tighter together, muscles taut.", hands: false },
      { id: "selbst", label: "sie spielt sich selbst", text: "Her own hand at her clit, fingers quick.", hands: false },
      { id: "blick_schulter", label: "Blick über die Schulter", text: "Her face turned, eyes back to him or the lens.", hands: false, cam: ["behind", "macro"] },
      { id: "haare", label: "Haare gehalten", text: "His fist in her hair, head pulled back.", hands: true, braucht: "beide", stellungen: ["Kniend", "Vornüber"] },
    ],
  },
};
