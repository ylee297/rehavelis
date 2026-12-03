// The Rehavelis symbol, "Spine Sprout" (apps/web/public/brand/, BRAND.md).
// Drawn inline so it stays sharp; colors follow the brand file and are not changed.
export function BrandSymbol({ className, reverse = false }: { className?: string; reverse?: boolean }) {
  const spine = reverse ? "#FFFFFF" : "#0F4C4A";
  return (
    <svg viewBox="12 6 98 108" aria-hidden="true" className={className}>
      <rect x="44" y="98" width="30" height="11" rx="5.5" fill={spine} />
      <rect x="46" y="83" width="27" height="11" rx="5.5" fill={spine} />
      <rect x="49" y="68" width="23" height="11" rx="5.5" fill={spine} />
      <rect x="52" y="54" width="18" height="10" rx="5" fill={spine} />
      <path d="M62 50 C60 26 78 12 102 12 C104 36 88 52 62 50 Z" fill="#F2785C" />
      <path
        d="M58 50 C54 34 40 26 20 28 C22 44 36 54 58 50 Z"
        fill="#F2785C"
        opacity={reverse ? 0.7 : 0.55}
      />
    </svg>
  );
}
