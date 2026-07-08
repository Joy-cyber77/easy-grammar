export default function FillBlank({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="정답 입력"
        className="w-full rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
      />
    </div>
  );
}
