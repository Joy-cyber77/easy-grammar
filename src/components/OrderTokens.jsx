import Chip from './ui/Chip';

export default function OrderTokens({ question, value, onChange }) {
  const chosen = value ?? [];
  const pool = question.tokens.filter((t) => !chosen.includes(t));
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <div className="flex min-h-[3rem] flex-wrap gap-2 rounded-clay-sm bg-bg p-3 shadow-clay-press">
        {chosen.map((t) => (
          <Chip key={t} tone="sky">
            {t}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map((t) => (
          <button key={t} type="button" onClick={() => onChange([...chosen, t])} className="focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 rounded-clay-pill">
            <Chip tone="muted" className="transition hover:-translate-y-0.5">
              {t}
            </Chip>
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="text-sm text-muted underline">
          다시 배열
        </button>
      )}
    </div>
  );
}
