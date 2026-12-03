import Link from "next/link";
import { getCategories } from "@/lib/data/category";
import { createCategoryAction } from "@/actions/category.actions";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { DeleteCategoryButton } from "@/components/admin/DeleteCategoryButton";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-lg font-semibold text-gray-900">分类管理</h1>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">名称</th>
                <th className="px-4 py-2 font-medium">Slug</th>
                <th className="px-4 py-2 font-medium">商品数</th>
                <th className="px-4 py-2 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                    暂无分类，从下方表单创建第一个分类
                  </td>
                </tr>
              )}
              {categories.map((category) => (
                <tr key={category.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-2 text-gray-900">{category.name}</td>
                  <td className="px-4 py-2 text-gray-500">{category.slug}</td>
                  <td className="px-4 py-2 text-gray-500">{category._count.products}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/categories/${category.id}/edit`}
                        className="text-sm text-gray-600 hover:text-gray-900"
                      >
                        编辑
                      </Link>
                      <DeleteCategoryButton id={category.id} name={category.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="max-w-md">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">新增分类</h2>
        <CategoryForm action={createCategoryAction} submitLabel="创建分类" />
      </div>
    </div>
  );
}
