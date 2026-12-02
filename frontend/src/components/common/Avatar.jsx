import { useState } from 'react';
import { resolveAssetUrl } from '../../api/axios';
import { getInitials } from '../../utils/formatters';

const AVATAR_GRADIENTS = [
  'from-blue-600 to-cyan-500',
  'from-indigo-600 to-blue-500',
  'from-sky-600 to-teal-500',
  'from-blue-700 to-indigo-500',
  'from-cyan-600 to-blue-600',
];

function pickGradient(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export default function Avatar({ src, name, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const resolved = resolveAssetUrl(src);

  const sizeMap = {
    xs: 'h-7 w-7 text-[11px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const dims = sizeMap[size] || sizeMap.md;

  if (resolved && !imgError) {
    return (
      <img
        src={resolved}
        alt={name || 'Employee avatar'}
        onError={() => setImgError(true)}
        className={`${dims} rounded-xl object-cover ring-2 ring-white/80 dark:ring-slate-800 shrink-0 shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-xl bg-gradient-to-br ${pickGradient(
        name
      )} text-white font-bold flex items-center justify-center shrink-0 shadow-sm ring-2 ring-white/70 dark:ring-slate-800 ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
