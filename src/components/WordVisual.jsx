import React, { useState } from 'react';
import { getWordImageUrl } from '../utils/wordImages';

const SIZE_CLASSES = {
  sm: {
    box: 'w-16 h-16 rounded-xl',
    emoji: 'text-4xl leading-none',
  },
  md: {
    box: 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl',
    emoji: 'text-6xl leading-none',
  },
  lg: {
    box: 'w-36 h-36 sm:w-44 sm:h-44 rounded-3xl',
    emoji: 'text-7xl sm:text-8xl leading-none',
  },
};

/**
 * Renders a real photo for a vocabulary word when available in wordImagesManifest,
 * falling back cleanly to the word's emoji if no photo exists or loading fails.
 */
export default function WordVisual({
  word,
  emoji = '⭐',
  alt,
  size = 'md',
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const imgUrl = getWordImageUrl(word);
  const imgError = Boolean(imgUrl && failedSrc === imgUrl);
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (imgUrl && !imgError) {
    return (
      <div
        className={`${dims.box} overflow-hidden bg-white border-2 border-slate-200/80 shadow-sm flex items-center justify-center shrink-0 ${className}`}
      >
        <img
          src={imgUrl}
          alt={alt || word || 'Word illustration'}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(imgUrl)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <span
      className={`${dims.emoji} inline-flex items-center justify-center select-none ${className}`}
      role="img"
      aria-label={alt || word || 'emoji'}
    >
      {emoji || '⭐'}
    </span>
  );
}
