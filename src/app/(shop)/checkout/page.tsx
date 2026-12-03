"use client";

import { useActionState } from "react";
import Link from "next/link";
import { placeOrderAction } from "@/actions/checkout.actions";

export default function CheckoutPage() {
  const [state, action, pending] = useActionState(placeOrderAction, undefined);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">结算</h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* 表单 */}
          <div className="lg:col-span-2">
            <form action={action} className="space-y-4 rounded-lg border border-gray-200 bg-white p-6">
              <div>
                <label htmlFor="shippingName" className="mb-1 block text-sm font-medium text-gray-700">
                  收货人姓名
                </label>
                <input
                  id="shippingName"
                  name="shippingName"
                  type="text"
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                />
                {state?.errors?.shippingName && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.shippingName[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="shippingAddress" className="mb-1 block text-sm font-medium text-gray-700">
                  收货地址
                </label>
                <input
                  id="shippingAddress"
                  name="shippingAddress"
                  type="text"
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                />
                {state?.errors?.shippingAddress && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.shippingAddress[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="shippingCity" className="mb-1 block text-sm font-medium text-gray-700">
                    城市
                  </label>
                  <input
                    id="shippingCity"
                    name="shippingCity"
                    type="text"
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                  />
                  {state?.errors?.shippingCity && (
                    <p className="mt-1 text-sm text-red-600">{state.errors.shippingCity[0]}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="shippingPostalCode" className="mb-1 block text-sm font-medium text-gray-700">
                    邮编
                  </label>
                  <input
                    id="shippingPostalCode"
                    name="shippingPostalCode"
                    type="text"
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                  />
                  {state?.errors?.shippingPostalCode && (
                    <p className="mt-1 text-sm text-red-600">{state.errors.shippingPostalCode[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="shippingPhone" className="mb-1 block text-sm font-medium text-gray-700">
                  联系电话
                </label>
                <input
                  id="shippingPhone"
                  name="shippingPhone"
                  type="tel"
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                />
                {state?.errors?.shippingPhone && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.shippingPhone[0]}</p>
                )}
              </div>

              {state?.message && <p className="text-sm text-red-600">{state.message}</p>}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                >
                  {pending ? "提交中..." : "提交订单"}
                </button>
                <Link
                  href="/cart"
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-center text-sm font-medium text-gray-900 hover:bg-gray-50"
                >
                  返回购物车
                </Link>
              </div>
            </form>
          </div>

          {/* 订单摘要 */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">订单摘要</h2>
            <p className="text-sm text-gray-600">在此页面填写收货地址，然后提交订单。</p>
            <p className="mt-2 text-sm text-gray-600">系统将进行 90% 概率的支付模拟（演示失败流程）。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
