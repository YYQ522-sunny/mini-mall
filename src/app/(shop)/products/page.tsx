import Link from "next/link";
import { getCategories } from "@/lib/data/category";
import { getPaginatedProducts } from "@/lib/data/product";
import { ProductCard } from "@/components/shop/ProductCard";

type SearchParams = Promise<{
  q?: string;
  category?: string;
  page?: string;
}>;

export default async function ProductsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const q = searchParams.q || "";
  const categorySlug = searchParams.category;
  const page = parseInt(searchParams.page || "1");

  const [{ items, pageCount, currentPage }, categories] = await Promise.all([
    getPaginatedProducts(q || undefined, categorySlug, page),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-blue-50">
      {/* 搜索和筛选栏 */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-6 space-y-4">
          {/* 搜索框 */}
          <form method="GET" className="flex gap-2">
            <input
              type="text"
              name="q"
              placeholder="搜索商品..."
              defaultValue={q}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              搜索
            </button>
            {q && (
              <Link
                href="/products"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                清除
              </Link>
            )}
          </form>

          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-2">
            <Link
              href="/products"
              className={`rounded-full px-4 py-1 text-sm font-medium transition-colors ${
                !categorySlug
                  ? "bg-gray-900 text-white"
                  : "border border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              全部分类
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className={`rounded-full px-4 py-1 text-sm font-medium transition-colors ${
                  categorySlug === cat.slug
                    ? "bg-gray-900 text-white"
                    : "border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 商品网格 */}
      <div className="mx-auto max-w-6xl px-6 py-8">
        {items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">未找到商品</p>
            <Link href="/products" className="text-gray-900 hover:underline">
              返回全部商品
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* 分页 */}
            {pageCount > 1 && (
              <div className="flex items-center justify-center gap-2">
                {currentPage > 1 && (
                  <Link
                    href={`/products?${new URLSearchParams({
                      ...(q && { q }),
                      ...(categorySlug && { category: categorySlug }),
                      page: String(currentPage - 1),
                    }).toString()}`}
                    className="rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
                  >
                    上一页
                  </Link>
                )}
                <span className="text-sm text-gray-600">
                  第 {currentPage} / {pageCount} 页
                </span>
                {currentPage < pageCount && (
                  <Link
                    href={`/products?${new URLSearchParams({
                      ...(q && { q }),
                      ...(categorySlug && { category: categorySlug }),
                      page: String(currentPage + 1),
                    }).toString()}`}
                    className="rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
                  >
                    下一页
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
