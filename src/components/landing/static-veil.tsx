/** Véu desenhado em SVG: aparece no modo estático, sem WebGL e enquanto o WebGL carrega. */
export function StaticVeil({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 380" role="img" aria-label="Véu de tule com borda de renda" className={className}>
      <defs>
        <pattern id="tule" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3h6M3 0v6" stroke="#F6F2EA" strokeOpacity="0.08" strokeWidth="0.6" />
        </pattern>
        <pattern id="renda" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="7" fill="none" stroke="#F6F2EA" strokeOpacity="0.85" strokeWidth="1.2" />
          <circle cx="14" cy="14" r="2.2" fill="#F6F2EA" fillOpacity="0.85" />
          <path d="M14 0v7M14 21v7M0 14h7M21 14h7" stroke="#F6F2EA" strokeOpacity="0.4" strokeWidth="0.8" />
        </pattern>
      </defs>
      <path
        d="M160 14c-46 0-78 34-84 78-12 86-38 170-62 248 46 18 98 26 146 26s100-8 146-26c-24-78-50-162-62-248-6-44-38-78-84-78z"
        fill="#F6F2EA"
        fillOpacity="0.16"
        stroke="#F6F2EA"
        strokeOpacity="0.9"
        strokeWidth="2"
      />
      <path
        d="M160 14c-46 0-78 34-84 78-12 86-38 170-62 248 46 18 98 26 146 26s100-8 146-26c-24-78-50-162-62-248-6-44-38-78-84-78z"
        fill="url(#tule)"
      />
      <path
        d="M160 14c-46 0-78 34-84 78-12 86-38 170-62 248 46 18 98 26 146 26s100-8 146-26c-24-78-50-162-62-248-6-44-38-78-84-78z"
        fill="none"
        stroke="url(#renda)"
        strokeWidth="34"
        strokeOpacity="0.9"
      />
    </svg>
  );
}
