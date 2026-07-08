import MCQ from './MCQ';
import FillBlank from './FillBlank';
import OrderTokens from './OrderTokens';

export default function QuestionCard({ question, value, onChange }) {
  switch (question.type) {
    case 'mcq':
      return <MCQ question={question} value={value} onChange={onChange} />;
    case 'fill':
      return <FillBlank question={question} value={value} onChange={onChange} />;
    case 'order':
      return <OrderTokens question={question} value={value} onChange={onChange} />;
    default:
      return <p className="text-coral-deep">알 수 없는 문제 유형: {question.type}</p>;
  }
}
