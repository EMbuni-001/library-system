
import React from 'react';
import { StarIcon } from './Icons';

export default function StarRating({ rating = 0, onChange, readonly = false, size = 'w-5 h-5' }) {
  return (
    <div className="inline-flex items-center gap-1" role={readonly ? 'img' : 'group'} aria-label={`Rating: ${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((starValue) => {
        const filled = starValue <= Math.round(rating);
        if (readonly) {
          return (
            <StarIcon
              key={starValue}
              className={`${size} ${filled ? 'text-amber-500' : 'text-gray-300 dark:text-gray-600'}`}
              filled={filled}
            />
          );
        }

        return (
          <button
            key={starValue}
            type="button"
            onClick={() => onChange && onChange(starValue)}
            aria-label={`Rate ${starValue} out of 5 stars`}
            className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-sage transition transform hover:scale-110"
          >
            <StarIcon
              className={`${size} ${filled ? 'text-amber-500' : 'text-gray-300 dark:text-gray-600'}`}
              filled={filled}
            />
          </button>
        );
      })}
    </div>
  );
}