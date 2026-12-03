"use client";

import { useState } from "react";
import { submitReviewAction } from "@/actions/review.actions";

interface ReviewFormProps {
  productId: string;
}

export function ReviewForm({ productId }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      formData.set("productId", productId);
      formData.set("rating", String(rating));

      const result = await submitReviewAction(formData);

      if (result?.success) {
        setRating(5);
        setIsOpen(false);
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else if (result?.errors?.general) {
        setError(result.errors.general[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交失败，请重试");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
      >
        评价商品
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">评价商品</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 星级选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择星级
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-3xl transition-colors ${
                        star <= rating ? "text-yellow-400" : "text-gray-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* 评价内容 */}
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                  评价内容（10-500个字符）
                </label>
                <textarea
                  id="content"
                  name="content"
                  required
                  minLength={10}
                  maxLength={500}
                  rows={4}
                  placeholder="请输入您的评价..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold focus:border-gray-500 focus:outline-none"
                />
              </div>

              {/* 错误信息 */}
              {error && (
                <div className="text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* 按钮 */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={pending}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {pending ? "提交中..." : "提交评价"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
