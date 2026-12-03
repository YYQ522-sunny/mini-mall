import { notFound } from "next/navigation";
import { getCategories } from "@/lib/data/category";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

type Params = Promise<{ id: string }>;

export default async function EditProductPage(props: { params: Params }) {
  const { id } = await props.params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
    }),
    getCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-lg font-semibold text-gray-900">编辑商品</h1>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}
