"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@/types";

const UpdateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "PAYMENT_FAILED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export async function updateOrderStatusAction(
  orderId: string,
  status: string
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin();

  const parsed = UpdateOrderStatusSchema.safeParse({ status });
  if (!parsed.success) {
    return { error: "订单状态不合法" };
  }

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: parsed.data.status as OrderStatus },
    });
  } catch {
    return { error: "订单状态更新失败" };
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}
