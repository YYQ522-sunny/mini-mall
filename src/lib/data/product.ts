import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const ITEMS_PER_PAGE = 12;

export async function getPaginatedProducts(
  q?: string,
  categorySlug?: string,
  page: number = 1
) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(q && {
      OR: [{ name: { contains: q } }, { description: { contains: q } }],
    }),
    ...(categorySlug && { category: { slug: categorySlug } }),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    total,
    pageCount: Math.ceil(total / ITEMS_PER_PAGE),
    currentPage: page,
  };
}

export function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
}
