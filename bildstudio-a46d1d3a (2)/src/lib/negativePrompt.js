// Der Negativ-Teil reist als eigener Satz am Ende mit: Venice nimmt einen Prompt.
// Steht im Prompt schon ein Negativ-Teil, hängt sich der Rest nur an.
export const withNegative = (prompt, negative) => {
  const clean = String(negative ?? "").replace(/\s+/g, " ").trim();
  const body = String(prompt ?? "").trim();
  if (!clean) return body;
  return /\bnegative\s*:/i.test(body) ? `${body} ${clean}` : `${body} Negative: ${clean}`;
};