export default function FillBlank({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="정답 입력"
        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
