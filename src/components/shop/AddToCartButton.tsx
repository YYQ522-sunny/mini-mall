"use client";

import { useState, useTransition } from "react";
import { addToCartAction } from "@/actions/cart.actions";

export function AddToCartButton({ productId, outOfStock }: { productId: string; outOfStock: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function handleClick() {
    setMessage(null);
    startTransition(async () => {
      const result = await addToCartAction(productId, 1);
      if (result?.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: "已加入购物车" });
      }
    });
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={outOfStock || pending}
        className={`w-full rounded-lg py-3 text-lg font-semibold transition-colors ${
          outOfStock
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-50"
        }`}
      >
        {pending ? "添加中..." : "加入购物车"}
      </button>
      {message && (
        <p
          className={`mt-2 text-sm ${
            message.type === "error" ? "text-red-600" : "text-green-600"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
