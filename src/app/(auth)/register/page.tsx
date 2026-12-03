"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth.actions";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <>
      <h1 className="mb-6 text-xl font-semibold text-gray-900">注册小晴的店</h1>
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
            姓名（可选）
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.name && (
            <p className="mt-1 text-sm text-red-600">{state.errors.name[0]}</p>
          )}
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
            邮箱
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.email && (
            <p className="mt-1 text-sm text-red-600">{state.errors.email[0]}</p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
            密码
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.password && (
            <p className="mt-1 text-sm text-red-600">{state.errors.password[0]}</p>
          )}
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-gray-700">
            确认密码
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.confirmPassword && (
            <p className="mt-1 text-sm text-red-600">{state.errors.confirmPassword[0]}</p>
          )}
        </div>
        {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {pending ? "注册中..." : "注册"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        已有账号？{" "}
        <Link href="/login" className="font-medium text-gray-900 hover:underline">
          直接登录
        </Link>
      </p>
    </>
  );
}
