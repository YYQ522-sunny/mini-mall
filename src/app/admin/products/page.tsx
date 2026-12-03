import Link from "next/link";
import { getCategories } from "@/lib/data/category";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    getCategories(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-lg font-semibold text-gray-900">商品管理</h1>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">分类</th>
                <th className="px-4 py-2 font-medium">价格</th>
                <th className="px-4 py-2 font-medium">库存</th>
                <th className="px-4 py-2 font-medium">状态</th>
                <th className="px-4 py-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                    暂无商品，从下方表单创建第一个商品
                  </td>
                </tr>
              )}
              {products.map((product) => (
                <tr key={product.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-2 text-gray-900">{product.name}</td>
                  <td className="px-4 py-2 text-gray-500">{product.category.name}</td>
                  <td className="px-4 py-2 text-gray-500">¥{(product.priceCents / 100).toFixed(2)}</td>
                  <td className="px-4 py-2 text-gray-500">{product.stock}</td>
                  <td className="px-4 py-2 text-gray-500">
                    {product.isActive ? "上架" : "下架"}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="text-sm text-gray-600 hover:text-gray-900"
                      >
                        编辑
                      </Link>
                      <DeleteProductButton id={product.id} name={product.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="max-w-md">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">新增商品</h2>
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
