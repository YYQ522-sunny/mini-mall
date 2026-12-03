import * as z from "zod";

export const ProductFormSchema = z.object({
  name: z.string().min(1, "商品名必填").max(100),
  slug: z
    .string()
    .min(1, "slug 必填")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "slug 仅支持小写字母、数字、连字符"),
  description: z.string().min(1, "商品描述必填").max(500),
  priceCents: z.number().int().min(1, "价格必须 > 0"),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1, "必须选择分类"),
  isActive: z.boolean().default(true),
});

export type ProductFormState =
  | {
      errors?: {
        name?: string[];
        slug?: string[];
        description?: string[];
        priceCents?: string[];
        stock?: string[];
        categoryId?: string[];
        isActive?: string[];
      };
      message?: string;
    }
  | undefined;
