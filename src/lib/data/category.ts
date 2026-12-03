import { prisma } from "@/lib/prisma";

export function getCategories() {
  return prisma.category.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export function getCategoryById(id: string) {
  return prisma.category.findUnique({ where: { id } });
}
