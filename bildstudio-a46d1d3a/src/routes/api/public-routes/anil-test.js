import { createFileRoute } from "@tanstack/react-router";
import { contactProblems, personsNeeded } from "@/lib/contactRules";

// Temporär: prüft Personen- und Handlungserkennung bei Anilingus.
export const Route = createFileRoute("/api/public-routes/anil-test")({
  server: {
    handlers: {
      GET: async () => {
        const cases = [
          "The same woman, on all fours. He kneels behind her, his tongue on her anus, rimming her slowly. Her face to camera.",
          "Anilingus scene, her anus and tongue visible, one woman alone.",
          "She lies on her side, his hand at her anus, rubbing.",
          "A woman kneeling, she licks her own anus.",
          "SAME WOMAN as in all reference images. He licks her ass while she looks back.",
        ];
        return Response.json(cases.map((text) => ({
          text,
          persons: personsNeeded(text),
          problems: contactProblems(text),
        })));
      },
    },
  },
});