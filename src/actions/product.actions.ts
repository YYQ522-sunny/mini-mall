"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductFormSchema, type ProductFormState } from "@/lib/validation/product";

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const validatedFields = ProductFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    priceCents: parseInt(formData.get("priceCents") as string),
    stock: parseInt(formData.get("stock") as string),
    categoryId: formData.get("categoryId"),
    isActive: formData.get("isActive") === "on",
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  try {
    await prisma.product.create({
      data: validatedFields.data,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Unique constraint failed")
    ) {
      return { message: "该 slug 已存在" };
    }
    throw error;
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProductAction(
  productId: string,
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const validatedFields = ProductFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    priceCents: parseInt(formData.get("priceCents") as string),
    stock: parseInt(formData.get("stock") as string),
    categoryId: formData.get("categoryId"),
    isActive: formData.get("isActive") === "on",
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  try {
    await prisma.product.update({
      where: { id: productId },
      data: validatedFields.data,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Unique constraint failed")
    ) {
      return { message: "该 slug 已存在" };
    }
    throw error;
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<{ error?: string }> {
  await requireAdmin();

  try {
    await prisma.product.delete({
      where: { id },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("delete on table")
    ) {
      return { error: "商品有订单记录，无法删除" };
    }
    throw error;
  }

  revalidatePath("/admin/products");
  return {};
}
