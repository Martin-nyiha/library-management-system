import { useState } from 'react';

export default function StarRating({ value = 0, onChange, size = 24 }) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === 'function';
  const shown = hover || Math.round(value);

  return (
    <span
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={`Rating: ${value} out of 5`}
      style={{ display: 'inline-flex', gap: 2 }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={interactive ? () => onChange(star) : undefined}
          onMouseEnter={interactive ? () => setHover(star) : undefined}
          onMouseLeave={interactive ? () => setHover(0) : undefined}
          style={{
            fontSize: size,
            lineHeight: 1,
            cursor: interactive ? 'pointer' : 'default',
            color: star <= shown ? '#f5a623' : '#c9c9c9',
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}