import { isPass } from '../lib/grading';

export default function ResultScreen({ score, passScore, onRetry, onHome }) {
  const passed = isPass(score, passScore);
  const percent = Math.round(score * 100);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="text-5xl">{passed ? '🎉' : '💪'}</div>
      <h1 className="text-2xl font-bold">{passed ? '통과했어요!' : '조금만 더!'}</h1>
      <p className="text-gray-600">점수: {percent}점 (통과 기준 {Math.round(passScore * 100)}점)</p>
      {passed ? (
        <button type="button" onClick={onHome} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
          주제 목록으로
        </button>
      ) : (
        <button type="button" onClick={onRetry} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
          다시 풀기
        </button>
      )}
    </div>
  );
}
