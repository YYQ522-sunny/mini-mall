import { prisma } from "@/lib/prisma";

export function getOrdersByUserId(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: { select: { slug: true } } } }, user: true },
  });
}
