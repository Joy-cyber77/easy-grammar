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
              className={`rounded-clay-sm px-4 py-3 text-left font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                selected
                  ? 'bg-primary/10 text-primary shadow-clay-press'
                  : 'bg-surface text-ink shadow-clay-sm hover:-translate-y-0.5'
              }`}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}
