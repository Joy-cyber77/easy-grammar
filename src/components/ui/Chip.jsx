const TONE = {
  mint: 'bg-mint/25 text-mint-deep',
  sky: 'bg-sky/25 text-sky-deep',
  coral: 'bg-coral/25 text-coral-deep',
  lemon: 'bg-lemon/25 text-lemon-deep',
  muted: 'bg-soft text-muted',
};

export default function Chip({ tone = 'muted', className = '', children }) {
  return <span className={`rounded-clay-pill px-3 py-1 text-xs font-semibold ${TONE[tone]} ${className}`}>{children}</span>;
}
