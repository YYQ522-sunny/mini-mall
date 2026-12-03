import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5, "星级必须在1-5之间"),
  content: z
    .string()
    .min(10, "评价内容至少10个字符")
    .max(500, "评价内容不超过500个字符"),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;
