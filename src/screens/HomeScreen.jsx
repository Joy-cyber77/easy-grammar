import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';

const BADGE = {
  completed: { text: '완료 ✓', tone: 'mint' },
  unlocked: { text: '학습 가능', tone: 'sky' },
  locked: { text: '준비 중 🔒', tone: 'muted' },
};

export default function HomeScreen({ topics, onSelectTopic }) {
  return (
    <div className="mx-auto min-h-screen max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">주제를 골라 학습을 시작하세요</h1>
      <div className="grid gap-3">
        {topics.map((t) => {
          const badge = BADGE[t.status];
          const disabled = t.status === 'locked';
          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectTopic(t.id)}
              className={`text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${disabled ? 'opacity-50' : 'hover:-translate-y-0.5'}`}
            >
              <Card padding="p-4" className="flex items-center justify-between">
                <span className="font-semibold text-ink">{t.title}</span>
                <Chip tone={badge.tone}>{badge.text}</Chip>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
