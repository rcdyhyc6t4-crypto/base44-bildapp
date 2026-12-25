import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { runAssistant } from "@/lib/assistant.server";

const Settings = z.object({
  tool: z.string().max(30).default(""),
  prompt: z.string().max(4000).default(""),
  aspect: z.string().max(20).default(""),
  resolution: z.string().max(20).default(""),
  style: z.string().max(20).default(""),
  model: z.string().max(60).default(""),
  provider: z.string().max(20).default(""),
  count: z.string().max(2).default("1"),
  hasImage: z.boolean().default(false),
  options: z.object({
    aspect: z.array(z.string().max(20)).max(30),
    resolution: z.array(z.string().max(20)).max(10),
    style: z.array(z.string().max(20)).max(30),
    model: z.array(z.string().max(60)).max(40),
    provider: z.array(z.string().max(20)).max(10),
    count: z.array(z.string().max(2)).max(6),
  }),
});

// Der Assistent im Generator: Venice antwortet und liefert die Änderungen mit.
export const assistantChat = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    messages: z.array(z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().max(4000),
    })).min(1).max(20),
    settings: Settings,
  }))
  .handler(({ data }) => runAssistant(data));