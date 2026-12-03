import { notFound } from "next/navigation";
import { getCategoryById } from "@/lib/data/category";
import { updateCategoryAction } from "@/actions/category.actions";
import { CategoryForm } from "@/components/admin/CategoryForm";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    notFound();
  }

  const updateActionWithId = updateCategoryAction.bind(null, category.id);

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-lg font-semibold text-gray-900">编辑分类</h1>
      <CategoryForm
        action={updateActionWithId}
        defaultValues={{
          name: category.name,
          slug: category.slug,
          description: category.description,
        }}
        submitLabel="保存修改"
      />
    </div>
  );
}
