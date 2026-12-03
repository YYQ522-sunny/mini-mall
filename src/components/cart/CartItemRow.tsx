"use client";

import { useState, useTransition } from "react";
import type { CartItem, Product } from "@prisma/client";
import { updateCartItemAction, removeCartItemAction } from "@/actions/cart.actions";

type CartItemRowProps = {
  item: CartItem & { product: Product };
};

export function CartItemRow({ item }: CartItemRowProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleQuantityChange(newQuantity: number) {
    if (newQuantity < 1) return;
    setError(null);
    startTransition(async () => {
      const result = await updateCartItemAction(item.id, newQuantity);
      if (result?.error) setError(result.error);
    });
  }

  function handleRemove() {
    setError(null);
    startTransition(async () => {
      const result = await removeCartItemAction(item.id);
      if (result?.error) setError(result.error);
    });
  }

  const unitPrice = (item.product.priceCents / 100).toFixed(2);
  const subtotal = ((item.product.priceCents * item.quantity) / 100).toFixed(2);

  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src={item.product.imageUrl || ""}
            alt={item.product.name}
            className="h-16 w-16 rounded object-cover bg-gray-100"
          />
          <div>
            <p className="font-medium text-gray-900">{item.product.name}</p>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-gray-700">¥{unitPrice}</td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={pending || item.quantity <= 1}
            className="h-7 w-7 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-40"
          >
            −
          </button>
          <span className="w-8 text-center text-sm">{item.quantity}</span>
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            disabled={pending}
            className="h-7 w-7 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-40"
          >
            +
          </button>
        </div>
      </td>
      <td className="px-4 py-4 font-medium text-gray-900">¥{subtotal}</td>
      <td className="px-4 py-4">
        <button
          onClick={handleRemove}
          disabled={pending}
          className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          删除
        </button>
      </td>
    </tr>
  );
}
