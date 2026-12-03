import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/data/user";
import { MEMBERSHIP_TIERS, getDiscountRate } from "@/lib/membership";
import { notFound } from "next/navigation";

export default async function AccountPage() {
  const session = await requireUser();
  const user = await getUserById(session.userId);

  if (!user) {
    notFound();
  }

  const currentLevel = user.membershipLevel;
  const currentTierIndex = MEMBERSHIP_TIERS.findIndex((t) => t.level === currentLevel);
  const currentTier = MEMBERSHIP_TIERS[currentTierIndex];
  const discountRate = getDiscountRate(currentLevel);
  const discountPercent = Math.round((1 - discountRate) * 100);

  // 计算下一等级
  const nextTier = currentLevel < 3 ? MEMBERSHIP_TIERS[currentTierIndex - 1] : null;
  const remainingCents = nextTier ? Math.max(0, nextTier.minSpentCents - user.totalSpentCents) : 0;

  // 计算进度百分比
  let progressPercent = 0;
  if (nextTier) {
    const currentMinCents = currentTier.minSpentCents;
    const nextMinCents = nextTier.minSpentCents;
    const total = nextMinCents - currentMinCents;
    const spent = user.totalSpentCents - currentMinCents;
    progressPercent = Math.min(100, Math.round((spent / total) * 100));
  } else {
    progressPercent = 100;
  }

  return (
    <div className="min-h-screen bg-pink-50">
      <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">会员中心</h1>

      {/* 会员等级卡片 */}
      <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">当前等级</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">语晴等级</span>
            <span className="text-3xl font-bold text-blue-600">{currentLevel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">折扣率</span>
            <span className="text-lg font-semibold text-green-600">{Math.round(discountRate * 100)}折</span>
          </div>
          {discountPercent > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-gray-600">优惠力度</span>
              <span className="text-lg font-semibold text-orange-600">省 {discountPercent}%</span>
            </div>
          )}
        </div>
      </div>

      {/* 消费统计 */}
      <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">消费统计</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">累计消费金额</span>
            <span className="text-2xl font-bold text-gray-900">
              ¥{(user.totalSpentCents / 100).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* 等级进度 */}
      {nextTier ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 font-semibold text-gray-900">升级进度</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                距离等级 {nextTier.level} 还需
              </span>
              <span className="font-semibold text-gray-900">
                ¥{(remainingCents / 100).toFixed(2)}
              </span>
            </div>

            {/* 进度条 */}
            <div className="h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="text-center text-xs text-gray-500">
              {progressPercent}% 已完成
            </div>

            {/* 等级说明 */}
            <div className="mt-6 space-y-2 rounded-lg bg-gray-50 p-4 text-sm">
              <p className="font-semibold text-gray-900">等级说明</p>
              <div className="space-y-1 text-gray-600">
                <p>等级 0: ¥0 - ¥4,999 (无折扣)</p>
                <p>等级 1: ¥5,000 - ¥9,999 (9折)</p>
                <p>等级 2: ¥10,000 - ¥14,999 (8.5折)</p>
                <p>等级 3: ¥15,000+ (8折)</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-green-200 bg-green-50 p-6">
          <h2 className="mb-2 font-semibold text-green-900">🎉 已达最高等级</h2>
          <p className="text-sm text-green-700">
            您已达到等级 3 的最高等级，享受最大折扣 8 折！
          </p>
        </div>
      )}
      </div>
    </div>
  );
}
