export default function MCQ({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <div className="grid gap-2">
        {question.choices.map((choice) => {
          const selected = value === choice;
          return (
            <button
              key={choice}
              type="button"
              onClick={() => onChange(choice)}
              className={`flex items-center justify-between gap-3 rounded-clay-sm px-4 py-3 text-left font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                selected
                  ? 'bg-primary/10 text-primary shadow-clay-press'
                  : 'bg-surface text-ink shadow-clay-sm hover:-translate-y-0.5'
              }`}
            >
              <span>{choice}</span>
              {selected && (
                <span
                  aria-hidden="true"
                  className="clay-emboss-sm grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-primary-ink"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
