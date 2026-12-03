"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validation/review";

export async function submitReviewAction(formData: FormData) {
  const session = await requireUser();

  const productId = formData.get("productId") as string;
  const rating = parseInt(formData.get("rating") as string);
  const content = formData.get("content") as string;

  try {
    // Validate input
    const validated = reviewSchema.parse({ rating, content });

    // Check if user has purchased this product
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId: session.userId,
        },
      },
    });

    if (!orderItem) {
      return {
        errors: {
          general: ["只有购买过此商品的用户才能评价"],
        },
      };
    }

    // Create review
    await prisma.review.create({
      data: {
        userId: session.userId,
        productId,
        rating: validated.rating,
        content: validated.content,
      },
    });

    // Get product slug to revalidate the correct path
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { slug: true },
    });

    if (product) {
      revalidatePath(`/products/${product.slug}`);
    }

    return { success: true };
  } catch (error) {
    if (error instanceof Error) {
      return {
        errors: {
          general: [error.message],
        },
      };
    }
    return {
      errors: {
        general: ["评价提交失败，请重试"],
      },
    };
  }
}
