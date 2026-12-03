interface Review {
  id: string;
  rating: number;
  content: string;
  createdAt: Date;
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}

interface ReviewListProps {
  reviews: Review[];
}

export function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        暂无评价，成为第一个评价者吧！
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-lg border border-gray-200 p-4">
          {/* 用户和星级 */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-medium text-gray-900">
                {review.user.name || review.user.email}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(review.createdAt).toLocaleDateString("zh-CN")}
              </p>
            </div>
            <div className="text-yellow-400 text-sm">
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </div>
          </div>

          {/* 评价内容 */}
          <p className="text-gray-700 text-sm">{review.content}</p>
        </div>
      ))}
    </div>
  );
}
