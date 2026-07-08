import { isPass } from '../lib/grading';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function ResultScreen({ score, passScore, onRetry, onHome }) {
  const passed = isPass(score, passScore);
  const percent = Math.round(score * 100);
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="mx-auto flex w-full max-w-md flex-col items-center gap-4 text-center">
        <div
          className={`clay-emboss grid h-20 w-20 place-items-center rounded-full text-4xl ${
            passed
              ? 'bg-[linear-gradient(145deg,var(--mint),var(--mint-deep))]'
              : 'bg-[linear-gradient(145deg,var(--coral),var(--coral-deep))]'
          }`}
        >
          {passed ? '🎉' : '💪'}
        </div>
        <h1 className={`text-2xl font-bold ${passed ? 'text-mint-deep' : 'text-coral-deep'}`}>
          {passed ? '통과했어요!' : '조금만 더!'}
        </h1>
        <p className="text-muted">
          점수: {percent}점 (통과 기준 {Math.round(passScore * 100)}점)
        </p>
        {passed ? (
          <Button variant="primary" className="w-full" onClick={onHome}>
            주제 목록으로
          </Button>
        ) : (
          <Button variant="primary" className="w-full" onClick={onRetry}>
            다시 풀기
          </Button>
        )}
      </Card>
    </div>
  );
}
