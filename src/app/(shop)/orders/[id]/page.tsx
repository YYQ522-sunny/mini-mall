import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getOrderById } from "@/lib/data/order";

type Params = Promise<{ id: string }>;

const statusLabel = {
  PENDING: "待支付",
  PAID: "已支付",
  PAYMENT_FAILED: "支付失败",
  SHIPPED: "已发货",
  DELIVERED: "已送达",
  CANCELLED: "已取消",
};

export default async function OrderDetailPage(props: { params: Params }) {
  const session = await requireUser();
  const { id } = await props.params;
  const order = await getOrderById(id);

  if (!order || order.userId !== session.userId) {
    notFound();
  }

  const statusColor = {
    PENDING: "text-yellow-600",
    PAID: "text-blue-600",
    PAYMENT_FAILED: "text-red-600",
    SHIPPED: "text-green-600",
    DELIVERED: "text-green-700",
    CANCELLED: "text-gray-600",
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <Link href="/orders" className="text-sm text-gray-600 hover:text-gray-900 mb-6 inline-block">
          ← 返回订单列表
        </Link>

        <div className="rounded-lg border border-gray-200 bg-white p-8">
          {/* 订单头 */}
          <div className="mb-6 border-b border-gray-200 pb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{order.orderNumber}</h1>
                <p className="mt-1 text-sm text-gray-600">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-semibold ${statusColor[order.status as keyof typeof statusColor] || "text-gray-600"}`}>
                  {statusLabel[order.status as keyof typeof statusLabel] || order.status}
                </p>
                {order.paymentStatus === "SUCCEEDED" && (
                  <p className="mt-1 text-sm text-green-600">支付成功</p>
                )}
                {order.paymentStatus === "FAILED" && (
                  <p className="mt-1 text-sm text-red-600">支付失败</p>
                )}
              </div>
            </div>
          </div>

          {/* 商品列表 */}
          <div className="mb-6">
            <h2 className="mb-4 font-semibold text-gray-900">商品</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-gray-100 py-3 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{item.productNameSnapshot}</p>
                    <p className="text-sm text-gray-600">¥{(item.unitPriceCents / 100).toFixed(2)} × {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-medium text-gray-900">¥{((item.unitPriceCents * item.quantity) / 100).toFixed(2)}</p>
                    {order.status === "DELIVERED" && (
                      <Link
                        href={`/products/${item.product.slug}#reviews`}
                        className="text-sm text-blue-600 hover:underline whitespace-nowrap"
                      >
                        评价
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 收货信息 */}
          <div className="mb-6 rounded-lg bg-gray-50 p-4">
            <h2 className="mb-3 font-semibold text-gray-900">收货信息</h2>
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <span className="font-medium">收货人：</span>
                {order.shippingName}
              </p>
              <p>
                <span className="font-medium">地址：</span>
                {order.shippingCity} {order.shippingAddress}
              </p>
              <p>
                <span className="font-medium">邮编：</span>
                {order.shippingPostalCode}
              </p>
              <p>
                <span className="font-medium">电话：</span>
                {order.shippingPhone}
              </p>
            </div>
          </div>

          {/* 费用明细 */}
          <div className="space-y-3 border-t border-gray-200 pt-6">
            <div className="flex justify-between">
              <span className="text-gray-600">商品小计</span>
              <span className="text-gray-900">¥{(order.subtotalCents / 100).toFixed(2)}</span>
            </div>
            {order.discountCents > 0 && (
              <>
                <div className="flex justify-between text-green-600">
                  <span>
                    会员折扣 ({(order.discountRate * 100).toFixed(0)}%)
                  </span>
                  <span>-¥{(order.discountCents / 100).toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-3 text-lg font-bold">
              <span>应付金额</span>
              <span>¥{(order.totalCents / 100).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
