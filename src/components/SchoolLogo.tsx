interface SchoolLogoProps {
  logoDataUrl?: string;
  schoolName: string;
  size?: 'sm' | 'md' | 'lg';
}

export function SchoolLogo({
  logoDataUrl,
  schoolName,
  size = 'md',
}: SchoolLogoProps) {
  const sizeClasses =
    size === 'lg'
      ? 'w-24 h-24 rounded-2xl p-2'
      : size === 'sm'
        ? 'w-9 h-9 rounded-lg p-1'
        : 'w-14 h-14 rounded-xl p-1.5';

  if (logoDataUrl) {
    return (
      <div
        className={`${sizeClasses} bg-white border border-[#D8E3F4] flex items-center justify-center overflow-hidden shrink-0 shadow-xs`}
      >
        <img
          src={logoDataUrl}
          alt={`Logo ${schoolName}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses} bg-white border border-[#DBEAFE] flex items-center justify-center shrink-0 shadow-sm`}
      aria-label={`Lambang resmi ${schoolName}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        role="img"
        aria-label={`Logo ${schoolName}`}
      >
        {/* Outer Gold & Navy Shield */}
        <path
          d="M60 8 L102 22 V56 C102 82 84 102 60 112 C36 102 18 82 18 56 V22 Z"
          fill="#142850"
          stroke="#D4A017"
          strokeWidth="4"
        />
        {/* Inner Light Blue Accent Shield */}
        <path
          d="M60 15 L95 27 V56 C95 78 80 95 60 104 C40 95 25 78 25 56 V27 Z"
          fill="#1B366B"
          stroke="#60A5FA"
          strokeWidth="1.5"
        />

        {/* Five-Pointed Gold Star at Top */}
        <polygon
          points="60,20 62.6,27.2 70.2,27.2 64.1,31.6 66.4,38.8 60,34.4 53.6,38.8 55.9,31.6 49.8,27.2 57.4,27.2"
          fill="#F59E0B"
        />

        {/* Torch Rays */}
        <g stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round">
          <line x1="60" y1="39" x2="60" y2="35" />
          <line x1="51" y1="42" x2="48" y2="39" />
          <line x1="69" y1="42" x2="72" y2="39" />
        </g>

        {/* Flame of Knowledge */}
        <path
          d="M60 40 C64 44 65.5 49 62.5 53 C61.2 54.6 58.8 54.6 57.5 53 C54.5 49 56 44 60 40 Z"
          fill="#F59E0B"
        />
        <path
          d="M60 44.5 C62 47 62.5 49.5 61 51.5 C60.3 52.3 59.7 52.3 59 51.5 C57.5 49.5 58 47 60 44.5 Z"
          fill="#FEF3C7"
        />

        {/* Torch Handle */}
        <path
          d="M55.5 55 H64.5 L62.5 72 H57.5 Z"
          fill="#D4A017"
        />
        <rect x="54.5" y="54" width="11" height="2.5" rx="1" fill="#FBBF24" />

        {/* Open Book */}
        <path
          d="M34 61 C42 58 51 60 58 64 V83 C51 79 42 78 34 80 Z"
          fill="#FFFFFF"
          stroke="#93C5FD"
          strokeWidth="1.5"
        />
        <path
          d="M86 61 C78 58 69 60 62 64 V83 C69 79 78 78 86 80 Z"
          fill="#FFFFFF"
          stroke="#93C5FD"
          strokeWidth="1.5"
        />
        {/* Book Pages Detail */}
        <line x1="39" y1="66" x2="53" y2="68" stroke="#142850" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="39" y1="71" x2="53" y2="73" stroke="#3B82F6" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="81" y1="66" x2="67" y2="68" stroke="#142850" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="81" y1="71" x2="67" y2="73" stroke="#3B82F6" strokeWidth="1.4" strokeLinecap="round" />

        {/* Laurel / Padi Leaves Framing Bottom */}
        <path
          d="M33 84 C39 91 48 95 58 96"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M87 84 C81 91 72 95 62 96"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="96" r="2.6" fill="#F59E0B" />
      </svg>
    </div>
  );
}
