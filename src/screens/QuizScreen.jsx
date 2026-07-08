import { useState } from 'react';
import QuestionCard from '../components/QuestionCard';
import { scoreQuiz } from '../lib/grading';

function isAnswered(question, answer) {
  if (question.type === 'order') return Array.isArray(answer) && answer.length === question.tokens.length;
  return answer !== undefined && answer !== '';
}

export default function QuizScreen({ topic, onSubmit, onBack }) {
  const [answers, setAnswers] = useState({});
  const allAnswered = topic.questions.every((q) => isAnswered(q, answers[q.id]));
  const answeredCount = topic.questions.filter((q) => isAnswered(q, answers[q.id])).length;

  function setAnswer(id, val) {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div className="mx-auto max-w-md space-y-6 p-6">
      <button type="button" onClick={onBack} className="text-sm text-gray-500">← 레슨으로</button>
      <div className="h-2 w-full rounded bg-gray-200">
        <div className="h-2 rounded bg-blue-500 transition-all"
          style={{ width: `${(answeredCount / topic.questions.length) * 100}%` }} />
      </div>
      {topic.questions.map((q) => (
        <div key={q.id} className="rounded-xl border border-gray-200 p-4">
          <QuestionCard question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
        </div>
      ))}
      <button type="button" disabled={!allAnswered} onClick={() => onSubmit(scoreQuiz(topic.questions, answers))}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:bg-gray-300">
        {allAnswered ? '제출하기' : '모든 문제에 답하세요'}
      </button>
    </div>
  );
}
