import { z } from 'zod';

export const createOrgSchema = z.object({
  body: z.object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/, "Slug must be lowercase and hyphenated"),
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid User ID format"),
  }),
});