"use client";

import { useState, useTransition } from "react";
import { deleteCategoryAction } from "@/actions/category.actions";

export function DeleteCategoryButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    if (!confirm(`确定要删除分类"${name}"吗？`)) return;
    setError(null);
    startTransition(async () => {
      try {
        await deleteCategoryAction(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "删除失败");
      }
    });
  }

  return (
    <div>
      <button
        onClick={handleDelete}
        disabled={pending}
        className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        {pending ? "删除中..." : "删除"}
      </button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
