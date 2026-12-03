"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CategoryFormSchema, type CategoryFormState } from "@/lib/validation/category";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "P2002"
  );
}

export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const validatedFields = CategoryFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, slug, description } = validatedFields.data;

  try {
    await prisma.category.create({
      data: { name, slug, description: description || null },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "分类名称或 URL 标识已存在，请换一个" };
    }
    throw error;
  }

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategoryAction(
  id: string,
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const validatedFields = CategoryFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, slug, description } = validatedFields.data;

  try {
    await prisma.category.update({
      where: { id },
      data: { name, slug, description: description || null },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "分类名称或 URL 标识已存在，请换一个" };
    }
    throw error;
  }

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();

  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    throw new Error("该分类下还有商品，不能删除");
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}
