"use client";

import { useTransition } from "react";
import { updateOrderStatusAction } from "@/actions/order.actions";

const statusLabel = {
  PENDING: "待支付",
  PAID: "已支付",
  PAYMENT_FAILED: "支付失败",
  SHIPPED: "已发货",
  DELIVERED: "已送达",
  CANCELLED: "已取消",
};

const statusOptions = ["PENDING", "PAID", "PAYMENT_FAILED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleStatusChange(newStatus: string) {
    startTransition(async () => {
      await updateOrderStatusAction(orderId, newStatus);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentStatus}
        onChange={(e) => handleStatusChange(e.target.value)}
        disabled={pending}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none disabled:opacity-50"
      >
        {statusOptions.map((status) => (
          <option key={status} value={status}>
            {statusLabel[status as keyof typeof statusLabel]}
          </option>
        ))}
      </select>
      {pending && <span className="text-xs text-gray-500">更新中...</span>}
    </div>
  );
}
