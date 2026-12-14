import styles from "./Aurora.module.css";

const ribbons = [
  { start: 142, rise: -25, edge: 195, end: 180, stroke: "#6bbaff" },
  { start: 220, rise: 128, edge: 22, end: 119, stroke: "#6974ff" },
  { start: 207, rise: 400, edge: 340, end: 105, stroke: "#4b98ff" },
];

export default function Aurora() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 w-[110%] -translate-x-1/2 sm:w-full"
    >
      {ribbons.map(({ start, rise, edge, end, stroke }, index) => {
        const curve = (t: number) =>
          `M-20 ${start + t * 90} C245 ${rise + t * 240} 326 ${451 - t * 95} 702 ${375 + t * 120} S1160 ${edge + t * 266} 1460 ${end + t * 72}`;
        return (
          <svg
            key={stroke}
            className={styles.ribbon}
            viewBox="0 0 1440 540"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id={`haze-${index}`} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#438dff" stopOpacity=".24" />
                <stop offset="1" stopColor="#385be6" stopOpacity="0" />
              </linearGradient>
              <filter id={`blur-${index}`} x="-30%" width="160%" y="-60%" height="220%">
                <feGaussianBlur stdDeviation="18" />
              </filter>
            </defs>
            <path d={`${curve(0)} V540 H-20Z`} fill={`url(#haze-${index})`} />
            <path d={curve(0.1)} stroke={stroke} strokeWidth="30" opacity=".62" filter={`url(#blur-${index})`} />
            {Array.from({ length: 36 }, (_, i) => (
              <path key={i} d={curve((i / 36) ** 1.65)} stroke={stroke} opacity={(1 - i / 36) * 0.54} strokeWidth={i === 0 && index < 2 ? 1.75 : 0.6} />
            ))}
          </svg>
        );
      })}
    </div>
  );
}
