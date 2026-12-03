"use client";

import { useActionState } from "react";
import type { CategoryFormState } from "@/lib/validation/category";

type CategoryFormProps = {
  action: (state: CategoryFormState, formData: FormData) => Promise<CategoryFormState>;
  defaultValues?: { name: string; slug: string; description: string | null };
  submitLabel: string;
};

export function CategoryForm({ action, defaultValues, submitLabel }: CategoryFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
          分类名称
        </label>
        <input
          id="name"
          name="name"
          defaultValue={defaultValues?.name}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.name && <p className="mt-1 text-sm text-red-600">{state.errors.name[0]}</p>}
      </div>
      <div>
        <label htmlFor="slug" className="mb-1 block text-sm font-medium text-gray-700">
          URL 标识（slug，如 electronics）
        </label>
        <input
          id="slug"
          name="slug"
          defaultValue={defaultValues?.slug}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.slug && <p className="mt-1 text-sm text-red-600">{state.errors.slug[0]}</p>}
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-gray-700">
          描述（可选）
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={defaultValues?.description ?? ""}
          rows={3}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
        />
        {state?.errors?.description && (
          <p className="mt-1 text-sm text-red-600">{state.errors.description[0]}</p>
        )}
      </div>
      {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
      >
        {pending ? "保存中..." : submitLabel}
      </button>
    </form>
  );
}
