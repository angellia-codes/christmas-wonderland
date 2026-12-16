const BULBS = ["#E85D5D", "#F5C66A", "#39765A", "#F5B9C8", "#C9E4F2"];
// ponytail: fixed 40 segments covers up to ~2560px wide; raise if wider screens matter.
const SEGMENTS = 40;

/** Decorative string of clay fairy lights. Pure SVG + CSS twinkle. */
export function TwinkleLights({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex h-7 overflow-hidden ${className}`}>
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const color = BULBS[i % BULBS.length];
        return (
          <svg key={i} width="64" height="28" viewBox="0 0 64 28" className="shrink-0">
            <path d="M0 2 Q32 14 64 2" fill="none" stroke="#59443A" strokeOpacity=".45" strokeWidth="1.5" />
            <rect x="29" y="6" width="6" height="5" rx="1.5" fill="#8A7568" />
            <g
              className="animate-twinkle"
              style={{ animationDelay: `${(i % 5) * 0.45}s`, transformOrigin: "32px 18px" }}
            >
              <ellipse cx="32" cy="18" rx="7" ry="5" fill={color} opacity=".35" />
              <ellipse cx="32" cy="17.5" rx="4.2" ry="6" fill={color} />
              <ellipse cx="30.6" cy="15" rx="1.3" ry="2" fill="#fff" opacity=".7" />
            </g>
          </svg>
        );
      })}
    </div>
  );
}
