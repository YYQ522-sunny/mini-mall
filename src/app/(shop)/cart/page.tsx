import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCartByUserId } from "@/lib/data/cart";
import { CartItemRow } from "@/components/cart/CartItemRow";

export default async function CartPage() {
  const session = await requireUser();
  const cart = await getCartByUserId(session.userId);
  const items = cart?.items ?? [];

  const totalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">购物车</h1>

        {items.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white py-16 text-center">
            <p className="mb-4 text-gray-500">购物车是空的</p>
            <Link href="/products" className="text-gray-900 hover:underline">
              去逛逛商品
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-4 py-2 font-medium">商品</th>
                  <th className="px-4 py-2 font-medium">单价</th>
                  <th className="px-4 py-2 font-medium">数量</th>
                  <th className="px-4 py-2 font-medium">小计</th>
                  <th className="px-4 py-2 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-4">
              <Link href="/products" className="text-sm text-gray-600 hover:text-gray-900">
                ← 继续购物
              </Link>
              <div className="flex items-center gap-4">
                <span className="text-lg font-bold text-gray-900">
                  总计：¥{(totalCents / 100).toFixed(2)}
                </span>
                <Link
                  href="/checkout"
                  className="rounded-lg bg-gray-900 px-6 py-2 text-sm font-semibold text-white hover:bg-gray-700"
                >
                  提交订单
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
