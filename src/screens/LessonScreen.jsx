import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

function Block({ block }) {
  switch (block.type) {
    case 'text':
      return <p className="leading-relaxed">{block.text}</p>;
    case 'example':
      return (
        <Card padding="p-3">
          <p className="font-medium text-ink">{block.en}</p>
          <p className="text-sm text-muted">{block.ko}</p>
        </Card>
      );
    case 'tip':
      return (
        <div className="flex items-center gap-3 rounded-clay-md bg-lemon/20 p-3 text-sm shadow-clay-sm">
          <span
            aria-hidden="true"
            className="clay-emboss-sm grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[linear-gradient(145deg,var(--lemon),var(--lemon-deep))]"
          >
            💡
          </span>
          <span>{block.text}</span>
        </div>
      );
    case 'video':
      return block.url ? (
        <a href={block.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline">
          ▶ 영상 보기
        </a>
      ) : null;
    default:
      return null;
  }
}

export default function LessonScreen({ topic, onStartQuiz, onBack }) {
  return (
    <div className="mx-auto max-w-md space-y-4 p-6">
      <button type="button" onClick={onBack} className="text-sm text-muted">
        ← 주제 목록
      </button>
      <h1 className="text-2xl font-bold">{topic.title}</h1>
      <div className="space-y-3">
        {topic.lesson.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
      <Button variant="primary" className="w-full" onClick={onStartQuiz}>
        문제 풀기
      </Button>
    </div>
  );
}
