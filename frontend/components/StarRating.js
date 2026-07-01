export default function StarRating({ rating = 0, numReviews, size = 'sm' }) {
  const stars = [1, 2, 3, 4, 5];
  const sizeClass = size === 'lg' ? 'text-xl' : 'text-sm';

  return (
    <div className="flex items-center gap-1">
      <div className={`flex ${sizeClass} text-yellow-400`}>
        {stars.map((star) => (
          <span key={star}>{rating >= star ? '★' : rating >= star - 0.5 ? '⯪' : '☆'}</span>
        ))}
      </div>
      {typeof numReviews === 'number' && (
        <span className="text-xs text-gray-500">({numReviews})</span>
      )}
    </div>
  );
}
