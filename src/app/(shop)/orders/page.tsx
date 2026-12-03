import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getOrdersByUserId } from "@/lib/data/order";

const statusLabel = {
  PENDING: "待支付",
  PAID: "已支付",
  PAYMENT_FAILED: "支付失败",
  SHIPPED: "已发货",
  DELIVERED: "已送达",
  CANCELLED: "已取消",
};

export default async function OrdersPage() {
  const session = await requireUser();
  const orders = await getOrdersByUserId(session.userId);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">订单</h1>

        {orders.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white py-16 text-center">
            <p className="mb-4 text-gray-500">暂无订单</p>
            <Link href="/products" className="text-gray-900 hover:underline">
              去逛逛商品
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block rounded-lg border border-gray-200 bg-white p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900">{order.orderNumber}</h2>
                    <p className="text-sm text-gray-600">
                      {order.items.length} 件商品 · 总计 ¥{(order.totalCents / 100).toFixed(2)}
                    </p>
                    {order.discountCents > 0 && (
                      <p className="text-sm text-green-600">
                        会员折扣 ¥{(order.discountCents / 100).toFixed(2)}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {statusLabel[order.status as keyof typeof statusLabel] || order.status}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
