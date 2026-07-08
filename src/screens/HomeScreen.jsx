const BADGE = {
  completed: { text: '완료 ✓', cls: 'bg-green-100 text-green-700' },
  unlocked: { text: '학습 가능', cls: 'bg-blue-100 text-blue-700' },
  locked: { text: '준비 중 🔒', cls: 'bg-gray-100 text-gray-400' },
};

export default function HomeScreen({ topics, onSelectTopic }) {
  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">주제를 골라 학습을 시작하세요</h1>
      <div className="grid gap-3">
        {topics.map((t) => {
          const badge = BADGE[t.status];
          const disabled = t.status === 'locked';
          return (
            <button key={t.id} type="button" disabled={disabled} onClick={() => onSelectTopic(t.id)}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                disabled ? 'border-gray-200 opacity-60' : 'border-gray-300 hover:bg-gray-50'
              }`}>
              <span className="font-semibold">{t.title}</span>
              <span className={`rounded-full px-3 py-1 text-xs ${badge.cls}`}>{badge.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
