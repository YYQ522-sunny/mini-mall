import Link from "next/link";
import type { Product, Category } from "@prisma/client";

type ProductCardProps = {
  product: Product & { category: Category };
};

export function ProductCard({ product }: ProductCardProps) {
  const price = (product.priceCents / 100).toFixed(2);

  return (
    <Link href={`/products/${product.slug}`}>
      <div className="group cursor-pointer rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
        <div className="aspect-square bg-gray-100 overflow-hidden">
          <img
            src={product.imageUrl || ""}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        </div>
        <div className="p-4">
          <p className="text-xs text-gray-500 mb-1">{product.category.name}</p>
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
          <p className="text-sm text-gray-600 line-clamp-1 mb-3">{product.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-gray-900">¥{price}</span>
            <span className="text-xs text-gray-500">
              {product.stock > 0 ? "有货" : "缺货"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
