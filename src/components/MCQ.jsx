export default function MCQ({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <div className="grid gap-2">
        {question.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => onChange(choice)}
            className={`rounded-lg border px-4 py-3 text-left transition ${
              value === choice ? 'border-blue-500 bg-blue-50 font-semibold' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
