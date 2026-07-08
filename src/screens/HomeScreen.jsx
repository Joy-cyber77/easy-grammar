import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';

const BADGE = {
  completed: { text: '완료 ✓', tone: 'mint' },
  unlocked: { text: '학습 가능', tone: 'sky' },
  locked: { text: '준비 중 🔒', tone: 'muted' },
};

const STATUS_ICON_BG = {
  completed: 'bg-[linear-gradient(145deg,var(--mint),var(--mint-deep))]',
  unlocked: 'bg-[linear-gradient(145deg,var(--sky),var(--sky-deep))]',
  locked: 'bg-bg',
};

function StatusIcon({ status }) {
  return (
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-lg text-white ${STATUS_ICON_BG[status]} ${
        status === 'locked' ? 'clay-inset' : 'clay-emboss-sm'
      }`}
    >
      {status === 'completed' && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M5 13l4 4L19 7" />
        </svg>
      )}
      {status === 'unlocked' && <span aria-hidden="true">📖</span>}
      {status === 'locked' && <span className="text-muted" aria-hidden="true">🔒</span>}
    </span>
  );
}

export default function HomeScreen({ topics, onSelectTopic, studentName }) {
  const initial = studentName?.trim()?.[0]?.toUpperCase();

  return (
    <div className="mx-auto min-h-screen max-w-md p-6">
      {studentName && (
        <div className="mb-5 flex items-center gap-3">
          <span className="clay-emboss grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(145deg,var(--lav),var(--lav-deep))] font-display font-bold text-white">
            {initial}
          </span>
          <p className="font-semibold text-ink">안녕, {studentName}님 👋</p>
        </div>
      )}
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
              <Card padding="p-4" className="flex items-center gap-3">
                <StatusIcon status={t.status} />
                <span className="flex-1 font-semibold text-ink">{t.title}</span>
                <Chip tone={badge.tone}>{badge.text}</Chip>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
