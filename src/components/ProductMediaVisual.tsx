import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Product } from '../types';

interface ProductMediaVisualProps {
  product: Pick<
    Product,
    'type' | 'categorySlug' | 'nameEn' | 'nameAr' | 'sku' | 'images' | 'colors' | 'weightLabel'
  >;
  imageIndex?: number;
  className?: string;
  showPendingNotice?: boolean;
}

export const ProductMediaVisual: React.FC<ProductMediaVisualProps> = ({
  product,
  imageIndex = 0,
  className = '',
  showPendingNotice = true,
}) => {
  const { lang } = useApp();
  const [imgError, setImgError] = useState(false);

  const imageUrl = product.images?.[imageIndex];
  const hasRealImage = Boolean(imageUrl) && !imgError;

  if (hasRealImage) {
    return (
      <img
        src={imageUrl}
        alt={lang === 'ar' ? product.nameAr : product.nameEn}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  const primaryColorHex = product.colors?.[0]?.hex || '#111310';
  const isLightGarment =
    primaryColorHex.toLowerCase() === '#f3f1ec' ||
    primaryColorHex.toLowerCase() === '#efece3' ||
    primaryColorHex.toLowerCase() === '#f4f3ee' ||
    primaryColorHex.toLowerCase() === '#d6d3cd';

  return (
    <div
      className={`relative w-full h-full bg-[#E9EAE4] flex flex-col items-center justify-between p-5 select-none overflow-hidden ${className}`}
    >
      <div className="w-full flex items-center justify-between text-[10px] font-mono tracking-wider text-[#858B82] uppercase">
        <span>{product.sku}</span>
        <span>{product.type === 'apparel' ? 'ACTIVEWEAR' : 'SUPPLEMENTS'}</span>
      </div>

      <div className="flex-1 flex items-center justify-center w-full py-2">
        {product.type === 'apparel' ? (
          <ApparelBlueprintSvg
            categorySlug={product.categorySlug}
            toneHex={primaryColorHex}
            isLight={isLightGarment}
          />
        ) : (
          <SupplementBlueprintSvg
            categorySlug={product.categorySlug}
            weightLabel={product.weightLabel}
          />
        )}
      </div>

      {showPendingNotice && (
        <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-[#111310]/10 text-[10px] text-[#858B82] tracking-wide">
          <span className="truncate font-mono uppercase">
            {lang === 'ar' ? 'أثلوتيكس · الدوحة' : 'ATHLOTEX · STUDIO SPEC'}
          </span>
        </div>
      )}
    </div>
  );
};

const ApparelBlueprintSvg: React.FC<{
  categorySlug: string;
  toneHex: string;
  isLight: boolean;
}> = ({ categorySlug, toneHex, isLight }) => {
  const strokeColor = isLight ? '#858B82' : '#111310';
  const fillColor = toneHex;

  if (categorySlug === 'shorts') {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36" aria-hidden="true">
        <path
          d="M42 36 L138 36 L146 132 L100 132 L90 88 L80 132 L34 132 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <line x1="42" y1="48" x2="138" y2="48" stroke="#C7F36B" strokeWidth="1.5" />
        <text
          x="90"
          y="72"
          textAnchor="middle"
          fill={isLight ? '#111310' : '#F4F3EE'}
          fontSize="8"
          fontWeight="700"
          letterSpacing="2"
        >
          ATHLOTEX
        </text>
      </svg>
    );
  }

  if (categorySlug === 'trousers' || categorySlug === 'pants') {
    return (
      <svg viewBox="0 0 180 200" className="w-36 h-40" aria-hidden="true">
        <path
          d="M48 22 L132 22 L138 176 L102 176 L90 82 L78 176 L42 176 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <line x1="48" y1="36" x2="132" y2="36" stroke="#C7F36B" strokeWidth="1.5" />
        <text
          x="114"
          y="64"
          textAnchor="middle"
          fill={isLight ? '#111310' : '#F4F3EE'}
          fontSize="7"
          fontWeight="700"
          letterSpacing="1.5"
        >
          ATX
        </text>
      </svg>
    );
  }

  if (categorySlug === 'caps') {
    return (
      <svg viewBox="0 0 180 140" className="w-36 h-28" aria-hidden="true">
        <path
          d="M36 86 C36 44 62 30 90 30 C118 30 144 44 144 86 L158 98 C134 108 86 106 36 92 Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
        />
        <text
          x="90"
          y="72"
          textAnchor="middle"
          fill={isLight ? '#111310' : '#C7F36B'}
          fontSize="9"
          fontWeight="700"
          letterSpacing="2"
        >
          ATHLOTEX
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 180" className="w-36 h-36" aria-hidden="true">
      <path
        d="M58 26 L74 26 C78 38 102 38 106 26 L122 26 L154 52 L140 82 L126 74 L126 154 L54 154 L54 74 L40 82 L26 52 Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="2"
      />
      {(categorySlug === 'polo' || categorySlug === 'polo-shirts') && (
        <line x1="90" y1="36" x2="90" y2="62" stroke="#C7F36B" strokeWidth="2" />
      )}
      <text
        x="90"
        y="86"
        textAnchor="middle"
        fill={isLight ? '#111310' : '#F4F3EE'}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2"
      >
        ATHLOTEX
      </text>
    </svg>
  );
};

const SupplementBlueprintSvg: React.FC<{ categorySlug: string; weightLabel: string }> = ({
  categorySlug,
  weightLabel,
}) => {
  if (categorySlug === 'protein-bars-snacks' || categorySlug === 'hydration-recovery') {
    return (
      <svg viewBox="0 0 180 140" className="w-36 h-28" aria-hidden="true">
        <rect x="26" y="38" width="128" height="64" rx="2" fill="#111310" stroke="#111310" strokeWidth="2" />
        <line x1="34" y1="48" x2="146" y2="48" stroke="#C7F36B" strokeWidth="2" />
        <text x="90" y="72" textAnchor="middle" fill="#F4F3EE" fontSize="10" fontWeight="700" letterSpacing="2">
          ATHLOTEX
        </text>
        <text x="90" y="88" textAnchor="middle" fill="#C7F36B" fontSize="7" letterSpacing="1.5">
          {weightLabel || 'PERFORMANCE'}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 180" className="w-32 h-36" aria-hidden="true">
      <rect x="44" y="20" width="72" height="18" rx="2" fill="#27272A" stroke="#111310" strokeWidth="1.5" />
      <rect x="36" y="38" width="88" height="122" rx="4" fill="#111310" stroke="#111310" strokeWidth="2" />
      <rect x="36" y="64" width="88" height="68" fill="#1A1D19" />
      <line x1="44" y1="64" x2="116" y2="64" stroke="#C7F36B" strokeWidth="2.5" />
      <text x="80" y="88" textAnchor="middle" fill="#F4F3EE" fontSize="9.5" fontWeight="800" letterSpacing="2">
        ATHLOTEX
      </text>
      <text x="80" y="103" textAnchor="middle" fill="#858B82" fontSize="6.5" letterSpacing="1.2">
        {categorySlug.replace(/-/g, ' ').toUpperCase()}
      </text>
      <text x="80" y="120" textAnchor="middle" fill="#C7F36B" fontSize="6.5" fontFamily="monospace">
        {weightLabel || 'LAB SERIES'}
      </text>
    </svg>
  );
};
