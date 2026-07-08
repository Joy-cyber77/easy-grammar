import { useState } from 'react';
import QuestionCard from '../components/QuestionCard';
import { scoreQuiz } from '../lib/grading';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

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
      <button type="button" onClick={onBack} className="text-sm text-muted">
        ← 레슨으로
      </button>
      <div className="h-3 w-full rounded-clay-pill bg-surface shadow-clay-press">
        <div
          className="h-3 rounded-clay-pill bg-primary transition-all"
          style={{ width: `${(answeredCount / topic.questions.length) * 100}%` }}
        />
      </div>
      {topic.questions.map((q) => (
        <Card key={q.id} padding="p-4">
          <QuestionCard question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
        </Card>
      ))}
      <Button
        variant="primary"
        className="w-full"
        disabled={!allAnswered}
        onClick={() => onSubmit(scoreQuiz(topic.questions, answers))}
      >
        {allAnswered ? '제출하기' : '모든 문제에 답하세요'}
      </Button>
    </div>
  );
}
