import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { generateImage } from "@/lib/server-fns";

// Starts `count` pictures at once; each one shows up in the results as soon as it is done.
export function useGenerate() {
  const [pending, setPending] = useState(0);
  const queryClient = useQueryClient();

  const run = async (data) => {
    setPending((n) => n + 1);
    try {
      const { error } = await generateImage({ data });
      if (error) toast.error(error, { duration: 10000 });
    } catch {
      toast.error("Das hat nicht geklappt. Bitte schau erst in „Meine Bilder“, bevor du es nochmal startest.", { duration: 10000 });
    } finally {
      await queryClient.invalidateQueries({ queryKey: ["images"] });
      queryClient.invalidateQueries({ queryKey: ["status"] });
      setPending((n) => n - 1);
    }
  };
  return { pending, generate: (data, count) => { for (let i = 0; i < count; i++) run(data); } };
}
