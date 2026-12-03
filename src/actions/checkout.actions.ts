"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { CheckoutFormSchema, type CheckoutFormState } from "@/lib/validation/checkout";
import { getMembershipLevel, getDiscountRate } from "@/lib/membership";
import { simulatePayment } from "@/lib/payment";

export async function placeOrderAction(
  _prevState: CheckoutFormState,
  formData: FormData
): Promise<CheckoutFormState> {
  const session = await requireUser();

  const validatedFields = CheckoutFormSchema.safeParse({
    shippingName: formData.get("shippingName"),
    shippingAddress: formData.get("shippingAddress"),
    shippingCity: formData.get("shippingCity"),
    shippingPostalCode: formData.get("shippingPostalCode"),
    shippingPhone: formData.get("shippingPhone"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const shippingData = validatedFields.data;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: session.userId },
        include: { items: { include: { product: true } } },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("购物车为空");
      }

      for (const item of cart.items) {
        if (item.quantity > item.product.stock) {
          throw new Error(`${item.product.name} 库存不足`);
        }
      }

      const user = await tx.user.findUniqueOrThrow({ where: { id: session.userId } });
      const discountRate = getDiscountRate(user.membershipLevel);
      const subtotalCents = cart.items.reduce(
        (sum, item) => sum + item.product.priceCents * item.quantity,
        0
      );
      const totalCents = Math.round(subtotalCents * discountRate);
      const discountCents = subtotalCents - totalCents;

      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session.userId,
          subtotalCents,
          membershipLevel: user.membershipLevel,
          discountRate,
          discountCents,
          totalCents,
          shippingCents: 0,
          shippingName: shippingData.shippingName,
          shippingAddress: shippingData.shippingAddress,
          shippingCity: shippingData.shippingCity,
          shippingPostalCode: shippingData.shippingPostalCode,
          shippingPhone: shippingData.shippingPhone,
          items: {
            createMany: {
              data: cart.items.map((item) => ({
                productNameSnapshot: item.product.name,
                unitPriceCents: item.product.priceCents,
                quantity: item.quantity,
                productId: item.productId,
              })),
            },
          },
        },
        include: { items: true },
      });

      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return created;
    });

    const paymentResult = await simulatePayment();

    if (paymentResult.success) {
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: { paymentStatus: "SUCCEEDED", status: "PAID" },
        });

        const user = await tx.user.findUniqueOrThrow({ where: { id: session.userId } });
        const newTotalSpentCents = user.totalSpentCents + order.totalCents;
        const newMembershipLevel = getMembershipLevel(newTotalSpentCents);

        await tx.user.update({
          where: { id: session.userId },
          data: {
            totalSpentCents: newTotalSpentCents,
            membershipLevel: newMembershipLevel,
          },
        });
      });
    } else {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED", status: "PAYMENT_FAILED" },
      });

      for (const item of order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    redirect(`/orders/${order.id}`);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "下单失败，请重试" };
  }
}
