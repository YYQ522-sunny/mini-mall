import * as z from "zod";

export const AddToCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(99),
});
