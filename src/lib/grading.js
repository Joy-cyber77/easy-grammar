export function normalize(str) {
  return String(str ?? '').trim().toLowerCase();
}

function gradeMCQ(question, answer) {
  return answer === question.answer;
}

function gradeFill(question, answer) {
  if (answer === undefined || answer === null) return false;
  return question.answer.some((a) => normalize(a) === normalize(answer));
}

function gradeOrder(question, answer) {
  if (!Array.isArray(answer) || answer.length !== question.answer.length) return false;
  return question.answer.every((tok, i) => tok === answer[i]);
}

export function gradeQuestion(question, answer) {
  switch (question.type) {
    case 'mcq': return gradeMCQ(question, answer);
    case 'fill': return gradeFill(question, answer);
    case 'order': return gradeOrder(question, answer);
    default: return false;
  }
}

export function scoreQuiz(questions, answersById) {
  if (!questions.length) return 0;
  const correct = questions.filter((q) => gradeQuestion(q, answersById[q.id])).length;
  return correct / questions.length;
}

export function isPass(score, passScore) {
  return score >= passScore;
}
