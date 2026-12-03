import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/auth.actions";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/products" className="text-lg font-bold text-gray-900">
            小晴的店
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/products" className="text-gray-600 hover:text-gray-900">
              商品
            </Link>
            <Link href="/cart" className="text-gray-600 hover:text-gray-900">
              购物车
            </Link>
            {session && (
              <>
                <Link href="/orders" className="text-gray-600 hover:text-gray-900">
                  订单
                </Link>
                <Link href="/account" className="text-gray-600 hover:text-gray-900">
                  会员中心
                </Link>
              </>
            )}
            {session ? (
              <>
                <span className="text-gray-500">{session.email}</span>
                <form action={logoutAction}>
                  <button type="submit" className="text-gray-600 hover:text-gray-900">
                    退出登录
                  </button>
                </form>
              </>
            ) : (
              <Link href="/login" className="text-gray-600 hover:text-gray-900">
                登录
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
