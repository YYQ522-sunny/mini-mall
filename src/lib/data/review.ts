import { prisma } from "@/lib/prisma";

export async function getProductReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserProductReview(userId: string, productId: string) {
  return prisma.review.findFirst({
    where: {
      userId,
      productId,
    },
  });
}
