export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <polygon points="9 1 27 5 30 19 19 31 3 23 5 9" fill="var(--brand)" />
      <path d="M19 3.5 12 14l6 1-7 13" fill="none" stroke="var(--side)" strokeWidth="2.6" />
    </svg>
  )
}
