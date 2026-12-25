import { createFileRoute } from "@tanstack/react-router";
import { getEditModelInfo } from "@/lib/veniceEdit.server";
import { VENICE_EDIT_MODELS } from "@/lib/tools";

export const Route = createFileRoute("/api/model-test")({
  server: {
    handlers: {
      GET: async () => {
        const out = [];
        for (const id of Object.keys(VENICE_EDIT_MODELS)) {
          const info = await getEditModelInfo(id).catch((error) => ({ error: String(error?.message ?? error) }));
          out.push({ id, label: VENICE_EDIT_MODELS[id], max: info.maxInputImages ?? null, chars: info.promptCharacterLimit ?? null, error: info.error ?? null });
        }
        return Response.json(out);
      },
    },
  },
});