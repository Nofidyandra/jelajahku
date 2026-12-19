import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, max = 5, interactive = false, onChange }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Rating ${rating} dari ${max} bintang`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const starValue = idx + 1;
        const filled = starValue <= Math.round(rating);

        if (interactive) {
          return (
            <button
              key={starValue}
              type="button"
              onClick={() => onChange?.(starValue)}
              aria-label={`Beri ${starValue} bintang`}
              className="rounded p-0.5 focus:outline-none focus:ring-2 focus:ring-accent-500"
            >
              <Star
                className={`h-5 w-5 transition ${
                  filled ? 'fill-accent-500 text-accent-500' : 'text-slate-300 hover:text-accent-400'
                }`}
              />
            </button>
          );
        }

        return (
          <Star
            key={starValue}
            className={`h-4 w-4 ${filled ? 'fill-accent-500 text-accent-500' : 'text-slate-300'}`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}