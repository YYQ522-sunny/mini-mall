"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddToCartSchema, UpdateCartItemSchema } from "@/lib/validation/cart";

type CartActionResult = { error?: string; success?: boolean };

export async function addToCartAction(
  productId: string,
  quantity: number = 1
): Promise<CartActionResult> {
  const session = await requireUser();

  const parsed = AddToCartSchema.safeParse({ productId, quantity });
  if (!parsed.success) {
    return { error: "参数不合法" };
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
  });
  if (!product || !product.isActive) {
    return { error: "商品不存在或已下架" };
  }

  const cart = await prisma.cart.upsert({
    where: { userId: session.userId },
    update: {},
    create: { userId: session.userId },
  });

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
  });

  const desiredQuantity = (existingItem?.quantity ?? 0) + parsed.data.quantity;

  if (desiredQuantity > product.stock) {
    return { error: `库存不足，当前仅剩 ${product.stock} 件` };
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
    update: { quantity: desiredQuantity },
    create: { cartId: cart.id, productId: product.id, quantity: parsed.data.quantity },
  });

  revalidatePath("/cart");
  return { success: true };
}

export async function updateCartItemAction(
  itemId: string,
  quantity: number
): Promise<CartActionResult> {
  const session = await requireUser();

  const parsed = UpdateCartItemSchema.safeParse({ quantity });
  if (!parsed.success) {
    return { error: "数量不合法" };
  }

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });

  if (!item || item.cart.userId !== session.userId) {
    return { error: "购物车项不存在" };
  }

  if (parsed.data.quantity > item.product.stock) {
    return { error: `库存不足，当前仅剩 ${item.product.stock} 件` };
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: parsed.data.quantity },
  });

  revalidatePath("/cart");
  return { success: true };
}

export async function removeCartItemAction(itemId: string): Promise<CartActionResult> {
  const session = await requireUser();

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== session.userId) {
    return { error: "购物车项不存在" };
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  revalidatePath("/cart");
  return { success: true };
}
