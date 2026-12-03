import Link from "next/link";
import { prisma } from "@/lib/prisma";

const statusLabel = {
  PENDING: "待支付",
  PAID: "已支付",
  PAYMENT_FAILED: "支付失败",
  SHIPPED: "已发货",
  DELIVERED: "已送达",
  CANCELLED: "已取消",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-gray-900">订单管理</h1>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
            <tr>
              <th className="px-4 py-2 font-medium">订单号</th>
              <th className="px-4 py-2 font-medium">顾客</th>
              <th className="px-4 py-2 font-medium">总额</th>
              <th className="px-4 py-2 font-medium">订单状态</th>
              <th className="px-4 py-2 font-medium">支付状态</th>
              <th className="px-4 py-2 font-medium">创建时间</th>
              <th className="px-4 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  暂无订单
                </td>
              </tr>
            )}
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-2 font-medium text-gray-900">{order.orderNumber}</td>
                <td className="px-4 py-2 text-gray-600">{order.user.email}</td>
                <td className="px-4 py-2 text-gray-900">¥{(order.totalCents / 100).toFixed(2)}</td>
                <td className="px-4 py-2 text-gray-600">
                  {statusLabel[order.status as keyof typeof statusLabel] || order.status}
                </td>
                <td className="px-4 py-2 text-gray-600">
                  {order.paymentStatus === "SUCCEEDED" ? "已支付" : order.paymentStatus === "FAILED" ? "失败" : "待支付"}
                </td>
                <td className="px-4 py-2 text-gray-500">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-2">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    查看
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
