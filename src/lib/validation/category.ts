import * as z from "zod";

export const CategoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "分类名称不能为空" })
    .max(50, { error: "分类名称不能超过 50 个字符" }),
  slug: z
    .string()
    .trim()
    .min(1, { error: "URL 标识不能为空" })
    .max(50, { error: "URL 标识不能超过 50 个字符" })
    .regex(/^[a-z0-9-]+$/, {
      error: "URL 标识只能包含小写字母、数字和短横线",
    }),
  description: z
    .string()
    .trim()
    .max(500, { error: "描述不能超过 500 个字符" })
    .optional()
    .or(z.literal("")),
});

export type CategoryFormState =
  | {
      errors?: {
        name?: string[];
        slug?: string[];
        description?: string[];
      };
      message?: string;
    }
  | undefined;
