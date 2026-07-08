export default function OrderTokens({ question, value, onChange }) {
  const chosen = value ?? [];
  const pool = question.tokens.filter((t) => !chosen.includes(t));
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <div className="flex min-h-[3rem] flex-wrap gap-2 rounded-lg border border-dashed border-gray-300 p-2">
        {chosen.map((t) => (
          <span key={t} className="rounded bg-blue-100 px-3 py-1">{t}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map((t) => (
          <button key={t} type="button" onClick={() => onChange([...chosen, t])}
            className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50">
            {t}
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="text-sm text-gray-500 underline">
          다시 배열
        </button>
      )}
    </div>
  );
}
