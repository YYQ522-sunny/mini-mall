"use client";

import { useActionState } from "react";
import type { Category } from "@prisma/client";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import type { ProductFormState } from "@/lib/validation/product";

type ProductFormProps = {
  categories: Category[];
  product?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    priceCents: number;
    stock: number;
    categoryId: string;
    isActive: boolean;
  };
};

export function ProductForm({ categories, product }: ProductFormProps) {
  const action = product
    ? updateProductAction.bind(null, product.id)
    : createProductAction;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [state, formAction, pending] = useActionState<ProductFormState>(
    action as any,
    undefined
  ) as [ProductFormState, (payload: FormData) => void, boolean];

  const isEditing = !!product;

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
          商品名
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={product?.name}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.name && (
          <p className="mt-1 text-sm text-red-600">{state.errors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="slug" className="mb-1 block text-sm font-medium text-gray-700">
          Slug
        </label>
        <input
          id="slug"
          name="slug"
          type="text"
          required
          defaultValue={product?.slug}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.slug && (
          <p className="mt-1 text-sm text-red-600">{state.errors.slug[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-gray-700">
          描述
        </label>
        <textarea
          id="description"
          name="description"
          required
          defaultValue={product?.description}
          rows={3}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.description && (
          <p className="mt-1 text-sm text-red-600">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="priceCents" className="mb-1 block text-sm font-medium text-gray-700">
            价格（分）
          </label>
          <input
            id="priceCents"
            name="priceCents"
            type="number"
            required
            defaultValue={product?.priceCents}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.priceCents && (
            <p className="mt-1 text-sm text-red-600">{state.errors.priceCents[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="stock" className="mb-1 block text-sm font-medium text-gray-700">
            库存
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            required
            defaultValue={product?.stock}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
          />
          {state?.errors?.stock && (
            <p className="mt-1 text-sm text-red-600">{state.errors.stock[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-gray-700">
          分类
        </label>
        <select
          id="categoryId"
          name="categoryId"
          required
          defaultValue={product?.categoryId}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        >
          <option value="">选择分类</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {state?.errors?.categoryId && (
          <p className="mt-1 text-sm text-red-600">{state.errors.categoryId[0]}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          defaultChecked={product?.isActive ?? true}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
          上架
        </label>
      </div>

      {state?.message && <p className="text-sm text-red-600">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
      >
        {pending ? "保存中..." : isEditing ? "保存修改" : "创建商品"}
      </button>
    </form>
  );
}
