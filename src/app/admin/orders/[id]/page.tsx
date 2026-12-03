import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/data/order";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";

type Params = Promise<{ id: string }>;

export default async function AdminOrderDetailPage(props: { params: Params }) {
  const { id } = await props.params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">{order.orderNumber}</h1>

      {/* 订单状态 */}
      <div className="mb-6 rounded-lg bg-blue-50 p-4">
        <p className="mb-3 text-sm font-medium text-gray-700">订单状态管理</p>
        <OrderStatusForm orderId={order.id} currentStatus={order.status} />
      </div>

      {/* 顾客信息 */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">顾客信息</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <p>
            <span className="font-medium">邮箱：</span>
            {order.user.email}
          </p>
          <p>
            <span className="font-medium">姓名：</span>
            {order.user.name || "-"}
          </p>
          <p>
            <span className="font-medium">会员等级：</span>
            {order.membershipLevel}
          </p>
        </div>
      </div>

      {/* 商品列表 */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">商品</h2>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between border-b border-gray-100 py-3 last:border-0">
              <div>
                <p className="font-medium text-gray-900">{item.productNameSnapshot}</p>
                <p className="text-sm text-gray-600">
                  ¥{(item.unitPriceCents / 100).toFixed(2)} × {item.quantity}
                </p>
              </div>
              <p className="font-medium text-gray-900">¥{((item.unitPriceCents * item.quantity) / 100).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 收货信息 */}
      <div className="mb-6 rounded-lg bg-gray-50 p-6">
        <h2 className="mb-4 font-semibold text-gray-900">收货信息</h2>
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
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">费用明细</h2>
        <div className="space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>商品小计</span>
            <span>¥{(order.subtotalCents / 100).toFixed(2)}</span>
          </div>
          {order.discountCents > 0 && (
            <div className="flex justify-between text-green-600">
              <span>会员折扣 ({(order.discountRate * 100).toFixed(0)}%)</span>
              <span>-¥{(order.discountCents / 100).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-200 pt-3 text-lg font-bold">
            <span>应付金额</span>
            <span>¥{(order.totalCents / 100).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
