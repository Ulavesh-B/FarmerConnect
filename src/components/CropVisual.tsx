import React, { useState } from 'react';
import { Sprout, Wheat, Leaf, Sun, Droplets, Apple, Carrot, Package } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CropVisualProps {
  src: string | null;
  category: string;
  alt: string;
  className?: string;
}

const CATEGORY_STYLE: Record<string, { bg: string; fg: string; Icon: React.FC<{ className?: string }> }> = {
  Rice: { bg: 'from-[#E9F1EA] to-[#DCE8DE]', fg: 'text-[#1E5631]', Icon: Wheat },
  Wheat: { bg: 'from-[#FAF4DC] to-[#EFE2B2]', fg: 'text-[#7B5D0B]', Icon: Wheat },
  Maize: { bg: 'from-[#FCF6DF] to-[#F1E0A0]', fg: 'text-[#87640B]', Icon: Sun },
  Cotton: { bg: 'from-[#F1F4F2] to-[#E3EAE5]', fg: 'text-[#395343]', Icon: Leaf },
  Tomato: { bg: 'from-[#F7EAE6] to-[#EEDAD3]', fg: 'text-[#8C3724]', Icon: Apple },
  Onion: { bg: 'from-[#F2EAF1] to-[#E6D9E4]', fg: 'text-[#6A355F]', Icon: Sprout },
  Potato: { bg: 'from-[#F3EEE4] to-[#E6DCCB]', fg: 'text-[#6B5434]', Icon: Package },
  Sugarcane: { bg: 'from-[#E8F2E7] to-[#D4E6D3]', fg: 'text-[#205932]', Icon: Droplets },
  Pulses: { bg: 'from-[#F5EEDE] to-[#E8DCC3]', fg: 'text-[#6F5519]', Icon: Sprout },
  Fruits: { bg: 'from-[#EEF4E5] to-[#DFECCB]', fg: 'text-[#3C6621]', Icon: Apple },
  Vegetables: { bg: 'from-[#E6F1E8] to-[#D3E5D6]', fg: 'text-[#1E5631]', Icon: Carrot },
  'Other crops': { bg: 'from-[#ECF0EC] to-[#DCE4DC]', fg: 'text-[#3F5345]', Icon: Leaf },
};

export const CropVisual: React.FC<CropVisualProps> = ({ src, category, alt, className = 'w-full aspect-[4/3]' }) => {
  const [failed, setFailed] = useState(false);
  const { tCategory } = useLanguage();
  const style = CATEGORY_STYLE[category] ?? CATEGORY_STYLE['Other crops'];
  const Icon = style.Icon;

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#E6F0E8] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-gradient-to-br ${style.bg} ${style.fg} ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-current/15 bg-white/60">
        <Icon className="h-7 w-7 stroke-[1.6]" />
      </div>
      <span className="text-xs font-medium tracking-wide opacity-80">{tCategory(category)}</span>
    </div>
  );
};
