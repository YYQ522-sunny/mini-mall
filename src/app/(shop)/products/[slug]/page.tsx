import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/lib/data/product";
import { getProductReviews } from "@/lib/data/review";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { ReviewForm } from "@/components/shop/ReviewForm";
import { ReviewList } from "@/components/shop/ReviewList";
import { getSession } from "@/lib/auth";

type Params = Promise<{ slug: string }>;

export default async function ProductDetailPage(props: { params: Params }) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const session = await getSession();
  const reviews = await getProductReviews(product.id);
  const price = (product.priceCents / 100).toFixed(2);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <Link href="/products" className="text-sm text-gray-600 hover:text-gray-900 mb-6 inline-block">
          ← 返回商品列表
        </Link>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 bg-white rounded-lg p-8">
          {/* 图片 */}
          <div className="flex items-center justify-center bg-gray-100 rounded-lg aspect-square">
            <img
              src={product.imageUrl || ""}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* 信息 */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">{product.category.name}</p>
              <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            </div>

            <p className="text-lg text-gray-700">{product.description}</p>

            <div className="space-y-2">
              <p className="text-4xl font-bold text-gray-900">¥{price}</p>
              <p className={`text-sm font-medium ${product.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                {product.stock > 0 ? `有货 (${product.stock}件)` : "缺货"}
              </p>
            </div>

            <div className="space-y-3 pt-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <AddToCartButton productId={product.id} outOfStock={product.stock === 0} />
                </div>
                <Link
                  href="/checkout"
                  className={`flex-1 rounded-lg py-3 text-center font-semibold transition-colors ${
                    product.stock === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  立即结账
                </Link>
              </div>
              <Link
                href="/products"
                className="block w-full rounded-lg border border-gray-300 py-3 text-center font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
              >
                继续购物
              </Link>
            </div>

            {/* 更多信息 */}
            <div className="border-t border-gray-200 pt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">SKU</span>
                <span className="text-gray-900 font-medium">{product.id.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">分类</span>
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="text-gray-900 font-medium hover:underline"
                >
                  {product.category.name}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 评价区域 */}
        <div id="reviews" className="mt-8 rounded-lg border border-gray-200 bg-white p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">用户评价</h2>
            {session && (
              <ReviewForm productId={product.id} />
            )}
          </div>

          {!session && (
            <div className="mb-6 rounded-lg bg-blue-50 p-4 text-center">
              <p className="text-sm text-gray-600 mb-2">请登录后评价商品</p>
              <Link
                href="/login"
                className="inline-block text-blue-600 hover:underline"
              >
                前往登录
              </Link>
            </div>
          )}

          <ReviewList reviews={reviews} />
        </div>
      </div>
    </div>
  );
}
