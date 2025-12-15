import { z } from "zod";

export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.number(),
  attachments: z.array(z.object({
    id: z.string(),
    name: z.string(),
    type: z.string(),
    preview: z.string().optional(),
  })).optional(),
});

export type Message = z.infer<typeof messageSchema>;

export const users = {};
export type InsertUser = Record<string, never>;
export type User = Record<string, never>;
