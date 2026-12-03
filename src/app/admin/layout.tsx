import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/actions/auth.actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <nav className="flex items-center gap-6">
            <span className="text-sm font-semibold text-gray-900">小晴的店 后台管理</span>
            <Link href="/admin/categories" className="text-sm text-gray-600 hover:text-gray-900">
              分类
            </Link>
            <Link href="/admin/products" className="text-sm text-gray-600 hover:text-gray-900">
              商品
            </Link>
            <Link href="/admin/orders" className="text-sm text-gray-600 hover:text-gray-900">
              订单
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{session.email}</span>
            <form action={logoutAction}>
              <button type="submit" className="text-sm text-gray-600 hover:text-gray-900">
                退出登录
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
