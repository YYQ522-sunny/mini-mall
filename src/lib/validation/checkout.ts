import * as z from "zod";

export const CheckoutFormSchema = z.object({
  shippingName: z.string().min(1, "请输入收货人姓名").max(50),
  shippingAddress: z.string().min(1, "请输入收货地址").max(200),
  shippingCity: z.string().min(1, "请输入城市").max(50),
  shippingPostalCode: z.string().min(1, "请输入邮编").max(20),
  shippingPhone: z.string().min(1, "请输入联系电话").max(20),
});

export type CheckoutFormState =
  | {
      errors?: {
        shippingName?: string[];
        shippingAddress?: string[];
        shippingCity?: string[];
        shippingPostalCode?: string[];
        shippingPhone?: string[];
      };
      message?: string;
    }
  | undefined;
